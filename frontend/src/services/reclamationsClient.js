import api from './api.js';

/**
 * Fetch active reclamations for a specific client
 * @param {Object} params - Query parameters
 * @param {number} params.clientId - Client ID
 * @param {number} params.page - Page number (default: 1)
 * @param {number} params.size - Page size (default: 10)
 * @param {Array<string>} params.status - Status filter (default: ['EN_ATTENTE', 'EN_COURS'])
 * @returns {Promise<Array>} Array of reclamations
 * 
 * Backend endpoint: GET /api/clients/{clientId}/reclamations/actives
 * Response: Array of Reclamation objects with fields:
 * - id: Long
 * - tire: String (title)
 * - description: String
 * - etat: String (EN_ATTENTE, EN_COURS only)
 * - priorite: String (HAUTE, MOYENNE, BASSE)
 * - categorie: String
 * - date: Date (creation date)
 * - pieceJointe: String (attachment URL)
 * - lien: String (link)
 * - clientId: Long
 */
export async function fetchActiveClientReclamations({ clientId, page = 1, size = 10, status = [] }) {
  try {
    // Call the dedicated backend endpoint for active client reclamations
    const response = await api.get(`/api/clients/${clientId}/reclamations/actives`);
    
    let reclamations = response.data;
    
    // Apply additional status filtering if needed
    if (status.length > 0) {
      reclamations = reclamations.filter(rec => 
        status.includes(rec.etat?.toUpperCase())
      );
    }
    
    // Client-side pagination
    const startIndex = (page - 1) * size;
    const endIndex = startIndex + size;
    const paginatedReclamations = reclamations.slice(startIndex, endIndex);
    
    return {
      data: paginatedReclamations,
      total: reclamations.length,
      page,
      size,
      totalPages: Math.ceil(reclamations.length / size)
    };
  } catch (error) {
    console.error('Error fetching active client reclamations:', error);
    throw error;
  }
}

/**
 * Fetch all reclamations for a specific client (all statuses)
 * @param {Object} params - Query parameters
 * @param {number} params.clientId - Client ID
 * @param {number} params.page - Page number (default: 1)
 * @param {number} params.size - Page size (default: 10)
 * @param {Array<string>} params.status - Status filter (optional)
 * @param {Array<string>} params.category - Category filter (optional)
 * @param {Array<string>} params.priority - Priority filter (optional)
 * @returns {Promise<Object>} Paginated reclamations with metadata
 * 
 * Backend endpoint: GET /api/clients/{clientId}/reclamations
 * Response: Array of Reclamation objects with all fields
 */
export async function fetchAllClientReclamations({ 
  clientId, 
  page = 1, 
  size = 10, 
  status = [], 
  category = [], 
  priority = [] 
}) {
  try {
    // Call the backend endpoint for all client reclamations
    const response = await api.get(`/api/clients/${clientId}/reclamations`);
    
    let reclamations = response.data;
    
    // Apply filters if provided
    if (status.length > 0) {
      reclamations = reclamations.filter(rec => 
        status.includes(rec.etat?.toUpperCase())
      );
    }
    
    if (category.length > 0) {
      reclamations = reclamations.filter(rec => 
        category.includes(rec.categorie)
      );
    }
    
    if (priority.length > 0) {
      reclamations = reclamations.filter(rec => 
        priority.includes(rec.priorite?.toUpperCase())
      );
    }
    
    // Client-side pagination
    const startIndex = (page - 1) * size;
    const endIndex = startIndex + size;
    const paginatedReclamations = reclamations.slice(startIndex, endIndex);
    
    return {
      data: paginatedReclamations,
      total: reclamations.length,
      page,
      size,
      totalPages: Math.ceil(reclamations.length / size)
    };
  } catch (error) {
    console.error('Error fetching all client reclamations:', error);
    throw error;
  }
}

/**
 * Fetch client statistics (counts by status, etc.)
 * @param {number} clientId - Client ID
 * @returns {Promise<Object>} Statistics object
 * 
 * Backend endpoint: GET /api/clients/{clientId}/reclamations/stats
 * Response: Statistics object with counts
 */
export async function fetchClientStatistics(clientId) {
  try {
    // First, get all reclamations to calculate statistics
    const response = await api.get(`/api/clients/${clientId}/reclamations`);
    const reclamations = response.data;
    
    // Calculate statistics
    const stats = {
      totalComplaints: reclamations.length,
      activeComplaints: reclamations.filter(r => ['EN_ATTENTE', 'EN_COURS'].includes(r.etat?.toUpperCase())).length,
      resolvedComplaints: reclamations.filter(r => r.etat?.toUpperCase() === 'RESOLUE').length,
      refusedComplaints: reclamations.filter(r => r.etat?.toUpperCase() === 'REFUSER').length,
      pendingComplaints: reclamations.filter(r => r.etat?.toUpperCase() === 'EN_ATTENTE').length,
      inProgressComplaints: reclamations.filter(r => r.etat?.toUpperCase() === 'EN_COURS').length,
      highPriorityComplaints: reclamations.filter(r => r.priorite?.toUpperCase() === 'HAUTE').length,
      mediumPriorityComplaints: reclamations.filter(r => r.priorite?.toUpperCase() === 'MOYENNE').length,
      lowPriorityComplaints: reclamations.filter(r => r.priorite?.toUpperCase() === 'BASSE').length,
      // For now, we'll set unread messages to 0 since we don't have a messages API yet
      unreadMessages: 0
    };
    
    return stats;
  } catch (error) {
    console.error('Error fetching client statistics:', error);
    throw error;
  }
}

/**
 * Fetch responses for a client's complaints
 * @param {number} clientId - Client ID
 * @param {boolean} includeRead - Whether to include read responses (default: true)
 * @returns {Promise<Array>} Array of response DTOs: { reclamationId, subject, description, attachmentUrl, attachmentFileName, updatedAt, isRead, complaintStatus }
 * 
 * Backend endpoint: GET /api/clients/{clientId}/reclamations/responses/all
 */
export async function fetchClientResponses(clientId, includeRead = true) {
  try {
    // Use the /responses/all endpoint which includes both RESOLUE and EN_COURS statuses
    const res = await api.get(`/api/clients/${clientId}/reclamations/responses/all`);
    
    // If includeRead is false, filter out read responses
    const responses = includeRead ? res.data : res.data.filter(r => !r.isRead);
    
    console.log('Fetched responses:', responses);
    return responses || [];
  } catch (error) {
    console.error('Error fetching client responses:', error);
    return [];
  }
}

/**
 * Get user ID from JWT token stored in localStorage
 * @returns {number|null} User ID or null if not found
 */
export function getUserIdFromToken() {
  try {
    const token = localStorage.getItem('jwt_token');
    if (!token) return null;
    
    // Decode JWT token (base64 decode the payload part)
    const payload = token.split('.')[1];
    const decodedPayload = JSON.parse(atob(payload));
    
    return decodedPayload.userId || decodedPayload.sub || null;
  } catch (error) {
    console.error('Error decoding JWT token:', error);
    return null;
  }
}

// Admin Group management API
export const GroupApi = {
  list: async () => {
    const { data } = await api.get(`/api/groupes`);
    return data;
  },
  create: async (payload) => {
    const { data } = await api.post(`/api/groupes`, payload);
    return data;
  },
  delete: async (groupeId) => {
    const { data } = await api.delete(`/api/groupes/${groupeId}`);
    return data;
  },
  assignAgent: async (groupeId, agentId) => {
    const { data } = await api.post(`/api/groupes/${groupeId}/agents/${agentId}`);
    return data;
  },
  removeAgent: async (groupeId, agentId) => {
    const { data } = await api.delete(`/api/groupes/${groupeId}/agents/${agentId}`);
    return data;
  },
  setCategories: async (groupeId, codes) => {
    const { data } = await api.put(`/api/groupes/${groupeId}/categories`, { codes });
    return data;
  },
  setAgents: async (groupeId, ids) => {
    const { data } = await api.put(`/api/groupes/${groupeId}/agents`, { ids });
    return data;
  },
  listAgents: async () => {
    const { data } = await api.get(`/api/groupes/agents`);
    return data;
  }
};
