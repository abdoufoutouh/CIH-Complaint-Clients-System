# Dossier Data - Chatbot RAG

Ce dossier contient toutes les données nécessaires au fonctionnement du module de chatbot RAG.

## Structure

- `raw/` - Données brutes (PDF, JSON, TXT, etc.) avant traitement
- `processed/` - Données transformées et prêtes pour l'ingestion vectorielle
- `manifests/` - Métadonnées et configurations des datasets

## Utilisation

1. Placez vos documents sources dans `raw/`
2. Les scripts d'ingestion traiteront et déplaceront les données vers `processed/`
3. Les manifests permettent de gérer les versions et métadonnées des datasets

## Formats supportés

- PDF
- JSON
- TXT
- CSV
- Markdown
- HTML
