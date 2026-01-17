import google.generativeai as genai
import logging
import time
import os
from typing import List, Dict

logger = logging.getLogger(__name__)

class GeminiGenerator:
    """
    Générateur de réponses utilisant Google Gemini API
    """

    def __init__(self, api_key: str = None, model: str = "models/gemini-1.5-flash"):
        """
        Initialise le générateur Gemini
        """
        self.model_name = model
        self.api_key = api_key or os.getenv("GEMINI_API_KEY")

        if not self.api_key:
            raise ValueError("⚠️ Clé API Gemini non trouvée. Ajoute GEMINI_API_KEY dans ton .env")

        # Configuration Gemini
        genai.configure(api_key=self.api_key)

        # Initialisation du modèle
        self.model = genai.GenerativeModel(
            model_name=self.model_name,
            generation_config=genai.GenerationConfig(
                max_output_tokens=512,
                temperature=0.5,
                top_p=0.9,
                top_k=40
            )
        )

    def _create_prompt(self, user_question: str, context_chunks: List[Dict], max_chunk_len: int = 500) -> str:
        """
        Crée un prompt structuré avec le contexte
        """
        if not context_chunks:
            return f"""Tu es un assistant bancaire de CIH Bank. 
                Réponds en français de manière polie et concise à la question suivante :
                         {user_question}"""

        context_text = ""
        for i, chunk in enumerate(context_chunks[:3], 1):
            content = chunk.get("content", "")
            if len(content) > max_chunk_len:
                content = content[:max_chunk_len] + "..."
            context_text += f"Document {i}:\n{content}\n\n"

        return f"""Tu es un assistant bancaire de CIH Bank.
Réponds uniquement en français en te basant sur le CONTEXTE fourni.

CONTEXTE:
{context_text}

QUESTION:
{user_question}

INSTRUCTIONS:
- Si le client pose une question bancaire, utilise le contexte ou tes connaissances générales pour répondre précisément.
- Si le contexte est partiel, complète avec tes connaissances générales.
- Si le client dit seulement une formule de politesse ("merci", "bonjour", "je vous aime", "salut", etc.), réponds brièvement et poliment (ex: "Je vous en prie 😊", "Bonjour, ravi de vous aider", "Avec plaisir !").
- Ne jamais répondre par un long texte inutile si le message est juste social.
- En dernier recours, propose poliment de contacter le service client CIH Bank.
- Réponds de manière professionnelle, simple et rassurante.

RÉPONSE:"""

    def generate_response(self, user_question: str, context_chunks: List[Dict],
                          max_tokens: int = 300, temperature: float = 0.7) -> Dict:
        """
        Génère une réponse avec Gemini
        """
        prompt = self._create_prompt(user_question, context_chunks)

        try:
            start_time = time.time()
            response = self.model.generate_content(prompt)
            generation_time = time.time() - start_time

            return {
                "response": (response.text or "").strip(),
                "success": True,
                "error": None,
                "generation_time": generation_time,
                "model": self.model_name,
                "context_chunks_used": len(context_chunks)
            }
        except Exception as e:
            logger.error(f"Erreur Gemini: {e}")
            return {
                "response": "Erreur lors de la génération avec Gemini.",
                "success": False,
                "error": str(e),
                "generation_time": None,
                "model": self.model_name,
                "context_chunks_used": len(context_chunks)
            }

    def test_connection(self) -> bool:
        """Teste la connexion avec Gemini"""
        try:
            self.model.generate_content("Ping de test Gemini")
            return True
        except Exception as e:
            logger.error(f"Erreur test Gemini: {e}")
            return False
