import { useCallback, useState } from 'react';
import api from './api.js';
import { getUserIdFromToken } from './reclamationsClient.js';

// Hook to call: POST /api/agents/reclamations/{reclamationId}/response/prepare
// Body: { subject, description, attachmentUrl?, attachmentFileName?, isFinal? }
// Header: { 'X-Agent-Id': <agentId> }
export default function usePrepareResponse() {
  const [loading, setLoading] = useState(false);
  const [fieldErrors, setFieldErrors] = useState(null);

  const prepare = useCallback(async (reclamationId, payload) => {
    setLoading(true);
    setFieldErrors(null);
    try {
      const agentId = getUserIdFromToken();
      if (!agentId) throw new Error('Agent non authentifié');

      // Ensure isFinal is included in the payload
      const requestPayload = {
        subject: payload.subject,
        description: payload.description,
        attachmentUrl: payload.attachmentUrl,
        attachmentFileName: payload.attachmentFileName,
        isFinal: payload.isFinal || false
      };

      const { data } = await api.post(
        `/api/agents/reclamations/${reclamationId}/response/prepare`,
        requestPayload,
        { headers: { 'X-Agent-Id': String(agentId) } }
      );
      return { data };
    } catch (err) {
      const status = err?.response?.status;
      const data = err?.response?.data;
      if (status === 400 && data && (data.subject || data.description)) {
        // Only treat as field validation errors if backend sends field-level messages
        setFieldErrors(data);
      }
      // Let caller handle other 400s (e.g., INVALID_STATE) and all other statuses
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return { prepare, loading, fieldErrors, setFieldErrors };
}


