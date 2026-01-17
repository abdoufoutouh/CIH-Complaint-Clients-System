# Guide de dépannage - Problème isRead

## Problème identifié
Les réponses marquées comme "lues" réapparaissent après refresh de la page.

## Causes possibles

### 1. Migration non appliquée
**Symptôme** : Le champ `is_read` n'existe pas dans la table `reponse`
**Solution** : Exécuter la migration `V9__add_is_read_to_reponse.sql`

### 2. Champ isRead null au lieu de false
**Symptôme** : Les réponses existantes ont `isRead = null`
**Solution** : Utiliser l'endpoint de reset ou exécuter la migration

### 3. Cache de l'application
**Symptôme** : Les changements ne sont pas reflétés immédiatement
**Solution** : Redémarrer l'application Spring Boot

### 4. Problème de logique dans le service
**Symptôme** : Les logs de debug montrent des incohérences
**Solution** : Vérifier la logique de filtrage

## Étapes de résolution

### Étape 1: Vérifier la migration
```sql
-- Vérifier que le champ existe
DESCRIBE reponse;

-- Vérifier les valeurs actuelles
SELECT id, is_read FROM reponse LIMIT 5;
```

### Étape 2: Appliquer la migration si nécessaire
```sql
-- Migration V9
ALTER TABLE reponse ADD COLUMN is_read BOOLEAN NOT NULL DEFAULT FALSE;
UPDATE reponse SET is_read = TRUE WHERE id IS NOT NULL AND is_read IS NULL;
UPDATE reponse SET is_read = FALSE WHERE is_read IS NULL;
```

### Étape 3: Tester l'API
```bash
# 1. Vérifier le statut d'une réponse
curl -X GET "http://localhost:8080/api/clients/1/reclamations/1/response/status"

# 2. Réinitialiser toutes les réponses
curl -X POST "http://localhost:8080/api/clients/1/reclamations/responses/reset"

# 3. Vérifier la liste des réponses non lues
curl -X GET "http://localhost:8080/api/clients/1/reclamations/responses"

# 4. Marquer une réponse comme lue
curl -X PUT "http://localhost:8080/api/clients/1/reclamations/1/response/read"

# 5. Vérifier que la réponse a disparu
curl -X GET "http://localhost:8080/api/clients/1/reclamations/responses"
```

### Étape 4: Vérifier les logs
Regarder les logs de debug dans la console Spring Boot :
```
DEBUG: Found X reclamations for client Y
DEBUG: Reclamation Z has response, isRead = false
DEBUG: Adding unread response for reclamation Z
```

### Étape 5: Vérifier la base de données
```sql
-- Vérifier le statut des réponses
SELECT r.id, r.is_read, r.subject 
FROM reponse r 
JOIN reclamation rec ON r.reclamation_id = rec.id 
WHERE rec.client_id = 1;
```

## Endpoints de test disponibles

1. **GET** `/api/clients/{clientId}/reclamations/responses` - Réponses non lues
2. **GET** `/api/clients/{clientId}/reclamations/responses/all` - Toutes les réponses
3. **PUT** `/api/clients/{clientId}/reclamations/{reclamationId}/response/read` - Marquer comme lu
4. **GET** `/api/clients/{clientId}/reclamations/{reclamationId}/response/status` - Statut d'une réponse
5. **POST** `/api/clients/{clientId}/reclamations/responses/reset` - Reset pour tests

## Vérification finale

Après avoir suivi ces étapes :

1. ✅ Le champ `is_read` existe dans la table `reponse`
2. ✅ Les réponses existantes ont `is_read = true` ou `is_read = false` (pas de NULL)
3. ✅ L'endpoint `/responses` retourne uniquement les réponses non lues
4. ✅ L'endpoint `/response/read` met à jour correctement le statut
5. ✅ Après refresh, les réponses lues ne réapparaissent plus

## Si le problème persiste

1. **Vérifier les logs de debug** dans la console Spring Boot
2. **Vérifier la base de données** directement avec SQL
3. **Tester avec Postman** ou un autre client HTTP
4. **Vérifier les permissions** de la base de données
5. **Redémarrer l'application** complètement
