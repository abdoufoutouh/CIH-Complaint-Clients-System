#!/usr/bin/env python3
"""
RAG Chatbot version Gemini
Utilise FAISS pour la recherche et Gemini API pour la génération
"""

import faiss
import pickle
from sentence_transformers import SentenceTransformer
from typing import List, Dict
import logging
import os
from dotenv import load_dotenv
from chatbot.llm.gemini_generator import GeminiGenerator

# Charger variables d'environnement
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
ENV_PATH = os.path.join(BASE_DIR, ".env")

load_dotenv(ENV_PATH)

# Configuration logging
logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(levelname)s - %(message)s")
logger = logging.getLogger(__name__)


class RAGChatbotGemini:
    """Chatbot RAG utilisant Gemini avec fallback automatique en cas de quotas"""

    def __init__(
        self,
        index_path: str = "chatbot/vectorstore/bank_faq.index",
        metadata_path: str = "chatbot/vectorstore/bank_faq.pkl",
        embedding_model: str = "all-MiniLM-L6-v2",
        primary_model: str = "models/gemini-1.5-flash",  # Flash en principal
        fallback_model: str = "models/gemini-1.5-pro",   # Pro en fallback
    ):
        self.index_path = index_path
        self.metadata_path = metadata_path
        self.embedding_model_name = embedding_model
        self.primary_model = primary_model
        self.fallback_model = fallback_model

        self.index = None
        self.metadata = None
        self.embedding_model = None
        self.primary_generator = None
        self.fallback_generator = None

        self._load_components()

    def _load_components(self):
        """Charge FAISS, embeddings et générateurs Gemini"""
        try:
            if not os.path.exists(self.index_path):
                raise FileNotFoundError(f"Index FAISS introuvable: {self.index_path}")
            if not os.path.exists(self.metadata_path):
                raise FileNotFoundError(f"Métadonnées introuvables: {self.metadata_path}")

            self.index = faiss.read_index(self.index_path)
            with open(self.metadata_path, "rb") as f:
                self.metadata = pickle.load(f)
    
            self.embedding_model = SentenceTransformer(self.embedding_model_name)

            api_key = os.getenv("GEMINI_API_KEY")
            if not api_key:
                raise ValueError("❌ GEMINI_API_KEY manquant dans .env")

            self.primary_generator = GeminiGenerator(api_key=api_key, model=self.primary_model)
            self.fallback_generator = GeminiGenerator(api_key=api_key, model=self.fallback_model)

            if not self.primary_generator.test_connection():
                logger.warning("⚠️ Impossible de se connecter au modèle principal")
            if not self.fallback_generator.test_connection():
                logger.warning("⚠️ Impossible de se connecter au modèle de fallback")

            logger.info("✅ Chatbot Gemini initialisé")
            logger.info(f"   Index: {self.index.ntotal} vecteurs | Docs: {len(self.metadata)}")
            logger.info(f"   Embeddings: {self.embedding_model_name}")
            logger.info(f"   Primary: {self.primary_model} | Fallback: {self.fallback_model}")

        except Exception as e:
            logger.error(f"❌ Erreur chargement composants: {e}")
            raise

    @staticmethod
    def _is_quota_error(error_msg: str) -> bool:
        """Détecte une erreur de quota/rate limit"""
        indicators = ["429", "quota", "rate limit", "quota exceeded", "too many requests"]
        return any(ind in error_msg.lower() for ind in indicators)

    def _generate_with_fallback(self, user_question: str, context: List[Dict], 
                                max_tokens: int = 300, temperature: float = 0.5) -> Dict:
        """Essaye primary puis fallback si quota dépassé"""
        try:
            result = self.primary_generator.generate_response(user_question, context, max_tokens, temperature)
            if result.get("success"):
                return result

            if self._is_quota_error(result.get("error", "")):
                logger.warning(f"⚠️ Quota dépassé sur {self.primary_model}, essai fallback {self.fallback_model}")
                fallback_result = self.fallback_generator.generate_response(user_question, context, max_tokens, temperature)
                if fallback_result.get("success"):
                    fallback_result.update({"model_used": self.fallback_model, "fallback_used": True})
                    return fallback_result
                return {"response": "Quota dépassé, réessayez plus tard.", "success": False, "error": "Quota sur les deux modèles"}
            return result

        except Exception as e:
            return {"response": "Erreur technique, réessayez plus tard.", "success": False, "error": str(e)}

    def search_context(self, query: str, k: int = 5) -> List[Dict]:
        """Recherche les chunks les plus pertinents"""
        try:
            query_emb = self.embedding_model.encode([query], convert_to_numpy=True)
            distances, indices = self.index.search(query_emb, k)

            return [
                {
                    "content": self.metadata[idx]["content"],
                    "id": self.metadata[idx].get("id", f"doc_{idx}"),
                    "categorie": self.metadata[idx].get("categorie", "N/A"),
                    "similarity_score": float(distances[0][i]),
                }
                for i, idx in enumerate(indices[0]) if idx < len(self.metadata)
            ]
        except Exception as e:
            logger.error(f"❌ Erreur recherche contexte: {e}")
            return []

    def chat(self, question: str, k_context: int = 5, max_tokens: int = 300, temperature: float = 0.5) -> Dict:
        """Pipeline complet RAG"""
        context = self.search_context(question, k=k_context)
        if not context:
            return {"response": "Je n'ai pas trouvé d'informations pertinentes.", "success": False, "error": "Aucun contexte"}
        result = self._generate_with_fallback(question, context, max_tokens, temperature)
        result["context_chunks"] = context
        return result

    def get_chatbot_info(self) -> Dict:
        """Retourne infos système"""
        return {
            "index_size": self.index.ntotal if self.index else 0,
            "metadata_size": len(self.metadata) if self.metadata else 0,
            "embedding_model": self.embedding_model_name,
            "llm_backend": "gemini",
            "primary_model": self.primary_model,
            "fallback_model": self.fallback_model,
            "primary_connected": self.primary_generator.test_connection() if self.primary_generator else False,
            "fallback_connected": self.fallback_generator.test_connection() if self.fallback_generator else False,
        }


def _handle_result(result: Dict):
    """Affiche proprement un résultat de chat"""
    if result.get("success"):
        print(f"🤖 Réponse: {result['response']}")
        print(f"📊 Contexte utilisé: {len(result.get('context_chunks', []))} chunks")
    else:
        print(f"❌ Erreur: {result.get('error', 'Erreur inconnue')}")


def run_test_mode():
    chatbot = RAGChatbotGemini()
    print("🧪 Mode TEST Gemini\n" + "=" * 50)
    for q in ["Comment puis-je bloquer ma carte perdue"]:
        print(f"\n📝 Question: {q}\n" + "-" * 40)
        _handle_result(chatbot.chat(q))
    print("\n" + "=" * 50 + "\n✅ Test terminé!")


def run_interactive_mode():
    chatbot = RAGChatbotGemini()
    print("💬 Mode INTERACTIF Gemini (tapez 'quit' pour quitter)\n" + "=" * 50)
    while True:
        try:
            q = input("\n🤔 Votre question: ").strip()
            if q.lower() in ["quit", "exit", "q"]:
                print("👋 Au revoir!")
                break
            if q:
                _handle_result(chatbot.chat(q))
        except KeyboardInterrupt:
            print("\n👋 Au revoir!")
            break


if __name__ == "__main__":
    import argparse
    parser = argparse.ArgumentParser(description="RAG Chatbot Gemini")
    parser.add_argument("--test", action="store_true", help="Mode test automatique")
    parser.add_argument("--interactive", action="store_true", help="Mode interactif")
    args = parser.parse_args()

    run_interactive_mode() if args.interactive else run_test_mode()
