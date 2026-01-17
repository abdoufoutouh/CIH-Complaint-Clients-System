import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FiArrowLeft } from 'react-icons/fi';
import MonthlyResolvedChart from '../complaints/MonthlyResolvedChart';
import Sidebar from '../../components/layout/Sidebar.jsx';
import TopNavbar from '../../components/layout/TopNavbar.jsx';

export default function StatisticsPage() {
  const getAgentId = () => {
    try {
      const token = localStorage.getItem('jwt_token');
      if (!token) return null;
      const payload = JSON.parse(atob(token.split('.')[1]));
      return payload.userId;
    } catch (error) {
      console.error('Error getting agent ID from token:', error);
      return null;
    }
  };

  const agentId = getAgentId();
  const navigate = useNavigate();

  // Set page title
  React.useEffect(() => {
    document.title = "Agent | Statistiques - CIH";
  }, []);

  return (
    <div className="flex min-h-screen w-full bg-gray-50">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <TopNavbar />
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-orange-50/20 p-6">
          <div className="max-w-6xl mx-auto">
            {/* Header */}
            <div className="flex items-center justify-between mb-8">
              <div>
                <h1 className="text-2xl md:text-3xl font-bold text-gray-800">Statistiques des Réclamations</h1>
                <p className="text-gray-600 mt-1">Évolution mensuelle des réclamations traitées</p>
              </div>
            </div>
            {/* Main Content */}
            <div className="grid grid-cols-1 gap-8">
              {agentId ? (
                <div className="bg-white/70 backdrop-blur-sm rounded-2xl shadow-xl border border-white/50 overflow-hidden transition-all duration-300 hover:shadow-2xl">
                  <div className="p-6">
                    <div className="flex items-center justify-between mb-6">
                      <div>
                        <h2 className="text-xl font-semibold text-gray-800">Évolution Mensuelle</h2>
                        <p className="text-gray-500 text-sm">Réclamations traitées par mois</p>
                      </div>
                      <div className="flex items-center space-x-2">
                        <div className="w-3 h-3 rounded-full bg-[#0066CC]"></div>
                        <span className="text-sm text-gray-600">Réclamations traitées</span>
                      </div>
                    </div>
                    <div className="h-[400px] -mx-2">
                      <MonthlyResolvedChart agentId={agentId} />
                    </div>
                  </div>
                  <div className="bg-gray-50/80 border-t border-gray-100 px-6 py-3">
                    <p className="text-xs text-gray-500 text-right">Mis à jour: {new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                  </div>
                </div>
              ) : (
                <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-lg">
                  <div className="flex">
                    <div className="flex-shrink-0">
                      <svg className="h-5 w-5 text-red-500" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                      </svg>
                    </div>
                    <div className="ml-3">
                      <p className="text-sm text-red-700">
                        Impossible de charger les statistiques. Veuillez vous reconnecter.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
