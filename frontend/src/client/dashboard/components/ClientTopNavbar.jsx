import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Menu, MessageSquare, Bell, HelpCircle, Globe, ChevronDown } from 'lucide-react';
import api from '../../../services/api';
import { resolveProfileImageUrl } from '../../../utils/imageUtils';
import { getProfilePhotoUrl } from '../../../services/profileService';

const handleLogout = () => {
  localStorage.clear();
  window.location.replace('/login');
  window.history.pushState(null, '', '/login');
  window.onpopstate = function () { window.location.replace('/login'); };
};

const ClientTopNavbar = () => {
  const navigate = useNavigate();
  const [now, setNow] = useState(new Date());
  const [clientProfile, setClientProfile] = useState({
    nom: localStorage.getItem('user_nom') || '',
    prenom: localStorage.getItem('user_prenom') || '',
    email: localStorage.getItem('user_email') || '',
    profile_image_url: localStorage.getItem('user_profile_image_url') || null,
    profile_image_download_url: localStorage.getItem('user_profile_image_download_url') || null,
    role: localStorage.getItem('user_role') || ''
  });
  const [displayImageUrl, setDisplayImageUrl] = useState(localStorage.getItem('user_profile_image_download_url') || null);

  // Fetch fresh client profile data
  const fetchClientProfile = useCallback(async () => {
    try {
      const token = localStorage.getItem('jwt_token');
      const userId = localStorage.getItem('user_id');
      if (token && userId) {
        const response = await api.get(`/api/clients/${userId}`);
        const profileData = response.data;
        
        // Update local state
        setClientProfile({
          nom: profileData.nom || '',
          prenom: profileData.prenom || '',
          email: profileData.email || '',
          profile_image_url: profileData.profile_image_url || null,
          profile_image_download_url: profileData.profile_image_download_url || null,
          role: profileData.role || ''
        });
        
        // Update localStorage with fresh data
        localStorage.setItem('user_nom', profileData.nom || '');
        localStorage.setItem('user_prenom', profileData.prenom || '');
        localStorage.setItem('user_email', profileData.email || '');
        localStorage.setItem('user_profile_image_url', profileData.profile_image_url || '');
        if (profileData.profile_image_download_url) {
          localStorage.setItem('user_profile_image_download_url', profileData.profile_image_download_url);
          setDisplayImageUrl(profileData.profile_image_download_url);
        }
        localStorage.setItem('user_role', profileData.role || '');
      }
    } catch (error) {
      console.error('Error fetching client profile:', error);
      // Keep using localStorage data if fetch fails
    }
  }, []);

  // Ensure we have a presigned URL to survive refreshes
  useEffect(() => {
    const ensurePresignedUrl = async () => {
      if (clientProfile.profile_image_download_url) {
        setDisplayImageUrl(clientProfile.profile_image_download_url);
        return;
      }
      if (clientProfile.profile_image_url) {
        try {
          const presigned = await getProfilePhotoUrl(clientProfile.profile_image_url);
          if (presigned) {
            setDisplayImageUrl(presigned);
            localStorage.setItem('user_profile_image_download_url', presigned);
          }
        } catch (_) {
          setDisplayImageUrl(null);
        }
      } else {
        setDisplayImageUrl(null);
      }
    };
    ensurePresignedUrl();
  }, [clientProfile.profile_image_url, clientProfile.profile_image_download_url]);

  useEffect(() => {
    fetchClientProfile();
    
    // Set up interval to refresh profile data every 5 minutes
    const interval = setInterval(fetchClientProfile, 5 * 60 * 1000);
    
    return () => clearInterval(interval);
  }, [fetchClientProfile]);

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  
  const hours = now.getHours();
  const greeting = hours < 12 ? 'Bonjour' : hours < 18 ? 'Bon après-midi' : 'Bonsoir';

  const handleProfileClick = () => {
    navigate('/client/settings');
  };

  return (
    <div className="h-16 bg-gradient-to-r from-white/95 via-blue-50/80 to-white/95 border-b border-[#004990]/10 shadow-xl backdrop-blur-md flex items-center justify-between px-6 relative z-10">
      {/* CIH Premium Background Effect */}
      <div className="absolute inset-0 bg-gradient-to-r from-[#004990]/5 via-transparent to-[#FF6A00]/5 opacity-50"></div>
      
      {/* Left Section - Greeting & clock */}
      <div className="flex items-center space-x-4">
        <button className="lg:hidden p-2 rounded-xl hover:bg-gradient-to-r hover:from-gray-100 hover:to-gray-50 transition-all duration-200 shadow-sm">
          <Menu size={20} className="text-gray-600" />
        </button>
        <div className="text-sm bg-white/70 backdrop-blur-sm rounded-xl px-4 py-2 border border-[#004990]/20 shadow-sm relative z-10">
          <p className="text-gray-800 font-medium">{greeting}, {clientProfile.prenom} {clientProfile.nom}</p>
          <p className="text-gray-600 text-xs">
            {now.toLocaleDateString('fr-FR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            {" • "}
            {now.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
          </p>
        </div>
      </div>

      {/* Right Section - Actions & Profile */}
      <div className="flex items-center space-x-4">
        {/* Quick Actions */}
        <div className="flex items-center space-x-1">
          
          <button className="p-2.5 rounded-xl hover:bg-gradient-to-r hover:from-[#004990]/10 hover:to-[#0066CC]/10 transition-all duration-200 relative group shadow-sm hover:shadow-md border border-transparent hover:border-[#004990]/20 relative z-10">
            <MessageSquare size={18} className="text-gray-600 group-hover:text-[#004990] transition-colors" />
            <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-gradient-to-r from-[#FF6A00] to-[#FF8533] rounded-full text-xs shadow-lg animate-pulse"></span>
          </button>
          
          <button className="p-2.5 rounded-xl hover:bg-gradient-to-r hover:from-[#004990]/10 hover:to-[#0066CC]/10 transition-all duration-200 relative group shadow-sm hover:shadow-md border border-transparent hover:border-[#004990]/20 relative z-10">
            <Bell size={18} className="text-gray-600 group-hover:text-[#004990] transition-colors" />
            <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-gradient-to-r from-[#FF6A00] to-[#FF8533] rounded-full text-xs shadow-lg animate-pulse"></span>
          </button>
          
          <button className="p-2.5 rounded-xl hover:bg-gradient-to-r hover:from-[#004990]/10 hover:to-[#0066CC]/10 transition-all duration-200 group shadow-sm hover:shadow-md border border-transparent hover:border-[#004990]/20 relative z-10">
            <HelpCircle size={18} className="text-gray-600 group-hover:text-[#004990] transition-colors" />
          </button>
        </div>

        {/* Divider */}
        <div className="h-6 w-px bg-gradient-to-b from-transparent via-gray-300 to-transparent"></div>

        {/* Language Selector */}
        <div className="flex items-center space-x-1 bg-white/70 backdrop-blur-sm rounded-xl px-3 py-2 transition-all duration-200 relative z-10">
          <Globe size={16} className="text-[#004990]" />
          <select className="text-sm text-[#004990] bg-transparent border-none focus:outline-none cursor-pointer font-medium">
            <option>FR</option>
            <option>AR</option>
            <option>EN</option>
          </select>
        </div>

        {/* Profile Section */}
        <div 
          onClick={handleProfileClick}
          className="flex items-center space-x-3 bg-white/70 backdrop-blur-sm rounded-xl px-4 py-2 cursor-pointer hover:bg-gradient-to-r hover:from-[#004990]/10 hover:to-[#0066CC]/10"
        >
          <div className="text-right">
            <p className="text-sm font-bold text-[#004990]">
              {clientProfile.prenom} {clientProfile.nom}
            </p>
            <p className="text-xs text-gray-600 font-medium">
              {(clientProfile.role || '').replace(/^role_/i, '').toLowerCase()}
            </p>
          </div>
          <div className="relative">
            <div className="flex items-center space-x-2 p-1 rounded-xl transition-all duration-200">
              <div className="w-9 h-9 bg-gradient-to-r from-[#004990] to-[#0066CC] rounded-full flex items-center justify-center shadow-lg ring-2 ring-white">
                {displayImageUrl ? (
                  <img 
                    src={displayImageUrl || resolveProfileImageUrl(clientProfile.profile_image_url, 'client')} 
                    alt="Profile" 
                    className="w-full h-full object-cover rounded-full"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                      e.currentTarget.nextElementSibling.style.display = 'flex';
                    }}
                  />
                ) : null}
                <div className={`w-full h-full flex items-center justify-center text-white text-xs font-semibold ${displayImageUrl ? 'hidden' : ''}`}>
                  {clientProfile.prenom?.[0]}{clientProfile.nom?.[0]}
                </div>
              </div>
              {/* Chevron removed as requested */}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ClientTopNavbar; 