import React, { useState, useEffect } from 'react';
import { Bell, User, Settings, LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { resolveProfileImageUrl } from '../../utils/imageUtils';

const AdminTopNavbar = () => {
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [adminProfile, setAdminProfile] = useState({
    nom: localStorage.getItem('user_nom') || '',
    prenom: localStorage.getItem('user_prenom') || '',
    email: localStorage.getItem('user_email') || '',
    profile_image_url: localStorage.getItem('user_profile_image_url') || null,
    profile_image_download_url: localStorage.getItem('user_profile_image_download_url') || null
  });
  const [now, setNow] = useState(new Date());
  const navigate = useNavigate();

  // Fetch fresh admin profile data
  useEffect(() => {
    const fetchAdminProfile = async () => {
      try {
        const token = localStorage.getItem('jwt_token');
        if (token) {
          const response = await api.get('/api/admin/profile');
          const profileData = response.data;
          
          // Update local state
          setAdminProfile({
            nom: profileData.nom || '',
            prenom: profileData.prenom || '',
            email: profileData.email || '',
            profile_image_url: profileData.profile_image_url || null,
            profile_image_download_url: profileData.profile_image_download_url || null
          });
          
          // Update localStorage with fresh data
          localStorage.setItem('user_nom', profileData.nom || '');
          localStorage.setItem('user_prenom', profileData.prenom || '');
          localStorage.setItem('user_email', profileData.email || '');
          localStorage.setItem('user_profile_image_url', profileData.profile_image_url || '');
          if (profileData.profile_image_download_url) {
            localStorage.setItem('user_profile_image_download_url', profileData.profile_image_download_url);
          }
        }
      } catch (error) {
        console.error('Error fetching admin profile:', error);
        // Keep using localStorage data if fetch fails
      }
    };

    fetchAdminProfile();
    
    // Set up interval to refresh profile data every 5 minutes
    const interval = setInterval(fetchAdminProfile, 5 * 60 * 1000);
    
    return () => clearInterval(interval);
  }, []);

  const handleLogout = () => {
    localStorage.clear();
    window.location.replace('/login');
  };

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const hours = now.getHours();
  const greeting = hours < 12 ? 'Bonjour' : hours < 18 ? 'Bon après-midi' : 'Bonsoir';

  return (
    <div className="bg-white/95 backdrop-blur-sm border-b border-white/30 shadow-sm relative z-20">
      <div className="px-6 py-4">
        <div className="flex items-center justify-between">
          {/* Left side - Greeting & clock */}
          <div className="flex-1 max-w-lg">
            <div className="px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg">
              <p className="text-sm font-medium text-gray-900">{greeting}, {adminProfile.prenom || ''} {adminProfile.nom || ''}</p>
              <p className="text-xs text-gray-600">
                {now.toLocaleDateString('fr-FR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                {" • "}
                {now.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
              </p>
            </div>
          </div>
             <div>
            {/* Profile Menu */}
            <div className="relative">
              <button
                onClick={() => navigate('/admin/settings')}
                className="flex items-center space-x-3 p-2 hover:bg-gray-100 rounded-lg transition-all duration-200"
                title="Paramètres"
              >
                <div className="w-8 h-8 rounded-full overflow-hidden bg-gradient-to-r from-[#004990] to-[#0066CC] flex items-center justify-center text-white text-xs font-semibold">
                  {(adminProfile.profile_image_download_url || adminProfile.profile_image_url) ? (
                    <img
                      src={adminProfile.profile_image_download_url || resolveProfileImageUrl(adminProfile.profile_image_url, 'admin')}
                      alt={(adminProfile.prenom || '') + ' ' + (adminProfile.nom || '')}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                        e.currentTarget.nextElementSibling.style.display = 'flex';
                      }}
                    />
                  ) : null}
                  <div className={`w-full h-full flex items-center justify-center text-white text-xs font-semibold ${(adminProfile.profile_image_download_url || adminProfile.profile_image_url) ? 'hidden' : ''}`}>
                    {adminProfile.prenom?.[0]}{adminProfile.nom?.[0]}
                  </div>
                </div>
                <div className="hidden md:block text-left">
                  <p className="text-sm font-medium text-gray-900">{adminProfile.prenom} {adminProfile.nom}</p>
                  <p className="text-xs text-gray-500">Administrateur</p>
                </div>
              </button>

              {/* Dropdown removed; direct navigation used */}
            </div>
          </div>
        </div>
      </div>

      {/* Click outside to close dropdowns */}
      {(showProfileMenu || showNotifications) && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => {
            setShowProfileMenu(false);
            setShowNotifications(false);
          }}
        />
      )}
    </div>
  );
};

export default AdminTopNavbar; 