# Chatbot RAG avec Ollama

Ce module implémente un système RAG (Retrieval-Augmented Generation) complet utilisant FAISS pour la recherche vectorielle et GEMINI pour la génération de réponses.

## Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Question      │    │   Recherche     │    │   Génération    │
│   Utilisateur   │───▶│   FAISS         │───▶│   Gemini       │
└─────────────────┘    └─────────────────┘    └─────────────────┘
                              │                        │
                              ▼                        ▼
                       ┌─────────────────┐    ┌─────────────────┐
                       │   Contexte      │    │   Réponse       │
                       │   Récupéré      │    │   Générée       │
                       └─────────────────┘    └─────────────────┘
```
