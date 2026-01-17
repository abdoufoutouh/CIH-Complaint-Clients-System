import apiClient from "./apiClient";
import { getUserIdFromToken } from "./reclamationsClient";

// Categories: GET /api/categories
export const fetchCategories = async () => {
  const { data } = await apiClient.get("/api/categories");
  // Expected shape: [{ value, label }]
  return data;
};

// Submit reclamation (JSON only): POST /api/clients/{clientId}/reclamations/submit
// payload: { titre, description, categorie, clientId, lien? }
export const submitReclamationJson = async (clientId, payload) => {
  try {
    console.debug("[submitReclamationJson] request", {
      clientId,
      payload: { ...payload, description: `len:${payload?.description?.length || 0}` },
    });
    const response = await apiClient.post(
      `/api/clients/${clientId}/reclamations/submit`,
      payload,
      { headers: { "Content-Type": "application/json" } }
    );
    console.debug("[submitReclamationJson] success", {
      status: response.status,
      data: response.data,
    });
    return response.data;
  } catch (err) {
    const status = err?.response?.status;
    const data = err?.response?.data;
    const headers = err?.response?.headers;
    console.error("[submitReclamationJson] error", { status, data, headers });
    throw err;
  }
};

// Submit reclamation with optional file (multipart)
// formValues: { titre, description, categorie, clientId, lien? }, file: File | null
export const submitReclamationMultipart = async (clientId, formValues, file) => {
  try {
    const formData = new FormData();
    // Spring expects @RequestPart("payload") for JSON payload
    formData.append("payload", new Blob([JSON.stringify(formValues)], { type: "application/json" }));
    if (file) {
      formData.append("file", file);
    }

    console.debug("[submitReclamationMultipart] request", {
      clientId,
      formValues: { ...formValues, description: `len:${formValues?.description?.length || 0}` },
      hasFile: !!file,
      fileMeta: file ? { name: file.name, size: file.size, type: file.type } : null,
    });

    const response = await apiClient.post(
      `/api/clients/${clientId}/reclamations/submit`,
      formData,
      { headers: { "Content-Type": "multipart/form-data" } }
    );
    console.debug("[submitReclamationMultipart] success", {
      status: response.status,
      data: response.data,
    });
    return response.data;
  } catch (err) {
    const status = err?.response?.status;
    const data = err?.response?.data;
    const headers = err?.response?.headers;
    console.error("[submitReclamationMultipart] error", { status, data, headers });
    throw err;
  }
};

// Download file: GET /api/files/download/{fileName}
export const downloadFile = async (fileName) => {
  const { data } = await apiClient.get(`/api/files/download/${fileName}`);
  return data.downloadUrl;
};

// Refuse reclamation: POST /api/agents/reclamations/{id}/refuse
// body: { message }
// headers: { 'X-Agent-Id': <agentId> }
export const refuseReclamation = async (reclamationId, message) => {
  const agentId = getUserIdFromToken();
  if (!agentId) throw new Error("Agent ID introuvable dans le token");

  const { data } = await apiClient.post(
    `/api/agents/reclamations/${reclamationId}/refuse`,
    { message },
    { headers: { "X-Agent-Id": String(agentId) } }
  );

  // Expected response shape:
  // {
  //   id: number,
  //   etat: "REFUSER",
  //   refusedAt: string,
  //   refusalMessage: string
  // }
  return data;
};

// Accept reclamation: POST /api/agents/reclamations/{id}/accept
// headers: { 'X-Agent-Id': <agentId> }
export const acceptReclamation = async (reclamationId) => {
  const agentId = getUserIdFromToken();
  if (!agentId) throw new Error("Agent ID introuvable dans le token");

  const { data } = await apiClient.post(
    `/api/agents/reclamations/${reclamationId}/accept`,
    null,
    { headers: { "X-Agent-Id": String(agentId) } }
  );

  // Expected response shape:
  // {
  //   id: number,
  //   etat: "EN_COURS",
  //   acceptedAt: string
  // }
  return data;
};

