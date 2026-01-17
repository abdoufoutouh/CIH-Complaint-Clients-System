import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Menu, Mail, Bell, Calendar, Globe, Settings, LogOut } from 'lucide-react';
import api from '../../services/api';
import { resolveProfileImageUrl } from '../../utils/imageUtils';

const TopNavbar = () => {
  const navigate = useNavigate();
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [now, setNow] = useState(new Date());
  const [userProfile, setUserProfile] = useState({
    nom: localStorage.getItem('user_nom') || '',
    prenom: localStorage.getItem('user_prenom') || '',
    email: localStorage.getItem('user_email') || '',
    profile_image_url: localStorage.getItem('user_profile_image_url') || null,
    role: localStorage.getItem('user_role') || ''
  });

  // Fetch fresh user profile data
  useEffect(() => {
    const fetchUserProfile = async () => {
      try {
        const token = localStorage.getItem('jwt_token');
        const userId = localStorage.getItem('user_id');
        const userRole = localStorage.getItem('user_role');
        
        if (token && userId) {
          let endpoint = '';
          if (userRole === 'ROLE_ADMIN') {
            endpoint = '/api/admin/profile';
          } else if (userRole === 'ROLE_AGENT') {
            endpoint = `/api/agents/${userId}`;
          } else if (userRole === 'ROLE_CLIENT') {
            endpoint = `/api/clients/${userId}`;
          }
          
          if (endpoint) {
            const response = await api.get(endpoint);
            const profileData = response.data;
            
            // Update local state
            setUserProfile({
              nom: profileData.nom || '',
              prenom: profileData.prenom || '',
              email: profileData.email || '',
              profile_image_url: profileData.profile_image_url || null,
              role: profileData.role || ''
            });
            
            // Update localStorage with fresh data
            localStorage.setItem('user_nom', profileData.nom || '');
            localStorage.setItem('user_prenom', profileData.prenom || '');
            localStorage.setItem('user_email', profileData.email || '');
            localStorage.setItem('user_profile_image_url', profileData.profile_image_url || '');
            localStorage.setItem('user_role', profileData.role || '');
          }
        }
      } catch (error) {
        console.error('Error fetching user profile:', error);
        // Keep using localStorage data if fetch fails
      }
    };

    fetchUserProfile();
    
    // Set up interval to refresh profile data every 5 minutes
    const interval = setInterval(fetchUserProfile, 5 * 60 * 1000);
    
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const hours = now.getHours();
  const greeting = hours < 12 ? 'Bonjour' : hours < 18 ? 'Bon après-midi' : 'Bonsoir';

  const handleProfileClick = () => {
    const userRole = localStorage.getItem('user_role');
    if (userRole === 'ROLE_ADMIN') {
      navigate('/admin/settings');
    } else if (userRole === 'ROLE_AGENT') {
      navigate('/agent/settings');
    } else if (userRole === 'ROLE_CLIENT') {
      navigate('/client/settings');
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
  };

  return (
    <>
      {showLogoutModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl p-8 flex flex-col items-center gap-6 min-w-[320px]">
            <span className="text-2xl font-bold text-[#004990] mb-2">Déconnexion</span>
            <p className="text-gray-700 text-center">Êtes-vous sûr de vouloir vous déconnecter ?</p>
            <div className="flex gap-4 mt-4">
              <button
                onClick={handleLogout}
                className="bg-gradient-to-r from-[#004990] to-[#FF6A00] text-white px-6 py-2 rounded-lg font-semibold shadow hover:from-[#FF6A00] hover:to-[#004990] transition"
              >
                Oui, déconnecter
              </button>
              <button
                onClick={() => setShowLogoutModal(false)}
                className="bg-gray-200 text-gray-700 px-6 py-2 rounded-lg font-semibold hover:bg-gray-300 transition"
              >
                Annuler
              </button>
            </div>
          </div>
        </div>
      )}
      <div className="h-16 bg-gradient-to-r from-white/95 via-blue-50/80 to-white/95 border-b border-[#004990]/10 shadow-xl backdrop-blur-md flex items-center justify-between px-6 relative z-10">
        {/* CIH Premium Background Effect */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#004990]/5 via-transparent to-[#FF6A00]/5 opacity-50"></div>
        {/* Left Section - Greeting & clock */}
        <div className="flex items-center space-x-4">
          <button className="lg:hidden p-2 rounded-xl hover:bg-gradient-to-r hover:from-gray-100 hover:to-gray-50 transition-all duration-200 shadow-sm">
            <Menu size={20} className="text-gray-600" />
          </button>
          <div className="text-sm bg-white/70 backdrop-blur-sm rounded-xl px-4 py-2 border border-[#004990]/20 shadow-sm relative z-10">
            <p className="text-gray-800 font-medium">{greeting}, {userProfile.prenom} {userProfile.nom}</p>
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
              <Mail size={18} className="text-gray-600 group-hover:text-[#004990] transition-colors" />
              <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-gradient-to-r from-[#FF6A00] to-[#FF8533] rounded-full text-xs shadow-lg animate-pulse"></span>
            </button>
            <button className="p-2.5 rounded-xl hover:bg-gradient-to-r hover:from-[#004990]/10 hover:to-[#0066CC]/10 transition-all duration-200 relative group shadow-sm hover:shadow-md border border-transparent hover:border-[#004990]/20 relative z-10">
              <Bell size={18} className="text-gray-600 group-hover:text-[#004990] transition-colors" />
              <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-gradient-to-r from-[#FF6A00] to-[#FF8533] rounded-full text-xs shadow-lg animate-pulse"></span>
            </button>
            <button className="p-2.5 rounded-xl hover:bg-gradient-to-r hover:from-[#004990]/10 hover:to-[#0066CC]/10 transition-all duration-200 group shadow-sm hover:shadow-md border border-transparent hover:border-[#004990]/20 relative z-10">
              <Calendar size={18} className="text-gray-600 group-hover:text-[#004990] transition-colors" />
            </button>
          </div>
          {/* Divider */}
          <div className="h-6 w-px bg-gradient-to-b from-transparent via-gray-300 to-transparent"></div>
          {/* Language Selector */}
          <div className="flex items-center space-x-1 bg-white/70 backdrop-blur-sm rounded-xl px-3 py-2 border border-[#004990]/20 hover:shadow-md transition-all duration-200 relative z-10">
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
            className="flex items-center space-x-3 cursor-pointer backdrop-blur-sm rounded-xl px-4 py-2 hover:bg-gradient-to-r hover:from-[#004990]/10 hover:to-[#0066CC]/10 transition-all duration-200 group hover:shadow-lg relative z-10"
          >
            <div className="text-right">
              <p className="text-sm font-bold text-[#004990]">
                {userProfile.prenom} {userProfile.nom}
              </p>
              <p className="text-xs text-gray-600 font-medium">
                {(userProfile.role || '').replace(/^role_/i, '').toUpperCase()}
              </p>
            </div>
            <div className="relative">
              <div className="flex items-center space-x-2 p-1 rounded-xl">
                <div className="w-9 h-9 bg-gradient-to-r from-[#004990] to-[#0066CC] rounded-full flex items-center justify-center shadow-lg ring-2 ring-white">
                  {userProfile.profile_image_url ? (
                    <img 
                      src={resolveProfileImageUrl(userProfile.profile_image_url, userProfile.role?.toLowerCase().replace('role_', '') || 'client')} 
                      alt="Profile" 
                      className="w-full h-full object-cover rounded-full"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                        e.currentTarget.nextElementSibling.style.display = 'flex';
                      }}
                    />
                  ) : null}
                  <div className={`w-full h-full flex items-center justify-center text-white text-xs font-semibold ${userProfile.profile_image_url ? 'hidden' : ''}`}>
                    {userProfile.prenom?.[0]}{userProfile.nom?.[0]}
                  </div>
                </div>
       
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default TopNavbar;
