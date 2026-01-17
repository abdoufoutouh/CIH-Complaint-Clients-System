"""
app.py
------
Point d’entrée du microservice FastAPI pour le chatbot Gemini RAG.
- Initialise l’application
- Monte les routes définies dans routes.py
- Fournit un health-check pour monitoring
"""

import logging
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from chatbot.api import routes
import os
from dotenv import load_dotenv

# Charger le fichier .env
load_dotenv()

# ------------------------------------------------------
# Configuration du logging
# ------------------------------------------------------
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(levelname)s - %(message)s"
)
logger = logging.getLogger(__name__)

# ------------------------------------------------------
# Création de l’application FastAPI
# ------------------------------------------------------
app = FastAPI(
    title="Chatbot Gemini RAG API",
    description="API REST pour interagir avec le chatbot basé sur Gemini et FAISS.",
    version="1.0.0"
)

# ------------------------------------------------------
# Middlewares (sécurité & CORS)
# ------------------------------------------------------
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # ⚠️ En prod : restreindre aux domaines sûrs (React, Spring Boot)
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ------------------------------------------------------
# Inclusion des routes principales
# ------------------------------------------------------
app.include_router(routes.router)

# ------------------------------------------------------
# Endpoint de Health Check
# ------------------------------------------------------
@app.get("/health", tags=["Monitoring"])
def health_check():
    """
    Vérifie que l'API fonctionne correctement.
    Utile pour les tests automatiques et le monitoring.
    """
    logger.info("Health check OK")
    return {"status": "ok", "message": "Chatbot API is running 🚀"}
