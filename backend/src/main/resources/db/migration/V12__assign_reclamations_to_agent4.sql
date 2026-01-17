-- Migration V12: Assign reclamations to agent 4 for testing
-- This migration assigns some reclamations that have messages to agent 4

-- First, let's make sure agent 4 exists
INSERT INTO agent (id, nom, prenom, adresse, telephone, email, password, role, disponibilite, groupe_id)
SELECT 4, 'Agent', 'Quatre', 'Adresse Agent 4', '0600000004', 'agent4@cih.ma', '$2a$10$dummy', 'AGENT', 'DISPONIBLE', 1
WHERE NOT EXISTS (SELECT 1 FROM agent WHERE id = 4);

-- Now assign some reclamations that have messages to agent 4
-- Based on the message table data, reclamations 14, 74, 82, 171, 89, 93, 172, 101, 174, 176, 177, 178, 179, 180, 181 have messages
UPDATE reclamation SET agent_id = 4 WHERE id IN (14, 74, 82, 171, 89, 93, 172, 101, 174, 176, 177, 178, 179, 180, 181);

-- Also assign some other reclamations to agent 4 for variety
UPDATE reclamation SET agent_id = 4 WHERE id IN (119, 122, 125, 127) AND agent_id IS NULL;

-- If those reclamations don't exist, create some new ones for agent 4
INSERT INTO reclamation (etat, description, pieceJointe, lien, client_id, agent_id, chatbot_id, categorie_id, tire, priorite)
SELECT 
  'EN_COURS' as etat,
  CONCAT('Réclamation test agent 4 - ', FLOOR(RAND() * 1000)) as description,
  NULL as pieceJointe,
  NULL as lien,
  1 as client_id,
  4 as agent_id,
  1 as chatbot_id,
  1 as categorie_id,
  CONCAT('Test Agent 4 - ', FLOOR(RAND() * 1000)) as tire,
  'MOYENNE' as priorite
FROM (SELECT 1 UNION SELECT 2 UNION SELECT 3 UNION SELECT 4) as numbers
WHERE NOT EXISTS (
  SELECT 1 FROM reclamation r WHERE r.agent_id = 4
);
