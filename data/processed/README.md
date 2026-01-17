# Dossier Processed - Données Traitées

Ce dossier contient les données transformées et prêtes pour l'ingestion dans le vectorstore.

## Contenu

- Textes extraits et nettoyés
- Chunks de documents segmentés
- Métadonnées enrichies
- Fichiers de configuration pour l'ingestion

## Structure

```
processed/
├── chunks/             # Segments de texte prêts pour l'embedding
├── metadata/           # Métadonnées enrichies des documents
├── embeddings/         # Fichiers d'embeddings pré-calculés (optionnel)
└── configs/            # Configurations d'ingestion
```

## Processus

1. Les données brutes de `../raw/` sont traitées
2. Extraction de texte et nettoyage
3. Segmentation en chunks optimaux
4. Enrichissement des métadonnées
5. Stockage dans ce dossier

## Formats

- JSON (chunks avec métadonnées)
- Parquet (pour les embeddings)
- YAML (configurations)
