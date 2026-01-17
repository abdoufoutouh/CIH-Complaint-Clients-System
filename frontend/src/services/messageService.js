import axios from 'axios';
import apiClient from './apiClient';

// Legacy base URL kept for backward compatibility of existing functions
const LEGACY_API_URL = 'http://localhost:8080/api/messages';

const getAuthHeaders = () => {
  // Align with the rest of the app which stores JWT under 'jwt_token'
  const token = localStorage.getItem('jwt_token') || localStorage.getItem('token');
  return {
    'Authorization': token ? `Bearer ${token}` : undefined,
    'Content-Type': 'application/json'
  };
};

// New messaging feature: reclamation-scoped messages
// GET /api/reclamations/{reclamationId}/messages
export const fetchReclamationMessages = async (reclamationId, role, actorId) => {
  const url = `http://localhost:8080/api/reclamations/${reclamationId}/messages`;
  const baseHeaders = getAuthHeaders();
  const identityHeader = role === 'CLIENT' ? { 'X-Client-Id': String(actorId) } : { 'X-Agent-Id': String(actorId) };
  const headers = { ...baseHeaders, ...identityHeader };
  
  console.log('Fetching messages:', { url, role, actorId, headers });
  
   try {
    const response = await axios.get(url, { headers });
    console.log('Messages API response:', response.data);
    return response.data || [];
  } catch (error) {
    console.error('Erreur lors du chargement des messages:', error);
    console.error('Error details:', {
      status: error.response?.status,
      statusText: error.response?.statusText,
      data: error.response?.data,
      url: error.config?.url,
      headers: error.config?.headers
    });
    throw error;
  }
};

// POST /api/reclamations/{reclamationId}/messages with role-aware header
// role: 'CLIENT' | 'AGENT'
export const sendReclamationMessage = async (reclamationId, payload, role, actorId) => {
  const url = `http://localhost:8080/api/reclamations/${reclamationId}/messages`;
  const baseHeaders = getAuthHeaders();
  const identityHeader = role === 'CLIENT' ? { 'X-Client-Id': String(actorId) } : { 'X-Agent-Id': String(actorId) };
  const headers = { ...baseHeaders, ...identityHeader };
  try {
    const response = await axios.post(url, payload, { headers });
    return response.data;
  } catch (error) {
    console.error('Erreur lors de l\'envoi du message:', error);
    throw error;
  }
};

// Multipart variant to support file upload (MinIO-backed) alongside JSON payload
// payload: { subject, body }
export const sendReclamationMessageMultipart = async (reclamationId, payload, file, role, actorId) => {
  const url = `http://localhost:8080/api/reclamations/${reclamationId}/messages`;
  const identityHeader = role === 'CLIENT' ? { 'X-Client-Id': String(actorId) } : { 'X-Agent-Id': String(actorId) };
  const formData = new FormData();
  formData.append('payload', new Blob([JSON.stringify(payload)], { type: 'application/json' }));
  if (file) {
    formData.append('file', file);
  }
  try {
    const response = await axios.post(url, formData, {
      headers: {
        ...identityHeader,
        'Authorization': (localStorage.getItem('jwt_token') || localStorage.getItem('token')) ? `Bearer ${localStorage.getItem('jwt_token') || localStorage.getItem('token')}` : undefined,
        'Content-Type': 'multipart/form-data'
      }
    });
    return response.data;
  } catch (error) {
    console.error('Erreur lors de l\'envoi du message (multipart):', error);
    throw error;
  }
};

// Upload a file to MinIO through backend unified file controller
export const uploadMessageAttachment = async (file) => {
  const formData = new FormData();
  formData.append('file', file);
  const { data } = await apiClient.post('/api/files/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
  // Expected: { message: 'Fichier uploadé avec succès', fileName: '<key>' }
  return data?.fileName;
};

// -------- Existing functions (kept, not used by new feature) --------
export const sendMessage = async (messageData) => {
  try {
    const response = await axios.post(`${LEGACY_API_URL}/send`, messageData, { headers: getAuthHeaders() });
    return response.data;
  } catch (error) {
    console.error('Error sending message:', error);
    throw error;
  }
};

export const getClientInbox = async () => {
  try {
    const response = await axios.get(`${LEGACY_API_URL}/client/inbox`, { headers: getAuthHeaders() });
    return response.data;
  } catch (error) {
    console.error('Error fetching client inbox:', error);
    throw error;
  }
};

export const getMessagesByComplaint = async (complaintId) => {
  try {
    const response = await axios.get(`${LEGACY_API_URL}/complaint/${complaintId}`, { headers: getAuthHeaders() });
    return response.data;
  } catch (error) {
    console.error('Error fetching messages by complaint:', error);
    throw error;
  }
};

export const markAsRead = async (messageId) => {
  try {
    const response = await axios.put(`${LEGACY_API_URL}/${messageId}/read`, {}, { headers: getAuthHeaders() });
    return response.data;
  } catch (error) {
    console.error('Error marking message as read:', error);
    throw error;
  }
};
