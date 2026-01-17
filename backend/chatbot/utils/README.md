# Module Utils

Module d'utilitaires et helpers partagés pour le système de chatbot RAG.

## Responsabilités

- Fonctions utilitaires communes
- Helpers de traitement de texte
- Outils de validation
- Fonctions de logging et monitoring
- Utilitaires de configuration

## Structure

```
utils/
├── text/               # Utilitaires de traitement de texte
├── validation/         # Fonctions de validation
├── logging/            # Système de logging
├── config/             # Helpers de configuration
├── metrics/            # Métriques et monitoring
└── helpers/            # Autres utilitaires
```

## Fonctionnalités

### Traitement de texte
- Nettoyage et normalisation
- Tokenisation
- Extraction d'entités
- Similarité textuelle
- Formatage de sortie

### Validation
- Validation des entrées
- Vérification des formats
- Contrôle de qualité
- Validation des métadonnées
- Tests de cohérence

### Logging
- Logs structurés
- Niveaux de log configurables
- Rotation des logs
- Monitoring des performances
- Alertes automatiques

### Configuration
- Chargement de config
- Validation des paramètres
- Gestion des environnements
- Variables d'environnement
- Configuration par défaut

### Métriques
- Métriques de performance
- Statistiques d'utilisation
- Monitoring en temps réel
- Alertes et notifications
- Rapports automatiques

## Utilisation

Ce module est utilisé par tous les autres modules du chatbot pour :
- Standardiser le traitement de texte
- Centraliser la validation
- Harmoniser le logging
- Simplifier la configuration
