#!/usr/bin/env python3
"""
Test du Chatbot RAG avec Gemini
"""

import logging
from rag_chatbot_gemini import RAGChatbotGemini

# Configuration du logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)

def test_chatbot():
    """Test automatique du chatbot avec Gemini"""
    
    print("🤖 Test du Chatbot RAG (Gemini)")
    print("=" * 50)

    try:
        # Initialisation du chatbot
        print("📦 Initialisation du chatbot Gemini...")
        chatbot = RAGChatbotGemini()

        # Infos système
        info = chatbot.get_chatbot_info()
        print(f"\n📊 Informations du système:")
        print(f"   - Taille de l'index FAISS: {info['index_size']} vecteurs")
        print(f"   - Nombre de documents: {info['metadata_size']}")
        print(f"   - Modèle d'embedding: {info['embedding_model']}")
        print(f"   - Backend LLM: {info['llm_backend']}")
        print(f"   - Modèle LLM: {info['llm_model']}")
        print(f"   - LLM connecté: {'✅' if info['llm_connected'] else '❌'}")

        if not info["llm_connected"]:
            print("\n⚠️  ATTENTION: Gemini n'est pas connecté!")
            print("   Vérifie ta clé GEMINI_API_KEY dans le fichier .env")
            return False

        # Question de test
        test_questions = [
            "Ma carte a été avalée par le distributeur, que faire ?"
        ]

        print(f"\n🧪 Tests avec {len(test_questions)} questions:")
        print("-" * 50)

        for i, question in enumerate(test_questions, 1):
            print(f"\n{i}. Question: {question}")
            print("-" * 30)

            # Recherche de contexte
            print("🔍 Recherche de contexte...")
            context_chunks = chatbot.search_context(question, k=3)

            if context_chunks:
                print(f"   ✅ {len(context_chunks)} chunks trouvés")
                for j, chunk in enumerate(context_chunks, 1):
                    print(f"   {j}. Score: {chunk['similarity_score']:.4f} | Categorie: {chunk['categorie']}")
            else:
                print("   ❌ Aucun contexte trouvé")

            # Génération de réponse
            print("\n🤖 Génération de réponse avec Gemini...")
            result = chatbot.chat(question, k_context=3, max_tokens=300, temperature=0.7)

            if result["success"]:
                print(f"   ✅ Réponse générée en {result['generation_time']:.2f}s")
                print(f"   📝 Réponse: {result['response']}")
            else:
                print(f"   ❌ Erreur: {result.get('error', 'Inconnue')}")
                print(f"   📝 Réponse fallback: {result['response']}")

        print("\n✅ Tests terminés avec Gemini!")
        return True

    except Exception as e:
        print(f"❌ Erreur lors du test: {e}")
        return False


def interactive_mode():
    """Mode interactif pour tester le chatbot avec Gemini"""

    print("🎯 Mode interactif du Chatbot RAG (Gemini)")
    print("Tapez 'quit' pour quitter")
    print("=" * 40)

    try:
        chatbot = RAGChatbotGemini()

        while True:
            question = input("\n🤔 Votre question: ").strip()

            if question.lower() in ["quit", "exit", "q"]:
                print("👋 Au revoir!")
                break

            if not question:
                continue

            print("🔍 Recherche en cours...")
            result = chatbot.chat(question, k_context=5, max_tokens=400, temperature=0.7)

            if result["success"]:
                print(f"\n🤖 Réponse ({result['generation_time']:.2f}s):")
                print(f"📝 {result['response']}")
            else:
                print(f"❌ Erreur: {result.get('error', 'Inconnue')}")
                print(f"📝 Réponse fallback: {result['response']}")

    except KeyboardInterrupt:
        print("\n👋 Au revoir!")
    except Exception as e:
        print(f"❌ Erreur: {e}")


if __name__ == "__main__":
    import argparse

    parser = argparse.ArgumentParser(description="Test du Chatbot RAG avec Gemini")
    parser.add_argument("--interactive", "-i", action="store_true", help="Mode interactif")
    parser.add_argument("--test", "-t", action="store_true", help="Mode test automatique")
    args = parser.parse_args()

    if args.interactive:
        interactive_mode()
    elif args.test:
        test_chatbot()
    else:
        print("🚀 Démarrage du test automatique avec Gemini...")
        if test_chatbot():
            print("\n" + "=" * 50)
            response = input("Voulez-vous passer en mode interactif ? (y/n): ")
            if response.lower() in ["y", "yes", "oui", "o"]:
                interactive_mode()
