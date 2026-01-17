
import React, { useState, useCallback } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  Home,
  FileText,
  Inbox,
  History,
  Settings,
  LogOut,
  Plus,
  HelpCircle,
} from "lucide-react";
import cihLogo from "../../../assets/cih_logo.png";
import { NavLink } from "react-router-dom";
import { useClient } from "../../../context/ClientContext";

const ClientSidebar = ({ onNewComplaint }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { reloadClientProfile } = useClient();
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  // Logout handler from the agent's sidebar
  const handleLogout = useCallback(() => {
    localStorage.clear();
    // Nettoyer le contexte client
    reloadClientProfile();
    window.location.replace('/login');
    window.history.pushState(null, '', '/login');
    window.onpopstate = function () { window.location.replace('/login'); };
  }, [reloadClientProfile]);

  const navItems = [
    {
      icon: <Home />,
      name: "Dashboard",
      path: "/client/dashboard"
    },
    {
      icon: <FileText />,
      name: "Mes Réclamations",
      path: "/client/dashboard/reclamations"
    },
    {
      icon: <Inbox />,
      name: "Boîte de Réception",
      path: "/client/dashboard/inbox"
    },
    {
      icon: <History />,
      name: "Historique",
      path: "/client/dashboard/history"
    },
    {
      icon: <HelpCircle />,
      name: "Aide",
      path: "/client/dashboard/help"
    },
    {
      icon: <Settings />,
      name: "Paramètres",
      path: "/client/settings"
    },
    {
      icon: <LogOut size={18} />,
      name: "Déconnexion",
      path: "#",
      // Updated onClick to show the modal
      onClick: () => setShowLogoutModal(true),
    },
  ];

  // Handle navigation
  const handleNavigation = useCallback((item) => {
    if (item.path && item.path !== '#') {
      navigate(item.path);
    }
  }, [navigate]);

  return (
    <>
      {/* Logout Modal from the agent's sidebar */}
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
      <div className="w-48 h-screen bg-gradient-to-b from-[#003366] via-[#004B87] to-[#002244] shadow-2xl flex flex-col border-r border-[#0066CC]/20 fixed left-0 top-0 z-40 overflow-hidden">
        {/* Logo Section - More compact */}
        <div className="flex flex-col items-center justify-center py-3 px-3 border-b border-[#0066CC]/30 bg-gradient-to-r from-[#004B87]/10 to-[#0066CC]/10">
          <div className="w-10 h-10 mb-2 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center shadow-lg">
            <img
              src={cihLogo}
              alt="CIH Bank"
              className="w-8 h-8 object-contain"
            />
          </div>
          <div className="text-center">
            <h1 className="text-white font-bold text-xs tracking-wide">
              CIH BANK
            </h1>
            <p className="text-[#4A90E2] text-xs font-medium">
              Espace Client
            </p>
          </div>
        </div>
        
        {/* Navigation Menu - More compact */}
        <div className="flex flex-col flex-1 py-2">
          <nav className="flex-1">
            <ul className="space-y-0.5 px-2">
              {/* Ajouter Réclamation Button - More compact */}
              {onNewComplaint && (
                <li className="mb-2">
                  <button
                    onClick={onNewComplaint}
                    className="group flex items-center py-2 px-3 text-white text-xs rounded-lg transition-all duration-300 gap-2 relative overflow-hidden w-full text-left bg-gradient-to-r from-[#FF6A00] to-[#FF8533] hover:from-[#FF8533] hover:to-[#FF6A00] shadow-lg shadow-orange-500/25 border border-orange-400/20"
                  >
                    <div className="relative z-10 flex items-center gap-2 w-full">
                      <div className="p-1 rounded-md group-hover:bg-white/10 group-hover:shadow-inner">
                        <Plus size={14} />
                      </div>
                      <span className="font-medium tracking-wide">Ajouter Réclamation</span>
                    </div>
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                  </button>
                </li>
              )}
              
              {navItems.map((item, index) => (
                <li key={index}>
                  {/* Logic to render a button for "Déconnexion" and NavLink for others */}
                  {item.name === "Déconnexion" ? (
                    <button
                      onClick={item.onClick}
                      className={`group flex items-center py-2 px-3 text-white text-xs rounded-lg transition-all duration-300 gap-2 relative overflow-hidden w-full text-left hover:bg-gradient-to-r hover:from-[#FF6200] hover:to-[#FF8533] hover:shadow-lg hover:shadow-orange-500/25 hover:border hover:border-orange-400/20`}
                    >
                      <div className="relative z-10 flex items-center gap-2 w-full">
                        <div className="p-1 rounded-md group-hover:bg-white/10 group-hover:shadow-inner">
                          {React.cloneElement(item.icon, { size: 14 })}
                        </div>
                        <span className="font-medium tracking-wide">{item.name}</span>
                      </div>
                      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                    </button>
                  ) : (
                    <button
                      onClick={() => handleNavigation(item)}
                      className={`group flex items-center py-2 px-3 text-white text-xs rounded-lg transition-all duration-300 gap-2 relative overflow-hidden w-full text-left ${
                        location.pathname === item.path
                          ? "bg-gradient-to-r from-[#004B87] to-[#0066CC] shadow-lg shadow-blue-500/25 border border-blue-400/20"
                          : "hover:bg-gradient-to-r hover:from-[#0066CC] hover:to-[#4A90E2] hover:shadow-lg hover:shadow-blue-500/10 hover:border hover:border-blue-400/10"
                      }`}
                    >
                      <div className="relative z-10 flex items-center gap-2 w-full">
                        <div className="p-1 rounded-md transition-all duration-300 group-hover:bg-white/10 group-hover:shadow-inner">
                          {React.cloneElement(item.icon, { size: 14 })}
                        </div>
                        <span className="font-medium tracking-wide">{item.name}</span>
                      </div>
                      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                    </button>
                  )}
                </li>
              ))}
            </ul>
                     </nav>
           
                       {/* Company Footer - More compact */}
            <div className="px-3 py-3 border-t border-[#0066CC]/30">
              <div className="text-center">
                <p className="text-white/40 text-xs">
                  © 2025 CIH BANK
                </p>
                <p className="text-white/30 text-xs">
                  @cihbank.ma
                </p>
              </div>
            </div>
         </div>
       </div>
     </>
   );
 };

export default ClientSidebar;