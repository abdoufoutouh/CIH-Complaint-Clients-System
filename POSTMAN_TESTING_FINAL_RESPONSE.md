# Postman Testing Guide - Final Response API

## Base Configuration
- **Base URL**: `http://localhost:8080`
- **Headers**: 
  - `Content-Type: application/json`
  - `X-Agent-Id: {agentId}` (remplacez par un ID d'agent valide)

## Test Scenarios

### 1. Réponse Normale (Non Finale)
**Endpoint**: `POST /api/agents/reclamations/{reclamationId}/response/prepare`

**Headers**:
```
X-Agent-Id: 1
Content-Type: application/json
```

**Body**:
```json
{
  "subject": "Clarification demandée",
  "description": "Veuillez nous fournir votre numéro de compte bancaire pour traiter votre réclamation.",
  "attachmentUrl": null,
  "attachmentFileName": null,
  "isFinal": false
}
```

**Expected Response**: `200 OK`
- La réclamation reste en état `EN_COURS`
- Aucun changement d'état

---

### 2. Réponse Finale (Transition vers RESOLUE)
**Endpoint**: `POST /api/agents/reclamations/{reclamationId}/response/prepare`

**Headers**:
```
X-Agent-Id: 1
Content-Type: application/json
```

**Body**:
```json
{
  "subject": "Réponse finale - Réclamation résolue",
  "description": "Votre réclamation a été traitée avec succès. Nous avons effectué les corrections nécessaires sur votre compte. Merci de votre patience.",
  "attachmentUrl": null,
  "attachmentFileName": null,
  "isFinal": true
}
```

**Expected Response**: `200 OK`
- La réclamation passe de `EN_COURS` → `RESOLUE`
- `resolvedByAgentId` est défini
- `finalizedAt` est défini
- `dateResolution` est défini

---

### 3. Tentative de Double Finalisation (Conflict)
**Prérequis**: Réclamation déjà en état `RESOLUE` (après test 2)

**Endpoint**: `POST /api/agents/reclamations/{reclamationId}/response/prepare`

**Headers**:
```
X-Agent-Id: 1
Content-Type: application/json
```

**Body**:
```json
{
  "subject": "Tentative de finalisation en double",
  "description": "Cette réponse ne devrait pas être autorisée",
  "isFinal": true
}
```

**Expected Response**: `409 Conflict`
- Message d'erreur : "Réclamation déjà résolue - finalisation en double interdite"
- Aucun changement d'état

---

### 4. Finalisation Non Autorisée (Agent Différent)
**Prérequis**: Réclamation assignée à un agent différent et en état `EN_COURS`

**Endpoint**: `POST /api/agents/reclamations/{reclamationId}/response/prepare`

**Headers**:
```
X-Agent-Id: 2
Content-Type: application/json
```

**Body**:
```json
{
  "subject": "Tentative non autorisée",
  "description": "Cet agent ne devrait pas pouvoir finaliser cette réclamation",
  "isFinal": true
}
```

**Expected Response**: `404 Not Found`
- Message : "Réclamation introuvable pour cet agent"
- Aucun changement d'état

---

### 5. Réponse Sans isFinal (Comportement Par Défaut)
**Endpoint**: `POST /api/agents/reclamations/{reclamationId}/response/prepare`

**Headers**:
```
X-Agent-Id: 1
Content-Type: application/json
```

**Body**:
```json
{
  "subject": "Réponse sans flag isFinal",
  "description": "Cette réponse devrait être traitée comme non finale par défaut"
}
```

**Expected Response**: `200 OK`
- La réclamation reste en état `EN_COURS`
- `isFinal` est traité comme `false`

---

## Vérifications Post-Test

### Vérifier l'état de la réclamation
**Endpoint**: `GET /api/agents/{clientId}/reclamations/{reclamationId}`

### Vérifier les réponses du client
**Endpoint**: `GET /api/reclamations/{reclamationId}/responses`

## Notes Importantes

1. **Autorisation** : Seul l'agent assigné à la réclamation peut la finaliser
2. **État requis** : Seules les réclamations en état `EN_COURS` peuvent être finalisées
3. **Double finalisation** : Impossible de finaliser une réclamation déjà résolue
4. **Audit** : Toutes les finalisations sont tracées avec l'agent et la date
5. **Email** : Les rappels email continuent d'être envoyés pour les réponses non finales

## Codes d'Erreur

- `400 Bad Request` : Données invalides
- `404 Not Found` : Réclamation introuvable ou non autorisée
- `409 Conflict` : Tentative de double finalisation
- `422 Unprocessable Entity` : État invalide pour l'opération
