# Module Ingestion

Module responsable du traitement et de l'ingestion des données dans le système RAG.

## Responsabilités

- Extraction de texte depuis différents formats (PDF, JSON, TXT, etc.)
- Nettoyage et préprocessing des données
- Segmentation en chunks optimaux
- Enrichissement des métadonnées
- Préparation pour l'indexation vectorielle

## Structure

```
ingestion/
├── extractors/         # Extracteurs pour différents formats
├── processors/         # Processeurs de texte et nettoyage
├── chunkers/          # Segmentation en chunks
├── validators/        # Validation des données
└── pipeline/          # Pipeline d'ingestion complet
```

## Processus d'ingestion

1. **Extraction** : Lecture des fichiers depuis `../../../data/raw/`
2. **Nettoyage** : Suppression du bruit, normalisation
3. **Segmentation** : Découpage en chunks de taille optimale
4. **Enrichissement** : Ajout de métadonnées (source, date, type)
5. **Validation** : Vérification de la qualité des données
6. **Stockage** : Sauvegarde dans `../../../data/processed/`

## Formats supportés

- **PDF** : Extraction de texte et structure
- **JSON** : Parsing et extraction de champs
- **TXT** : Traitement direct
- **CSV** : Parsing tabulaire
- **Markdown** : Extraction avec préservation de la structure
- **HTML** : Extraction de contenu textuel

## Configuration

- Taille des chunks
- Métadonnées à extraire
- Règles de nettoyage
- Validation des données
