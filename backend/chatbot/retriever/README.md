# Module Retriever

Module de récupération de documents pertinents basé sur la recherche vectorielle et les métadonnées.

## Responsabilités

- Recherche de documents pertinents pour une requête
- Récupération et ranking des résultats
- Filtrage par métadonnées
- Agrégation et post-processing des résultats
- Optimisation de la pertinence

## Structure

```
retriever/
├── search/             # Stratégies de recherche
├── ranking/            # Algorithmes de ranking
├── filters/            # Filtres par métadonnées
├── aggregator/         # Agrégation des résultats
└── strategies/         # Stratégies de récupération
```

## Stratégies de recherche

### Recherche vectorielle
- Similarité cosinus
- Distance euclidienne
- Produit scalaire
- Recherche par clustering

### Recherche hybride
- Combinaison recherche vectorielle + textuelle
- Fusion de résultats
- Re-ranking intelligent
- Filtrage contextuel

### Recherche contextuelle
- Filtrage par type de document
- Recherche temporelle
- Filtrage par domaine
- Recherche multi-modal

## Fonctionnalités

### Récupération
- Recherche par similarité
- Récupération de top-k documents
- Filtrage dynamique
- Pagination des résultats

### Ranking
- Score de pertinence
- Re-ranking avec LLM
- Boost par métadonnées
- Déboost par ancienneté

### Post-processing
- Déduplication
- Agrégation par source
- Tri par pertinence
- Formatage des résultats

## Configuration

- Nombre de résultats à récupérer
- Seuils de pertinence
- Stratégies de ranking
- Filtres par défaut
