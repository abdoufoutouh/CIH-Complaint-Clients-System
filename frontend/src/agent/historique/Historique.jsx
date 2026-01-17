import React, { useEffect, useState } from "react";
import { FiSearch, FiRefreshCw, FiTrendingUp, FiArrowUp, FiArrowDown } from "react-icons/fi";
import { FaChartLine, FaCheck, FaTimes } from "react-icons/fa";
import { motion } from "framer-motion";
import ComplaintsTable from "../complaints/ComplaintsTable.jsx";
import Sidebar from "../../components/layout/Sidebar.jsx";
import TopNavbar from "../../components/layout/TopNavbar.jsx";
import FicheReclamationModal from "../complaints/FicheReclamationModal.jsx";
import PremiumKpiCard from "../../components/PremiumKpiCard.jsx";
import axios from "axios";

// Elegant Loading Component
const LoadingSpinner = () => (
  <div className="flex items-center justify-center py-20">
    <div className="relative">
      <div className="w-8 h-8 border-2 border-gray-200 border-t-blue-500 rounded-full animate-spin" />
    </div>
    <span className="ml-3 text-gray-500 font-medium">Chargement...</span>
  </div>
);

// Minimalist Search Bar
const SearchBar = ({ value, onChange, onRefresh }) => {
  const [isFocused, setIsFocused] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await onRefresh();
    setIsRefreshing(false);
  };

  return (
    <div className="relative max-w-md">
      <div className={`relative transition-all duration-300 ${
        isFocused ? 'ring-2 ring-blue-100' : ''
      }`}>
        <div className="flex items-center bg-white rounded-2xl border border-gray-100 px-4 py-3 shadow-sm">
          <FiSearch className={`w-4 h-4 transition-colors duration-200 ${
            isFocused ? 'text-blue-500' : 'text-gray-400'
          }`} />
          
          <input
            type="text"
            placeholder="Rechercher dans l'historique..."
            className="flex-1 ml-3 bg-transparent text-gray-900 placeholder-gray-400 focus:outline-none text-sm"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
          />
          
          <button
            onClick={handleRefresh}
            disabled={isRefreshing}
            className={`ml-2 p-1.5 rounded-lg transition-all duration-200 ${
              isRefreshing 
                ? 'bg-gray-50 text-gray-300' 
                : 'bg-gray-50 hover:bg-blue-50 text-gray-500 hover:text-blue-600'
            }`}
          >
            <FiRefreshCw className={`w-4 h-4 transition-transform duration-500 ${
              isRefreshing ? 'animate-spin' : ''
            }`} />
          </button>
        </div>
      </div>
    </div>
  );
};

// Empty State Component
const EmptyState = () => (
  <div className="text-center py-20">
    <div className="w-20 h-20 mx-auto mb-6 bg-gray-50 rounded-full flex items-center justify-center">
      <span className="text-4xl text-gray-300">🕒</span>
    </div>
    <h3 className="text-xl font-semibold text-gray-900 mb-3">
      Aucun historique disponible
    </h3>
    <p className="text-gray-500 max-w-sm mx-auto leading-relaxed">
      Vous n'avez pas encore de réclamations résolues ou refusées. 
      Elles apparaîtront ici une fois traitées.
    </p>
  </div>
);

function Historique() {
  const [data, setData] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  
  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedComplaintData, setSelectedComplaintData] = useState(null);

  const isEmpty = !loading && filtered.length === 0;

  // Calculate statistics with trends (mock data for trends)
  const stats = {
    total: {
      value: data.length,
      trend: data.length > 0 ? 1 : 0,
      trendValue: data.length > 0 ? `${Math.min(100, Math.round(data.length * 1.2))}%` : '0%',
      subtitle: `vs. last period`
    },
    resolved: {
      value: data.filter(item => item.etat === 'RESOLUE').length,
      trend: 1,
      trendValue: '+12.5%',
      subtitle: 'Successfully closed'
    },
    refused: {
      value: data.filter(item => item.etat === 'REFUSER').length,
      trend: -1,
      trendValue: '-3.2%',
      subtitle: 'Requires attention'
    }
  };

  // Modal handlers
  const handleViewReclamation = (complaint) => {
    setSelectedComplaintData(complaint);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedComplaintData(null);
  };

  const fetchClientHistory = async () => {
    try {
      setLoading(true);
      setError("");
      
      const token = localStorage.getItem("jwt_token");
      if (!token) {
        throw new Error("No authentication token found");
      }

      // Get agent ID from localStorage
      const agentId = localStorage.getItem('user_id');
      if (!agentId) {
        throw new Error("Agent ID not found. Please log in again.");
      }

      const response = await axios.get(
        `http://localhost:8080/api/agents/${agentId}/historique`,
        { 
          headers: { 
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          } 
        }
      );

      // Ensure we have an array and filter out any null/undefined items
      const historyData = Array.isArray(response.data) 
        ? response.data.filter(item => item !== null && item !== undefined)
        : [];

      setData(historyData);
      setFiltered(historyData);
      
    } catch (err) {
      console.error("Error fetching client history:", err);
      setError(
        err.response?.data?.message || 
        err.message || 
        "Une erreur est survenue lors du chargement de l'historique."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClientHistory();
  }, []);

  // Set page title
  useEffect(() => {
    document.title = "Agent | Historique - CIH";
  }, []);

  useEffect(() => {
    if (!search.trim()) {
      setFiltered(data);
      return;
    }

    const query = search.toLowerCase().trim();
    const filteredData = data.filter(item => {
      if (!item) return false;
      
      // Search in multiple fields
      const searchableFields = [
        item.titre || '',
        item.description || '',
        item.etat || '',
        item.categorie || '',
        item.date || ''
      ];
      
      return searchableFields.some(field => 
        String(field).toLowerCase().includes(query)
      );
    });

    setFiltered(filteredData);
  }, [search, data]);

  const hardRefresh = async () => {
    setSearch("");
    await fetchClientHistory();
  };

  return (
    <div className="flex min-h-screen w-full bg-gray-50">
      <Sidebar />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <TopNavbar />
        
        {/* Clean Header */}
        <div className="bg-white border-b border-gray-100">
          <div className="px-4 py-4">
            <div className="max-w-7xl mx-auto">
              {/* Header */}
              <div className="mb-4">
                <h1 className="text-xl font-bold text-gray-900 mb-1">
                  Historique des Réclamations
                </h1>
                <p className="text-gray-500 text-xs">
                  Consultez l'historique complet de vos réclamations résolues et refusées
                </p>
              </div>

              {/* Search Bar */}
              <div className="mb-4">
                <SearchBar 
                  value={search}
                  onChange={setSearch}
                  onRefresh={hardRefresh}
                />
              </div>

              {/* Premium Statistics Grid */}
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ staggerChildren: 0.1 }}
                className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8"
              >
                <PremiumKpiCard
                  icon={FaChartLine}
                  title="Total Claims"
                  value={stats.total.value.toLocaleString()}
                  subtitle={stats.total.subtitle}
                  theme="primary"
                  trend={stats.total.trend}
                  trendValue={stats.total.trendValue}
                />
                <PremiumKpiCard
                  icon={FaCheck}
                  title="Resolved"
                  value={stats.resolved.value.toLocaleString()}
                  subtitle={stats.resolved.subtitle}
                  theme="success"
                  trend={stats.resolved.trend}
                  trendValue={stats.resolved.trendValue}
                />
                <PremiumKpiCard
                  icon={FaTimes}
                  title="Rejected"
                  value={stats.refused.value.toLocaleString()}
                  subtitle={stats.refused.subtitle}
                  theme="danger"
                  trend={stats.refused.trend}
                  trendValue={stats.refused.trendValue}
                />
              </motion.div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto">
          <div className="px-4 py-4">
            <div className="max-w-7xl mx-auto">
              {loading && <LoadingSpinner />}

              {error && (
                <div className="bg-red-50 border border-red-200 rounded-xl p-3 text-center">
                  <div className="text-red-600 font-medium mb-1">⚠️ Erreur</div>
                  <div className="text-red-500 text-xs">{error}</div>
                </div>
              )}

              {!loading && !error && (
                <>
                  {isEmpty ? (
                    <EmptyState />
                  ) : (
                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                      <div className="px-3 py-2 border-b border-gray-50 bg-gray-25">
                        <h2 className="text-sm font-semibold text-gray-900">
                          {filtered.length} réclamation{filtered.length > 1 ? 's' : ''} trouvée{filtered.length > 1 ? 's' : ''}
                        </h2>
                      </div>
                      <div className="p-3">
                        <ComplaintsTable data={filtered} onViewReclamation={handleViewReclamation} />
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </main>
        
        {/* Modal de détail de réclamation */}
        <FicheReclamationModal
          isOpen={isModalOpen}
          onClose={handleCloseModal}
          complaintData={selectedComplaintData}
          showResponseInsteadOfDescription={true}
        />
      </div>
    </div>
  );
}

export default Historique; 