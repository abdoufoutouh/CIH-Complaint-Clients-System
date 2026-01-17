import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import apiClient from '../services/apiClient';

const ClientContext = createContext();

export const useClient = () => {
  const context = useContext(ClientContext);
  if (!context) {
    throw new Error('useClient must be used within a ClientProvider');
  }
  return context;
};

export const ClientProvider = ({ children }) => {
  const [client, setClient] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchClientProfile = useCallback(async (clientId) => {
    try {
      setLoading(true);
      const response = await apiClient.get(`/api/clients/${clientId}`);
      setClient(response.data);
      return response.data;
    } catch (error) {
      console.error('Error fetching client profile:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  }, []);

  const updateClientProfile = useCallback((updatedClient) => {
    setClient(updatedClient);
  }, []);

  const updateProfileImage = useCallback((profileImageUrl) => {
    if (client) {
      setClient(prev => ({ ...prev, profile_image_url: profileImageUrl }));
    }
  }, [client]);

  const reloadClientProfile = useCallback(async () => {
    const clientId = localStorage.getItem('user_id');
    const role = localStorage.getItem('user_role');
    
    if (clientId && role === 'ROLE_CLIENT') {
      await fetchClientProfile(clientId);
    } else {
      setClient(null);
      setLoading(false);
    }
  }, [fetchClientProfile]);

  useEffect(() => {
    const clientId = localStorage.getItem('user_id');
    const role = localStorage.getItem('user_role');
    
    if (clientId && role === 'ROLE_CLIENT') {
      fetchClientProfile(clientId);
    } else {
      setLoading(false);
    }
  }, [fetchClientProfile]);

  const value = useMemo(() => ({
    client,
    loading,
    fetchClientProfile,
    updateClientProfile,
    updateProfileImage,
    reloadClientProfile
  }), [client, loading, fetchClientProfile, updateClientProfile, updateProfileImage, reloadClientProfile]);

  return (
    <ClientContext.Provider value={value}>
      {children}
    </ClientContext.Provider>
  );
};
