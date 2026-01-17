# Dossier Raw - Données Brutes

Ce dossier contient les données sources brutes avant tout traitement.

## Contenu attendu

- Documents PDF (manuels, guides, procédures)
- Fichiers JSON (données structurées, configurations)
- Fichiers texte (logs, transcriptions)
- Documents CSV (données tabulaires)
- Fichiers Markdown (documentation)

## Organisation recommandée

```
raw/
├── documents/          # Documents PDF et autres formats
├── json_data/          # Données JSON structurées
├── text_files/         # Fichiers texte simples
├── csv_data/           # Données tabulaires
└── documentation/      # Documentation Markdown
```

## Règles importantes

- Ne pas modifier les fichiers dans ce dossier
- Les fichiers sont traités en lecture seule
- Conserver l'organisation originale des fichiers
- Ajouter des métadonnées dans `../manifests/` si nécessaire
