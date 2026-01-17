"""
routes.py
----------
Définit les endpoints REST pour exposer le chatbot RAG Gemini.
Respecte les bonnes pratiques : propreté, sécurité, testabilité.
"""

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from chatbot.gemini_rag_chatbot import RAGChatbotGemini


router = APIRouter()
#initialisation
chatbot = RAGChatbotGemini()


class ChatRequest(BaseModel):
    """
    Modèle de validation pour les requêtes entrantes.
    Utilise Pydantic pour garantir l'intégrité et la sécurité des données.
    """
    question: str = Field(..., min_length=3, max_length=500,
                          description="La question posée par l'utilisateur.")


class ChatResponse(BaseModel):
    """
    Modèle de réponse standardisé pour assurer la cohérence
    et faciliter les tests automatisés.
    """
    response: str
    success: bool
    error: str | None = None
    


@router.post("/chat", response_model=ChatResponse, tags=["Chatbot"])
def chat(request: ChatRequest) -> ChatResponse:
    """
    Endpoint principal du chatbot.
    
    - Reçoit une question utilisateur.
    - Appelle le moteur RAG (FAISS + Gemini).
    - Retourne une réponse formatée.
    """
    try:
        result = chatbot.chat(request.question)

        if not result.get("success"):
            # Lever une exception contrôlée en cas d'échec du chatbot
            raise HTTPException(status_code=400, detail=result.get("error", "Erreur inconnue."))

        return ChatResponse(
            response=result["response"],
            success=True
        )

    except HTTPException:
        # Laisser passer les erreurs contrôlées (validation, quota, etc.)
        raise
    except Exception:
        # Ne jamais exposer les détails internes pour éviter les fuites d’info
        raise HTTPException(status_code=500, detail="Erreur interne du serveur.")
