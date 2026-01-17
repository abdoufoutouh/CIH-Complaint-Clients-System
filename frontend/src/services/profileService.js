import apiClient from './apiClient';

export const uploadProfilePhoto = async (clientId, file) => {
  const formData = new FormData();
  formData.append('file', file);

  const response = await apiClient.post(
    `/api/clients/${clientId}/profile-photo`,
    formData,
    {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    }
  );
  return response.data;
};

// Admin avatar upload to MinIO-backed endpoint
export const uploadAdminAvatar = async (file) => {
  const formData = new FormData();
  formData.append('file', file);

  const response = await apiClient.post(
    `/api/admin/profile/photo`,
    formData,
    {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    }
  );
  return response.data; // { message, fileName, downloadUrl }
};

// Agent avatar upload to MinIO-backed endpoint
export const uploadAgentAvatar = async (agentId, file) => {
  const formData = new FormData();
  formData.append('file', file);

  const response = await apiClient.post(
    `/api/agents/${agentId}/profile-photo`,
    formData,
    {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    }
  );
  return response.data; // { message, fileName, downloadUrl }
};

export const getProfilePhotoUrl = async (fileName) => {
  if (!fileName) return null;
  try {
    // Prefer query param endpoint to avoid routing issues with slashes
    const response = await apiClient.get(`/api/files/download`, { params: { fileKey: fileName } });
    if (response.data?.downloadUrl) return response.data.downloadUrl;
  } catch {
    // fallback to path variant
  }
  const response = await apiClient.get(`/api/files/download/${fileName}`);
  return response.data.downloadUrl;
};

export const fetchClientProfile = async (clientId) => {
  const response = await apiClient.get(`/api/clients/${clientId}`);
  return response.data;
};
