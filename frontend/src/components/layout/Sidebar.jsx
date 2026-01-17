import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  Home,
  FileText,
  Clock,
  BarChart2,
  Users,
  Settings,
  LogOut,
} from "lucide-react";
import cihLogo from "../../assets/cih_logo.png";
import { NavLink } from "react-router-dom";

const Sidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  const handleLogout = () => {
    localStorage.clear();
    window.location.replace('/login');
    window.history.pushState(null, '', '/login');
    window.onpopstate = function () { window.location.replace('/login'); };
  };

  const navItems = [
    {
      icon: <Home />,
      name: "Dashboard",
      path: "/agent/dashboard",
    },
    {
      icon: <FileText />,
      name: "Messages",
      path: "/agent/inbox",
    },
    {
      icon: <Clock />,
      name: "Historique",
      path: "/agent/historique",
    },
    {
      icon: <BarChart2 />,
      name: "Statistiques",
      path: "/agent/statistiques",
    },
    {
      icon: <Settings />,
      name: "Paramètres",
      path: "/agent/settings",
    },
    {
      icon: <LogOut size={18} />,
      name: "Déconnexion",
      path: "#",
      onClick: () => setShowLogoutModal(true),
    },
  ];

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
      <div className="w-56 min-h-screen bg-gradient-to-b from-[#003366] via-[#004B87] to-[#002244] shadow-2xl flex flex-col border-r border-[#0066CC]/20">
        {/* Logo Section */}
        <div className="flex flex-col items-center justify-center py-6 px-4 border-b border-[#0066CC]/30 bg-gradient-to-r from-[#004B87]/10 to-[#0066CC]/10">
          <div className="w-16 h-16 mb-3 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center shadow-lg">
            <img
              src={cihLogo}
              alt="CIH Bank"
              className="w-12 h-12 object-contain"
            />
          </div>
          <div className="text-center">
            <h1 className="text-white font-bold text-sm tracking-wide">
              CIH BANK
            </h1>
            <p className="text-[#4A90E2] text-xs font-medium mt-1">
              Agent Portal
            </p>
          </div>
        </div>
        {/* Navigation Menu */}
        <div className="flex flex-col flex-1 py-8">
          <nav className="flex-1">
            <ul className="space-y-1 px-4">
              {navItems.map((item, index) => (
                <li key={index}>
                  {item.name === "Déconnexion" ? (
                    <button
                      onClick={item.onClick}
                      className={`group flex items-center py-3 px-4 text-white text-sm rounded-xl transition-all duration-300 gap-4 relative overflow-hidden w-full text-left hover:bg-gradient-to-r hover:from-[#FF6200] hover:to-[#FF8533] hover:shadow-lg hover:shadow-orange-500/25 hover:border hover:border-orange-400/20`}
                    >
                      <div className="relative z-10 flex items-center gap-4 w-full">
                        <div className="p-1.5 rounded-lg group-hover:bg-white/10 group-hover:shadow-inner">
                          {React.cloneElement(item.icon, { size: 18 })}
                        </div>
                        <span className="font-medium tracking-wide">{item.name}</span>
                      </div>
                      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                    </button>
                  ) : (
                    <NavLink
                      to={item.path}
                      className={`group flex items-center py-3 px-4 text-white text-sm rounded-xl transition-all duration-300 gap-4 relative overflow-hidden ${
                        location.pathname === item.path
                          ? "bg-gradient-to-r from-[#004B87] to-[#0066CC] shadow-lg shadow-blue-500/25 border border-blue-400/20"
                          : "hover:bg-gradient-to-r hover:from-[#0066CC] hover:to-[#4A90E2] hover:shadow-lg hover:shadow-blue-500/10 hover:border hover:border-blue-400/10"
                      }`}
                    >
                      <div className="relative z-10 flex items-center gap-4 w-full">
                        <div className="p-1.5 rounded-lg transition-all duration-300 group-hover:bg-white/10 group-hover:shadow-inner">
                          {React.cloneElement(item.icon, { size: 18 })}
                        </div>
                        <span className="font-medium tracking-wide">{item.name}</span>
                      </div>
                      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                    </NavLink>
                  )}
                </li>
              ))}
            </ul>
          </nav>
          {/* Footer with version info */}
          <div className="px-4 py-4 border-t border-[#0066CC]/20 bg-gradient-to-r from-[#004B87]/5 to-[#0066CC]/5">
            <div className="text-center">
              <p className="text-xs text-gray-400 font-medium">Version 2.1.0</p>
              <p className="text-xs text-gray-500 mt-1">© {new Date().getFullYear()} CIH Bank</p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Sidebar;
