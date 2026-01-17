import React, { useState, useEffect } from 'react';
import { useClient } from '../context/ClientContext';
import { getProfilePhotoUrl } from '../services/profileService';

const ProfilePhoto = ({ size = "w-10 h-10", className = "" }) => {
  const { client } = useClient();
  const [photoUrl, setPhotoUrl] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    const loadProfilePhoto = async () => {
      if (client?.profile_image_url) {
        try {
          setLoading(true);
          setError(false);
          const url = await getProfilePhotoUrl(client.profile_image_url);
          setPhotoUrl(url);
        } catch (err) {
          console.error('Error loading profile photo:', err);
          setError(true);
          setPhotoUrl(null);
        } finally {
          setLoading(false);
        }
      } else {
        setPhotoUrl(null);
        setLoading(false);
      }
    };

    loadProfilePhoto();
  }, [client?.profile_image_url]);

  // Recharger l'URL présignée toutes les 9 minutes (avant expiration)
  useEffect(() => {
    if (!client?.profile_image_url) return;

    const refreshInterval = setInterval(async () => {
      try {
        const url = await getProfilePhotoUrl(client.profile_image_url);
        setPhotoUrl(url);
      } catch (err) {
        console.error('Error refreshing profile photo URL:', err);
      }
    }, 9 * 60 * 1000); // 9 minutes

    return () => clearInterval(refreshInterval);
  }, [client?.profile_image_url]);

  const getInitials = () => {
    if (!client) return '?';
    const first = (client.prenom || '').charAt(0).toUpperCase();
    const last = (client.nom || '').charAt(0).toUpperCase();
    return `${first}${last}` || '?';
  };

  if (loading) {
    return (
      <div className={`${size} rounded-full bg-gray-200 animate-pulse ${className}`} />
    );
  }

  if (photoUrl && !error) {
    return (
      <img
        src={photoUrl}
        alt={`${client?.prenom || ''} ${client?.nom || ''}`.trim() || 'Profile'}
        className={`${size} rounded-full object-cover ${className}`}
        onError={() => setError(true)}
      />
    );
  }

  return (
    <div className={`${size} rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white text-sm font-semibold ${className}`}>
      {getInitials()}
    </div>
  );
};

export default ProfilePhoto;
