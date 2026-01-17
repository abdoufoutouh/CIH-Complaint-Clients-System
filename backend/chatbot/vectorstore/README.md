# Module Vectorstore

Module de gestion de la base de données vectorielle pour le stockage et la recherche d'embeddings.

## Responsabilités

- Gestion de la base de données vectorielle
- Indexation des embeddings
- Stockage des métadonnées
- Optimisation des performances de recherche
- Gestion des collections et namespaces

## Structure

```
vectorstore/
├── client/             # Client de connexion au vectorstore
├── indexer/            # Indexation des embeddings
├── collections/        # Gestion des collections
├── metadata/           # Gestion des métadonnées
└── config/             # Configuration du vectorstore
```

## Fonctionnalités

### Indexation
- Chargement des chunks depuis `../../../data/processed/`
- Génération d'embeddings
- Indexation dans la base vectorielle
- Stockage des métadonnées associées

### Recherche
- Recherche par similarité vectorielle
- Filtrage par métadonnées
- Agrégation de résultats
- Optimisation des requêtes

### Gestion
- Création/suppression de collections
- Mise à jour d'index
- Sauvegarde et restauration
- Monitoring des performances

## Technologies supportées

- **ChromaDB** : Base vectorielle locale
- **Pinecone** : Base vectorielle cloud
- **Weaviate** : Base vectorielle avec graphe
- **Qdrant** : Base vectorielle haute performance
- **Milvus** : Base vectorielle distribuée

## Configuration

- Type de vectorstore
- Paramètres de connexion
- Configuration des embeddings
- Optimisations de performance
