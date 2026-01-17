import React, { useState, useEffect } from 'react';
import { useClient } from '../context/ClientContext';
import { uploadProfilePhoto, getProfilePhotoUrl } from '../services/profileService';
import { Camera, Upload, X, Check } from 'lucide-react';

const ProfilePhotoUploader = ({ size = "w-32 h-32", showUploadButton = true }) => {
  const { client, updateProfileImage } = useClient();
  const [photoUrl, setPhotoUrl] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);

  useEffect(() => {
    const loadProfilePhoto = async () => {
      if (client?.profile_image_url) {
        try {
          const url = await getProfilePhotoUrl(client.profile_image_url);
          setPhotoUrl(url);
        } catch (err) {
          console.error('Error loading profile photo:', err);
          setPhotoUrl(null);
        }
      } else {
        setPhotoUrl(null);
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

  const handleFileSelect = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    // Validate file type
    if (!file.type.match(/image\/(jpeg|png)/)) {
      setError('Seuls les fichiers JPEG et PNG sont autorisés');
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setError('La taille du fichier ne doit pas dépasser 5MB');
      return;
    }

    setError(null);
    
    // Create preview
    const reader = new FileReader();
    reader.onload = (e) => {
      setPreviewUrl(e.target.result);
    };
    reader.readAsDataURL(file);
  };

  const handleUpload = async () => {
    if (!previewUrl) return;

    const clientId = localStorage.getItem('user_id');
    if (!clientId) {
      setError('ID client non trouvé');
      return;
    }

    try {
      setUploading(true);
      setError(null);

      // Convert preview URL back to file
      const response = await fetch(previewUrl);
      const blob = await response.blob();
      const file = new File([blob], 'profile-photo.jpg', { type: 'image/jpeg' });

      const result = await uploadProfilePhoto(clientId, file);
      
      // Update global state
      updateProfileImage(result.downloadUrl);

      
      setPreviewUrl(null);
      setSuccess('Photo de profil mise à jour avec succès');
      setTimeout(() => setSuccess(null), 3000);
      
    } catch (err) {
      setError(err.response?.data?.error || 'Erreur lors de l\'upload de la photo');
    } finally {
      setUploading(false);
    }
  };

  const cancelUpload = () => {
    setPreviewUrl(null);
    setError(null);
  };

  const getInitials = () => {
    if (!client) return '?';
    const first = (client.prenom || '').charAt(0).toUpperCase();
    const last = (client.nom || '').charAt(0).toUpperCase();
    return `${first}${last}` || '?';
  };

  const displayUrl = previewUrl || client?.profile_image_url;

  return (
    <div className="flex flex-col items-center space-y-4">
      {/* Profile Photo Display */}
      <div className="relative">
        {displayUrl ? (
          <img
            src={displayUrl}
            alt="Photo de profil"
            className={`${size} rounded-full object-cover shadow-lg border-4 border-white`}
            onError={() => {
              console.error('Image failed to load, falling back to initials');
              setPhotoUrl(null);
            }}
          />
        ) : (
          <div className={`${size} rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white text-2xl font-bold shadow-lg border-4 border-white`}>
            {getInitials()}
          </div>
        )}
        
        {/* Upload Status Indicator */}
        {uploading && (
          <div className="absolute inset-0 bg-black bg-opacity-50 rounded-full flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div>
          </div>
        )}
      </div>

      {/* Upload Controls */}
      {showUploadButton && (
        <div className="flex flex-col items-center space-y-2">
          {!previewUrl ? (
            <label className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl shadow cursor-pointer transition-colors flex items-center space-x-2">
              <Camera className="w-4 h-4" />
              <span>Changer la photo</span>
              <input
                type="file"
                accept="image/png, image/jpeg"
                onChange={handleFileSelect}
                className="hidden"
              />
            </label>
          ) : (
            <div className="flex space-x-2">
              <button
                onClick={handleUpload}
                disabled={uploading}
                className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-xl shadow transition-colors flex items-center space-x-2 disabled:opacity-50"
              >
                <Check className="w-4 h-4" />
                <span>{uploading ? 'Upload...' : 'Confirmer'}</span>
              </button>
              <button
                onClick={cancelUpload}
                disabled={uploading}
                className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded-xl shadow transition-colors flex items-center space-x-2 disabled:opacity-50"
              >
                <X className="w-4 h-4" />
                <span>Annuler</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* Success Message */}
      {success && (
        <div className="text-green-600 text-sm text-center max-w-xs">
          {success}
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="text-red-600 text-sm text-center max-w-xs">
          {error}
        </div>
      )}
    </div>
  );
};

export default ProfilePhotoUploader;
