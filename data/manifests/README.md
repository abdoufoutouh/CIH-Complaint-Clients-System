# Dossier Manifests - Métadonnées et Configurations

Ce dossier contient les métadonnées, configurations et informations de version pour les datasets.

## Contenu

- Manifests de datasets (versions, sources, métadonnées)
- Configurations d'ingestion
- Schémas de données
- Informations de provenance

## Structure

```
manifests/
├── datasets/           # Manifests des datasets
├── schemas/            # Schémas de données
├── configs/            # Configurations globales
└── provenance/         # Informations de provenance
```

## Format des Manifests

Chaque manifest contient :
- Version du dataset
- Sources des données
- Métadonnées (auteur, date, description)
- Configuration de traitement
- Informations de validation

## Utilisation

- Versioning des datasets
- Traçabilité des données
- Configuration automatique des pipelines
- Validation de l'intégrité des données
