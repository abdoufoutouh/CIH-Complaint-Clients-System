import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  Home,
  Users,
  FileText,
  BarChart2,
  Settings,
  LogOut,
  Shield,
  Activity,
  Layers,
} from "lucide-react";
import cihLogo from "../../assets/cih_logo.png";
import { NavLink } from "react-router-dom";

const AdminSidebar = () => {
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
      path: "/admin/dashboard",
    },
    {
      icon: <Users />,
      name: "Gestion Agents",
      path: "/admin/agents",
    },
    {
      icon: <FileText />,
      name: "Réclamations",
      path: "/admin/reclamations",
    },
    {
      icon: <BarChart2 />,
      name: "Statistiques",
      path: "/admin/statistics",
    },
    {
      icon: <Layers />,
      name: "Groupes",
      path: "/admin/groups",
    },
    {
      icon: <Activity />,
      name: "Performance",
      path: "/admin/performance",
    },
    {
      icon: <Shield />,
      name: "Système",
      path: "/admin/system",
    },
    {
      icon: <Settings />,
      name: "Paramètres",
      path: "/admin/settings",
    },
    {
      icon: <LogOut size={16} />,
      name: "Déconnexion",
      path: "#",
      onClick: () => setShowLogoutModal(true),
    },
  ];

  return (
    <>
      {showLogoutModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="bg-gray-900 rounded-2xl shadow-2xl p-6 flex flex-col items-center gap-4 min-w-[300px] border border-gray-700">
            <span className="text-xl font-bold text-cyan-400 mb-1">Déconnexion</span>
            <p className="text-gray-300 text-center text-sm">Êtes-vous sûr de vouloir vous déconnecter ?</p>
            <div className="flex gap-3 mt-3">
              <button
                onClick={handleLogout}
                className="bg-gradient-to-r from-cyan-500 to-blue-600 text-white px-4 py-2 rounded-lg font-semibold shadow-lg hover:from-cyan-600 hover:to-blue-700 transition-all duration-200 hover:shadow-cyan-500/25 text-sm"
              >
                Oui, déconnecter
              </button>
              <button
                onClick={() => setShowLogoutModal(false)}
                className="bg-gray-700 text-gray-300 px-4 py-2 rounded-lg font-semibold hover:bg-gray-600 transition-all duration-200 border border-gray-600 text-sm"
              >
                Annuler
              </button>
            </div>
          </div>
        </div>
      )}
      <div className="w-56 h-screen bg-gradient-to-b from-gray-950 via-gray-900 to-black shadow-2xl flex flex-col border-r border-gray-800 relative overflow-hidden">
        {/* Animated background elements */}
        <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/5 via-transparent to-blue-600/5"></div>
        <div className="absolute top-0 left-0 w-full h-0.5 bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-600"></div>
        
        {/* Logo Section */}
        <div className="relative z-10 flex flex-col items-center justify-center py-4 px-3 border-b border-gray-800 bg-gradient-to-r from-gray-900/50 to-gray-800/50 backdrop-blur-sm">
          <div className="w-12 h-12 mb-2 rounded-xl bg-gradient-to-br from-gray-800 to-gray-900 p-1 shadow-lg border border-gray-700">
            <div className="w-full h-full rounded-lg bg-gradient-to-br from-cyan-500/20 to-blue-600/20 backdrop-blur-sm flex items-center justify-center">
              <img
                src={cihLogo}
                alt="CIH Bank"
                className="w-8 h-8 object-contain filter brightness-110"
              />
            </div>
          </div>
          <div className="text-center">
          <h1 className="noto-nastaliq-urdu text-white text-sm tracking-wide mb-1">
  CIH بنك
</h1>


            <div className="flex items-center justify-center gap-1">
              <div className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-pulse"></div>
              <p className="text-cyan-400 text-xs font-medium">
                Admin Portal
              </p>
              <div className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-pulse"></div>
            </div>
          </div>
        </div><br></br>

        {/* Navigation Menu */}
        <div className="relative z-10 flex flex-col flex-1 py-3">
          <nav className="flex-1">
            <ul className="space-y-1 px-2">
              {navItems.map((item, index) => (
                <li key={index}>
                  {item.name === "Déconnexion" ? (
                    <button
                      onClick={item.onClick}
                      className={`group flex items-center py-2 px-3 text-gray-300 text-sm rounded-lg transition-all duration-200 gap-3 relative overflow-hidden w-full text-left hover:text-white hover:bg-gradient-to-r hover:from-red-600/20 hover:to-orange-600/20 hover:border hover:border-red-500/30 hover:shadow-md hover:shadow-red-500/10`}
                    >
                      <div className="relative z-10 flex items-center gap-3 w-full">
                        <div className="p-1.5 rounded-md group-hover:bg-red-500/20 group-hover:shadow-inner transition-all duration-200">
                          {React.cloneElement(item.icon, { size: 16, className: "group-hover:text-red-400 transition-colors" })}
                        </div>
                        <span className="font-medium text-xs">{item.name}</span>
                      </div>
                    </button>
                  ) : (
                    <NavLink
                      to={item.path}
                      className={`group flex items-center py-2 px-3 text-gray-300 text-sm rounded-lg transition-all duration-200 gap-3 relative overflow-hidden ${
                        location.pathname === item.path
                          ? "bg-gradient-to-r from-cyan-600/20 to-blue-600/20 text-white shadow-md shadow-cyan-500/20 border border-cyan-500/30"
                          : "hover:bg-gradient-to-r hover:from-gray-800/50 hover:to-gray-700/50 hover:text-white hover:border hover:border-gray-600/50 hover:shadow-md hover:shadow-cyan-500/10"
                      }`}
                    >
                      <div className="relative z-10 flex items-center gap-3 w-full">
                        <div className={`p-1.5 rounded-md transition-all duration-200 ${
                          location.pathname === item.path
                            ? "bg-cyan-500/30 shadow-inner"
                            : "group-hover:bg-cyan-500/20 group-hover:shadow-inner"
                        }`}>
                          {React.cloneElement(item.icon, { 
                            size: 16, 
                            className: location.pathname === item.path ? "text-cyan-400" : "group-hover:text-cyan-400 transition-colors" 
                          })}
                        </div>
                        <span className="font-medium text-xs">{item.name}</span>
                      </div>
                    </NavLink>
                  )}
                </li>
              ))}
            </ul>
          </nav>

          {/* Footer with version info */}
          <div className="px-2 py-2 border-t border-gray-800 bg-gradient-to-r from-gray-900/50 to-gray-800/50 backdrop-blur-sm">
            <div className="text-center">
        
              <p className="text-xs text-gray-500">© {new Date().getFullYear()} CIH Bank</p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default AdminSidebar; 