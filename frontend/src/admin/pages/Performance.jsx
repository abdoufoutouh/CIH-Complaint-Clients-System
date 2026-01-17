import React, { useState, useEffect } from "react";
import AdminSidebar from "../components/AdminSidebar";
import AdminTopNavbar from "../components/AdminTopNavbar";
import { 
  TrendingUp, 
  Users, 
  FileText, 
  Clock, 
  CheckCircle, 
  AlertCircle,
  Calendar,
  Filter,
  Search,
  BarChart3,
  Activity,
  Target
} from "lucide-react";
import axios from "axios";

const Performance = () => {
  const [agents, setAgents] = useState([]);
  const [selectedAgent, setSelectedAgent] = useState(null);
  const [agentPerformance, setAgentPerformance] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterAvailability, setFilterAvailability] = useState("all");
  const [filterPerformance, setFilterPerformance] = useState("all");
  const [showPerformanceModal, setShowPerformanceModal] = useState(false);

  useEffect(() => {
    fetchAgentsData();
  }, []);

  // Set page title
  useEffect(() => {
    document.title = "Admin | Performance - CIH";
  }, []);

  const fetchAgentsData = async () => {
    try {
      setLoading(true);
      const response = await axios.get("http://localhost:8080/api/admin/agents");
      setAgents(response.data);
    } catch (error) {
      console.error("Error fetching agents data:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchAgentPerformance = async (agentId) => {
    try {
      const response = await axios.get(`http://localhost:8080/api/admin/agents/${agentId}/performance`);
      setAgentPerformance(response.data);
      setShowPerformanceModal(true);
    } catch (error) {
      console.error("Error fetching agent performance:", error);
    }
  };

  const filteredAgents = agents.filter(agentStats => {
    const matchesSearch = 
      agentStats.agent.prenom?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      agentStats.agent.nom?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      agentStats.agent.email?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesAvailability = filterAvailability === "all" || 
      agentStats.agent.disponibilite === filterAvailability;
    
    let matchesPerformance = true;
    if (filterPerformance === "high") {
      matchesPerformance = agentStats.resolutionRate >= 80;
    } else if (filterPerformance === "medium") {
      matchesPerformance = agentStats.resolutionRate >= 60 && agentStats.resolutionRate < 80;
    } else if (filterPerformance === "low") {
      matchesPerformance = agentStats.resolutionRate < 60;
    }
    
    return matchesSearch && matchesAvailability && matchesPerformance;
  });

  const getPerformanceColor = (rate) => {
    if (rate >= 80) return "text-green-600";
    if (rate >= 60) return "text-yellow-600";
    return "text-red-600";
  };

  const getPerformanceBadge = (rate) => {
    if (rate >= 80) return "bg-green-100 text-green-800";
    if (rate >= 60) return "bg-yellow-100 text-yellow-800";
    return "bg-red-100 text-red-800";
  };

  const getPerformanceLabel = (rate) => {
    if (rate >= 80) return "Excellent";
    if (rate >= 60) return "Bon";
    return "À améliorer";
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-[#004990]"></div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-gray-50">
      <AdminSidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <AdminTopNavbar />
        
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-50 p-6">
          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-gray-900 mb-2">Performance des Agents</h1>
                <p className="text-gray-600">Analysez les performances individuelles et identifiez les opportunités d'amélioration</p>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-gray-500" />
                  <span className="text-sm text-gray-600">Période: Ce mois</span>
                </div>
              </div>
            </div>
          </div>

          {/* Performance Overview Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Agents Actifs</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {agents.filter(a => a.agent.disponibilite === "DISPONIBLE").length}
                  </p>
                </div>
                <div className="p-3 bg-green-100 rounded-full">
                  <Users className="w-6 h-6 text-green-600" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Performance Moyenne</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {agents.length > 0 ? 
                      Math.round(agents.reduce((sum, a) => sum + a.resolutionRate, 0) / agents.length) : 0}%
                  </p>
                </div>
                <div className="p-3 bg-blue-100 rounded-full">
                  <TrendingUp className="w-6 h-6 text-blue-600" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Agents Excellents</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {agents.filter(a => a.resolutionRate >= 80).length}
                  </p>
                </div>
                <div className="p-3 bg-purple-100 rounded-full">
                  <Target className="w-6 h-6 text-purple-600" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Réclamations</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {agents.reduce((sum, a) => sum + a.totalReclamations, 0)}
                  </p>
                </div>
                <div className="p-3 bg-orange-100 rounded-full">
                  <FileText className="w-6 h-6 text-orange-600" />
                </div>
              </div>
            </div>
          </div>

          {/* Filters and Search */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8">
            <div className="flex flex-col lg:flex-row gap-4">
              {/* Search */}
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input
                    type="text"
                    placeholder="Rechercher un agent..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#004990] focus:border-transparent"
                  />
                </div>
              </div>
              
              {/* Filters */}
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <Filter className="w-4 h-4 text-gray-500" />
                  <select
                    value={filterAvailability}
                    onChange={(e) => setFilterAvailability(e.target.value)}
                    className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-[#004990] focus:border-transparent"
                  >
                    <option value="all">Tous les statuts</option>
                    <option value="DISPONIBLE">Disponible</option>
                    <option value="INDISPONIBLE">Indisponible</option>
                  </select>
                </div>
                
                <select
                  value={filterPerformance}
                  onChange={(e) => setFilterPerformance(e.target.value)}
                  className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-[#004990] focus:border-transparent"
                >
                  <option value="all">Toutes performances</option>
                  <option value="high">Excellente (≥80%)</option>
                  <option value="medium">Bonne (60-79%)</option>
                  <option value="low">À améliorer (&lt;60%)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Agents Performance Table */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200">
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">Détail des Performances</h3>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Agent</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Statut</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Groupe</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total Réclamations</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Résolues</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Taux de Résolution</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Performance</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredAgents.map((agentStats) => (
                    <tr key={agentStats.agent.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          {agentStats.agent.profile_image_url ? (
                            <img
                              src={agentStats.agent.profile_image_url}
                              alt={`${agentStats.agent.prenom || ''} ${agentStats.agent.nom || ''}`.trim() || 'Agent'}
                              className="w-10 h-10 rounded-full object-cover"
                              onError={(e) => {
                                const prenom = agentStats.agent.prenom || '';
                                const nom = agentStats.agent.nom || '';
                                e.currentTarget.onerror = null;
                                e.currentTarget.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(prenom + ' ' + nom)}&background=004990&color=fff&size=64`;
                              }}
                            />
                          ) : (
                            <div className="w-10 h-10 bg-gradient-to-r from-[#004990] to-[#0066CC] rounded-full flex items-center justify-center text-white font-semibold">
                              {agentStats.agent.prenom?.[0]}{agentStats.agent.nom?.[0]}
                            </div>
                          )}
                          <div className="ml-3">
                            <div className="text-sm font-medium text-gray-900">
                              {agentStats.agent.prenom} {agentStats.agent.nom}
                            </div>
                            <div className="text-sm text-gray-500">{agentStats.agent.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          agentStats.agent.disponibilite === "DISPONIBLE" 
                            ? "bg-green-100 text-green-800" 
                            : "bg-red-100 text-red-800"
                        }`}>
                          {agentStats.agent.disponibilite === "DISPONIBLE" ? "Disponible" : "Indisponible"}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {agentStats.totalReclamations}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {agentStats.agent.groupe?.nom || '—'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {agentStats.resolvedReclamations}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="w-16 bg-gray-200 rounded-full h-2 mr-2">
                            <div 
                              className="bg-green-500 h-2 rounded-full" 
                              style={{ width: `${agentStats.resolutionRate}%` }}
                            ></div>
                          </div>
                          <span className={`text-sm font-medium ${getPerformanceColor(agentStats.resolutionRate)}`}>
                            {agentStats.resolutionRate.toFixed(1)}%
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getPerformanceBadge(agentStats.resolutionRate)}`}>
                          {getPerformanceLabel(agentStats.resolutionRate)}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <button
                          onClick={() => fetchAgentPerformance(agentStats.agent.id)}
                          className="text-[#004990] hover:text-[#0066CC] hover:bg-blue-50 px-3 py-1 rounded-lg transition-all duration-200"
                        >
                          <Activity className="w-4 h-4 inline mr-1" />
                          Détails
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </main>
      </div>

      {/* Performance Details Modal */}
      {showPerformanceModal && agentPerformance && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900">
                Performance de {agentPerformance.agent.prenom} {agentPerformance.agent.nom}
              </h2>
              <button
                onClick={() => setShowPerformanceModal(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div className="bg-gray-50 rounded-lg p-4">
                <h3 className="text-sm font-medium text-gray-600 mb-2">Total Réclamations</h3>
                <p className="text-2xl font-bold text-gray-900">{agentPerformance.totalReclamations}</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-4">
                <h3 className="text-sm font-medium text-gray-600 mb-2">Taux de Résolution</h3>
                <p className="text-2xl font-bold text-green-600">
                  {agentPerformance.totalReclamations > 0 ? 
                    Math.round((agentPerformance.reclamationsByStatus?.RESOLU || 0) / agentPerformance.totalReclamations * 100) : 0}%
                </p>
              </div>
              <div className="bg-gray-50 rounded-lg p-4">
                <h3 className="text-sm font-medium text-gray-600 mb-2">Statut</h3>
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                  agentPerformance.agent.disponibilite === "DISPONIBLE" 
                    ? "bg-green-100 text-green-800" 
                    : "bg-red-100 text-red-800"
                }`}>
                  {agentPerformance.agent.disponibilite === "DISPONIBLE" ? "Disponible" : "Indisponible"}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Status Distribution */}
              <div className="bg-gray-50 rounded-lg p-4">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Répartition par Statut</h3>
                <div className="space-y-3">
                  {agentPerformance.reclamationsByStatus && Object.entries(agentPerformance.reclamationsByStatus).map(([status, count]) => {
                    const percentage = agentPerformance.totalReclamations > 0 ? (count / agentPerformance.totalReclamations) * 100 : 0;
                    const getStatusColor = (status) => {
                      switch (status) {
                        case "EN_COURS": return "bg-blue-500";
                        case "RESOLU": return "bg-green-500";
                        case "EN_ATTENTE": return "bg-yellow-500";
                        case "REJETE": return "bg-red-500";
                        default: return "bg-gray-500";
                      }
                    };
                    
                    return (
                      <div key={status} className="flex items-center justify-between">
                        <span className="text-sm font-medium text-gray-700">{status}</span>
                        <div className="flex items-center gap-2">
                          <div className="w-24 bg-gray-200 rounded-full h-2">
                            <div 
                              className={`h-2 rounded-full ${getStatusColor(status)}`}
                              style={{ width: `${percentage}%` }}
                            ></div>
                          </div>
                          <span className="text-sm font-medium text-gray-900 w-12 text-right">{count}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Category Distribution */}
              <div className="bg-gray-50 rounded-lg p-4">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Répartition par Catégorie</h3>
                <div className="space-y-3">
                  {agentPerformance.reclamationsByCategory && Object.entries(agentPerformance.reclamationsByCategory).map(([category, count]) => {
                    const percentage = agentPerformance.totalReclamations > 0 ? (count / agentPerformance.totalReclamations) * 100 : 0;
                    
                    return (
                      <div key={category} className="flex items-center justify-between">
                        <span className="text-sm font-medium text-gray-700">{category}</span>
                        <div className="flex items-center gap-2">
                          <div className="w-24 bg-gray-200 rounded-full h-2">
                            <div 
                              className="bg-[#0066CC] h-2 rounded-full"
                              style={{ width: `${percentage}%` }}
                            ></div>
                          </div>
                          <span className="text-sm font-medium text-gray-900 w-12 text-right">{count}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Monthly Statistics */}
            {agentPerformance.monthlyStats && agentPerformance.monthlyStats.length > 0 && (
              <div className="mt-6 bg-gray-50 rounded-lg p-4">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Évolution Mensuelle</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {agentPerformance.monthlyStats.slice(-4).map((monthStat, index) => (
                    <div key={index} className="text-center">
                      <div className="text-sm font-medium text-gray-600 mb-1">{monthStat.month}</div>
                      <div className="text-lg font-bold text-gray-900">{monthStat.resolvedCount}</div>
                      <div className="text-xs text-gray-500">résolues</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Performance; 