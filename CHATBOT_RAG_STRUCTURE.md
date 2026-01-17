# Structure du Module Chatbot RAG

Ce document décrit l'architecture et l'organisation des dossiers pour le module de chatbot RAG intégré au système de réclamations CIH.

## Vue d'ensemble

Le module chatbot RAG est organisé selon l'architecture classique RAG (Retrieval-Augmented Generation) avec une séparation claire des responsabilités et une structure modulaire.

## Structure complète

```
cih-reclamation-app/
├── data/                           # Données pour le chatbot RAG
│   ├── raw/                        # Données brutes (PDF, JSON, TXT, etc.)
│   │   ├── documents/              # Documents PDF et autres formats
│   │   ├── json_data/              # Données JSON structurées
│   │   ├── text_files/             # Fichiers texte simples
│   │   ├── csv_data/               # Données tabulaires
│   │   └── documentation/          # Documentation Markdown
│   ├── processed/                  # Données transformées
│   │   ├── chunks/                 # Segments de texte prêts pour l'embedding
│   │   ├── metadata/               # Métadonnées enrichies des documents
│   │   ├── embeddings/             # Fichiers d'embeddings pré-calculés
│   │   └── configs/                # Configurations d'ingestion
│   └── manifests/                  # Métadonnées et configurations
│       ├── datasets/               # Manifests des datasets
│       ├── schemas/                # Schémas de données
│       ├── configs/                # Configurations globales
│       └── provenance/             # Informations de provenance
│
├── backend/
│   └── chatbot/                    # Module chatbot RAG
│       ├── ingestion/              # Traitement et ingestion des données
│       │   ├── extractors/         # Extracteurs pour différents formats
│       │   ├── processors/         # Processeurs de texte et nettoyage
│       │   ├── chunkers/           # Segmentation en chunks
│       │   ├── validators/         # Validation des données
│       │   └── pipeline/           # Pipeline d'ingestion complet
│       │
│       ├── vectorstore/            # Gestion de la base vectorielle
│       │   ├── client/             # Client de connexion au vectorstore
│       │   ├── indexer/            # Indexation des embeddings
│       │   ├── collections/        # Gestion des collections
│       │   ├── metadata/           # Gestion des métadonnées
│       │   └── config/             # Configuration du vectorstore
│       │
│       ├── retriever/              # Recherche et récupération de documents
│       │   ├── search/             # Stratégies de recherche
│       │   ├── ranking/            # Algorithmes de ranking
│       │   ├── filters/            # Filtres par métadonnées
│       │   ├── aggregator/         # Agrégation des résultats
│       │   └── strategies/         # Stratégies de récupération
│       │
│       ├── llm/                    # Intégration des modèles de langage
│       │   ├── providers/          # Intégrations des fournisseurs LLM
│       │   ├── prompts/            # Templates et prompts
│       │   ├── generators/         # Générateurs de réponses
│       │   ├── optimizers/         # Optimisation des réponses
│       │   └── conversation/       # Gestion des conversations
│       │
│       ├── utils/                  # Utilitaires et helpers partagés
│       │   ├── text/               # Utilitaires de traitement de texte
│       │   ├── validation/         # Fonctions de validation
│       │   ├── logging/            # Système de logging
│       │   ├── config/             # Helpers de configuration
│       │   ├── metrics/            # Métriques et monitoring
│       │   └── helpers/            # Autres utilitaires
│       │
│       └── config/                 # Configurations du module
│           ├── environments/       # Configurations par environnement
│           ├── providers/          # Configurations des fournisseurs
│           ├── performance/        # Paramètres de performance
│           ├── security/           # Gestion des secrets
│           └── templates/          # Templates de configuration
```

## Flux de données

### 1. Ingestion
- **Source** : `data/raw/`
- **Traitement** : `backend/chatbot/ingestion/`
- **Destination** : `data/processed/`

### 2. Indexation
- **Source** : `data/processed/`
- **Traitement** : `backend/chatbot/vectorstore/`
- **Stockage** : Base vectorielle (ChromaDB, Pinecone, etc.)

### 3. Recherche
- **Requête** : Question utilisateur
- **Recherche** : `backend/chatbot/retriever/`
- **Résultat** : Documents pertinents

### 4. Génération
- **Contexte** : Documents récupérés
- **Génération** : `backend/chatbot/llm/`
- **Résultat** : Réponse finale

## Technologies recommandées

### Vectorstore
- **Développement** : ChromaDB (local)
- **Production** : Pinecone ou Weaviate (cloud)

### Embeddings
- **OpenAI** : text-embedding-ada-002
- **Local** : SentenceTransformers

### LLM
- **OpenAI** : GPT-4, GPT-3.5-turbo
- **Anthropic** : Claude 3
- **Local** : Llama 2, Mistral

### Framework
- **LangChain** : Orchestration RAG
- **LlamaIndex** : Alternative à LangChain

## Prochaines étapes

1. **Configuration** : Définir les paramètres selon l'environnement
2. **Données** : Préparer les documents sources dans `data/raw/`
3. **Développement** : Implémenter les modules un par un
4. **Tests** : Valider chaque composant
5. **Intégration** : Connecter avec l'API existante

## Notes importantes

- Tous les dossiers contiennent un `README.md` explicatif
- La structure est modulaire et extensible
- Les configurations sont centralisées
- Le logging et monitoring sont intégrés
- La sécurité est prise en compte dès la conception
