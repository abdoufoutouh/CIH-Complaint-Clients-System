# Test de l'API isRead

## Endpoints disponibles

### 1. Récupérer les réponses non lues (liste principale)
```
GET /api/clients/{clientId}/reclamations/responses
```
- Retourne uniquement les réponses avec `isRead = false`
- Utilisé pour la liste principale des réponses

### 2. Récupérer toutes les réponses (historique)
```
GET /api/clients/{clientId}/reclamations/responses/all
```
- Retourne toutes les réponses (lues et non lues)
- Utilisé pour l'historique complet

### 3. Marquer une réponse comme lue
```
PUT /api/clients/{clientId}/reclamations/{reclamationId}/response/read
```
- Met à jour `isRead = true` pour la réponse spécifiée

### 4. Vérifier le statut d'une réponse
```
GET /api/clients/{clientId}/reclamations/{reclamationId}/response/status
```
- Retourne le statut de lecture d'une réponse spécifique

### 5. Réinitialiser toutes les réponses (pour les tests)
```
POST /api/clients/{clientId}/reclamations/responses/reset
```
- Remet toutes les réponses à `isRead = false`

## Test de fonctionnement

1. **Vérifier que les réponses existantes ont le champ isRead** :
   ```
   GET /api/clients/1/reclamations/1/response/status
   ```

2. **Réinitialiser toutes les réponses à "non lues"** :
   ```
   POST /api/clients/1/reclamations/responses/reset
   ```

3. **Vérifier que la liste principale ne contient que les non lues** :
   ```
   GET /api/clients/1/reclamations/responses
   ```

4. **Marquer une réponse comme lue** :
   ```
   PUT /api/clients/1/reclamations/1/response/read
   ```

5. **Vérifier que la réponse a disparu de la liste principale** :
   ```
   GET /api/clients/1/reclamations/responses
   ```

6. **Vérifier qu'elle apparaît dans l'historique complet** :
   ```
   GET /api/clients/1/reclamations/responses/all
   ```

## Problèmes potentiels

- **Migration non appliquée** : Vérifier que le fichier `V9__add_is_read_to_reponse.sql` a été exécuté
- **Champ isRead null** : Les réponses existantes peuvent avoir `isRead = null` au lieu de `false`
- **Cache de l'application** : Redémarrer l'application après la migration
