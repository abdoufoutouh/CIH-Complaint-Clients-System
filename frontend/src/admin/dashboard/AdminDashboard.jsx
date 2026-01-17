import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import AdminSidebar from "../components/AdminSidebar";
import AdminTopNavbar from "../components/AdminTopNavbar";
import { 
  Users, 
  FileText, 
  TrendingUp, 
  AlertCircle, 
  CheckCircle, 
  Clock, 
  BarChart3,
  Plus,
  Eye,
  Edit,
  Trash2,
  Filter,
  Search,
  User
} from "lucide-react";
import axios from "axios";
import api from "../../services/api.js";
import Avatar from "../../components/common/Avatar";

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [agents, setAgents] = useState([]);
  const [reclamations, setReclamations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showCreateAgentModal, setShowCreateAgentModal] = useState(false);
  const [showAgentDetailsModal, setShowAgentDetailsModal] = useState(false);
  const [selectedAgent, setSelectedAgent] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterPriority, setFilterPriority] = useState("all");
  const [filterCategory, setFilterCategory] = useState("all");
  const [showReclamationDetailsModal, setShowReclamationDetailsModal] = useState(false);
  const [selectedReclamation, setSelectedReclamation] = useState(null);
  const [showClientDetailsModal, setShowClientDetailsModal] = useState(false);
  const [selectedClient, setSelectedClient] = useState(null);

  // Form state for creating agent
  const [newAgent, setNewAgent] = useState({
    nom: "",
    prenom: "",
    email: "",
    telephone: "",
    adresse: "",
    password: ""
  });

  // Helper function to get profile image URL
  const getProfileImageUrl = (imageUrl) => {
    if (!imageUrl) return null;
    
    // If it's already a full URL, return as is
    if (imageUrl.startsWith('http://') || imageUrl.startsWith('https://')) {
      return imageUrl;
    }
    
    // If it's a relative path starting with /uploads, prepend the backend URL
    if (imageUrl.startsWith('/uploads/')) {
      return `http://localhost:8080${imageUrl}`;
    }
    
    // If it's just a filename, construct the full path
    return `http://localhost:8080/uploads/profile-images/${imageUrl}`;
  };

  // Helper function to render profile image or fallback
  const renderProfileImage = (user, size = "w-8 h-8", userType = "client") => {
    const imageUrl = getProfileImageUrl(user.profile_image_url);
    
    if (imageUrl) {
      return (
        <img
          src={imageUrl}
          alt={`${user.prenom || ''} ${user.nom || ''}`.trim() || 'User'}
          className={`${size} rounded-full object-cover`}
          onError={(e) => {
            e.currentTarget.style.display = 'none';
            e.currentTarget.nextSibling.style.display = 'flex';
          }}
        />
      );
    }
    
    // Fallback with initials
    const bgColor = userType === 'agent' ? 'from-[#004990] to-[#0066CC]' : 'bg-gray-300';
    const textColor = userType === 'agent' ? 'text-white' : 'text-white';
    
    return (
      <div className={`${size} ${bgColor} rounded-full flex items-center justify-center ${textColor} text-xs font-semibold`}>
        {user.prenom?.[0]}{user.nom?.[0]}
      </div>
    );
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  // Set page title
  useEffect(() => {
    document.title = "Admin | Dashboard - CIH";
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [statsRes, agentsRes, reclamationsRes] = await Promise.all([
        api.get("/api/admin/dashboard/stats"),
        api.get("/api/admin/agents"),
        api.get("/api/admin/reclamations")
      ]);

      setStats(statsRes.data);
      setAgents(agentsRes.data);
      const normalizedRecs = (Array.isArray(reclamationsRes.data) ? reclamationsRes.data : []).map(r => ({
        ...r,
        titre: r.titre || r.tire || r.title || ''
      }));
      setReclamations(normalizedRecs);
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
      setError("Erreur lors du chargement des données du tableau de bord");
    } finally {
      setLoading(false);
    }
  };

  const handleCreateAgent = async (e) => {
    e.preventDefault();
    try {
      await api.post("/api/admin/agents", newAgent);
      setShowCreateAgentModal(false);
      setNewAgent({ nom: "", prenom: "", email: "", telephone: "", adresse: "", password: "" });
      fetchDashboardData();
    } catch (error) {
      console.error("Error creating agent:", error);
      alert("Erreur lors de la création de l'agent");
    }
  };

  const handleDeleteAgent = async (agentId) => {
    if (window.confirm("Êtes-vous sûr de vouloir supprimer cet agent ?")) {
      try {
        await api.delete(`/api/admin/agents/${agentId}`);
        fetchDashboardData();
      } catch (error) {
        console.error("Error deleting agent:", error);
        if (error.response?.status === 400) {
          alert("Impossible de supprimer cet agent car il a des réclamations actives");
        } else {
          alert("Erreur lors de la suppression de l'agent");
        }
      }
    }
  };

  const handleReclamationClick = (reclamation) => {
    setSelectedReclamation({ ...reclamation, titre: reclamation.titre || reclamation.tire || '' });
    setShowReclamationDetailsModal(true);
  };

  const handleClientClick = (client) => {
    setSelectedClient(client);
    setShowClientDetailsModal(true);
  };

  const handleAgentClick = (agent) => {
    setSelectedAgent(agent);
    setShowAgentDetailsModal(true);
  };

  const filteredReclamations = reclamations.filter(reclamation => {
    const matchesSearch = reclamation.titre?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         reclamation.description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === "all" || reclamation.etat === filterStatus;
    const matchesPriority = filterPriority === "all" || reclamation.priorite === filterPriority;
    const matchesCategory = filterCategory === "all" || reclamation.categorie === filterCategory;
    
    return matchesSearch && matchesStatus && matchesPriority && matchesCategory;
  });

  const getStatusColor = (status) => {
    switch (status) {
      case "EN_COURS": return "bg-blue-100 text-blue-800";
      case "RESOLUE": return "bg-green-100 text-green-800";
      case "EN_ATTENTE": return "bg-yellow-100 text-yellow-800";
      case "REFUSER": return "bg-red-100 text-red-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case "HAUTE": return "bg-red-100 text-red-800";
      case "MOYENNE": return "bg-yellow-100 text-yellow-800";
      case "BASSE": return "bg-green-100 text-green-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-[#004990] mx-auto"></div>
          <p className="mt-4 text-gray-600">Chargement du tableau de bord...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-center">
          <div className="bg-red-50 border border-red-200 rounded-lg p-6 max-w-md">
            <div className="text-red-600 font-medium mb-2">Erreur</div>
            <p className="text-red-500 text-sm mb-4">{error}</p>
            <button
              onClick={fetchDashboardData}
              className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors"
            >
              Réessayer
            </button>
          </div>
        </div>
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
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Tableau de bord Admin</h1>
            <p className="text-gray-600">Gérez vos agents, surveillez les performances et analysez les statistiques</p>
          </div>

          {/* Statistics Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Agents</p>
                  <p className="text-2xl font-bold text-gray-900">{stats?.totalAgents || 0}</p>
                </div>
                <div className="p-3 bg-blue-100 rounded-full">
                  <Users className="w-6 h-6 text-blue-600" />
                </div>
              </div>
              <div className="mt-4">
                <span className="text-sm text-green-600 font-medium">
                  {stats?.activeAgents || 0} actifs
                </span>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Clients</p>
                  <p className="text-2xl font-bold text-gray-900">{stats?.totalClients || 0}</p>
                </div>
                <div className="p-3 bg-green-100 rounded-full">
                  <Users className="w-6 h-6 text-green-600" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Réclamations</p>
                  <p className="text-2xl font-bold text-gray-900">{stats?.totalReclamations || 0}</p>
                </div>
                <div className="p-3 bg-orange-100 rounded-full">
                  <FileText className="w-6 h-6 text-orange-600" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Taux de Résolution</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {stats?.reclamationsByStatus?.RESOLUE && stats?.totalReclamations ? 
                      Math.round((stats.reclamationsByStatus.RESOLUE / stats.totalReclamations) * 100) : 0}%
                  </p>
                </div>
                <div className="p-3 bg-purple-100 rounded-full">
                  <TrendingUp className="w-6 h-6 text-purple-600" />
                </div>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            {/* Agent Management */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Gestion des Agents</h3>
                <button
                  onClick={() => navigate('/admin/agents', { state: { openCreate: true } })}
                  className="flex items-center gap-2 bg-gradient-to-r from-[#004990] to-[#0066CC] text-white px-4 py-2 rounded-lg hover:from-[#0066CC] hover:to-[#004990] transition-all duration-200"
                >
                  <Plus className="w-4 h-4" />
                  Nouvel Agent
                </button>
              </div>
              
              <div className="space-y-3">
                {agents && agents.length > 0 ? (
                  agents.slice(0, 5).map((agentStats) => (
                    <div 
                      key={agentStats.agent.id} 
                      className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 cursor-pointer transition-colors"
                      onClick={() => handleAgentClick(agentStats.agent)}
                    >
                                             <div className="flex items-center gap-3">
                        <Avatar user={agentStats.agent} size="w-10 h-10" type="agent" />
                        <div>
                          <p className="font-medium text-gray-900">
                            {agentStats.agent.prenom} {agentStats.agent.nom}
                          </p>
                          <p className="text-sm text-gray-600">{agentStats.agent.email}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium text-gray-900">{agentStats.totalReclamations} réclamations</p>
                        <p className="text-xs text-gray-600">{agentStats.resolutionRate.toFixed(1)}% résolues</p>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-4 text-gray-500">
                    Aucun agent trouvé
                  </div>
                )}
              </div>
              
              <div className="mt-4 text-center">
                <button 
                  onClick={() => window.location.href = '/admin/agents'}
                  className="text-[#004990] hover:text-[#0066CC] text-sm font-medium hover:underline transition-all"
                >
                  Voir tous les agents →
                </button>
              </div>
            </div>

            {/* Recent Reclamations */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Réclamations Récentes</h3>
                <button 
                  onClick={() => window.location.href = '/admin/reclamations'}
                  className="text-[#004990] hover:text-[#0066CC] text-sm font-medium hover:underline transition-all"
                >
                  Voir toutes →
                </button>
              </div>
              
              <div className="space-y-3">
                {reclamations && reclamations.length > 0 ? (
                  reclamations.slice(0, 5).map((reclamation) => (
                    <div 
                      key={reclamation.id} 
                      className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 cursor-pointer transition-colors"
                      onClick={() => handleReclamationClick(reclamation)}
                    >
                      <div className="flex-1">
                        <p className="font-medium text-gray-900 truncate">{reclamation.titre}</p>
                                                 <div className="flex items-center gap-2 mt-1">
                          <Avatar user={reclamation.client} size="w-5 h-5" type="client" />
                          <p className="text-sm text-gray-600">{reclamation.client?.prenom} {reclamation.client?.nom}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(reclamation.etat)}`}>
                          {reclamation.etat}
                        </span>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(reclamation.priorite)}`}>
                          {reclamation.priorite}
                        </span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-4 text-gray-500">
                    Aucune réclamation trouvée
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Charts Section */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            {/* Status Distribution */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Répartition par Statut</h3>
              <div className="space-y-3">
                {stats?.reclamationsByStatus && Object.entries(stats.reclamationsByStatus).map(([status, count]) => (
                  <div key={status} className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-700">
                      {status === 'EN_ATTENTE' ? 'En attente' :
                       status === 'EN_COURS' ? 'En cours' :
                       status === 'RESOLUE' ? 'Résolue' :
                       status === 'REFUSER' ? 'Refusée' : status}
                    </span>
                    <div className="flex items-center gap-2">
                      <div className="w-32 bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-[#004990] h-2 rounded-full" 
                          style={{ width: `${stats.totalReclamations > 0 ? (count / stats.totalReclamations) * 100 : 0}%` }}
                        ></div>
                      </div>
                      <span className="text-sm font-medium text-gray-900 w-12 text-right">{count}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Category Distribution */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Répartition par Catégorie</h3>
              <div className="space-y-3">
                {stats?.reclamationsByCategory && Object.entries(stats.reclamationsByCategory).map(([category, count]) => (
                  <div key={category} className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-700">{category}</span>
                    <div className="flex items-center gap-2">
                      <div className="w-32 bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-[#0066CC] h-2 rounded-full" 
                          style={{ width: `${stats.totalReclamations > 0 ? (count / stats.totalReclamations) * 100 : 0}%` }}
                        ></div>
                      </div>
                      <span className="text-sm font-medium text-gray-900 w-12 text-right">{count}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* All Reclamations Table */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900">Toutes les Réclamations</h3>
                <div className="flex items-center gap-4">
                  {/* Search */}
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <input
                      type="text"
                      placeholder="Rechercher..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#004990] focus:border-transparent"
                    />
                  </div>
                  
                  {/* Filters */}
                  <div className="flex items-center gap-2">
                    <Filter className="w-4 h-4 text-gray-500" />
                    <select
                      value={filterStatus}
                      onChange={(e) => setFilterStatus(e.target.value)}
                      className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-[#004990] focus:border-transparent"
                    >
                      <option value="all">Tous les statuts</option>
                      <option value="EN_COURS">En cours</option>
                      <option value="RESOLUE">Résolue</option>
                      <option value="EN_ATTENTE">En attente</option>
                      <option value="REFUSER">Refusée</option>
                    </select>
                    
                    <select
                      value={filterPriority}
                      onChange={(e) => setFilterPriority(e.target.value)}
                      className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-[#004990] focus:border-transparent"
                    >
                      <option value="all">Toutes priorités</option>
                      <option value="HAUTE">Haute</option>
                      <option value="MOYENNE">Moyenne</option>
                      <option value="BASSE">Basse</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Réclamation</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Client</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Agent</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Statut</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Priorité</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredReclamations.map((reclamation) => (
                    <tr key={reclamation.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex items-center gap-2">
                          <button 
                            onClick={() => handleReclamationClick(reclamation)}
                            className="text-[#004990] hover:text-[#0066CC] hover:scale-110 transition-transform" 
                            title="Voir détails"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button 
                            onClick={() => window.location.href = `/admin/reclamations?edit=${reclamation.id}`}
                            className="text-[#004990] hover:text-[#0066CC] hover:scale-110 transition-transform" 
                            title="Modifier"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div 
                          className="hover:bg-gray-50 p-2 rounded-lg cursor-pointer transition-colors"
                          onClick={() => handleReclamationClick(reclamation)}
                        >
                          <div className="text-sm font-medium text-gray-900">{reclamation.titre}</div>
                          <div className="text-sm text-gray-500 truncate max-w-xs">{reclamation.description}</div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                                                 <div 
                           className="flex items-center hover:bg-gray-50 p-2 rounded-lg cursor-pointer transition-colors"
                           onClick={() => handleClientClick(reclamation.client)}
                         >
                           {reclamation.client ? (
                             <Avatar user={reclamation.client} size="w-8 h-8" type="client" />
                           ) : (
                             <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
                               <User className="w-4 h-4 text-gray-600" />
                             </div>
                           )}
                          <div className="ml-3">
                            <div className="text-sm text-gray-900">
                              {reclamation.client?.prenom} {reclamation.client?.nom}
                            </div>
                            <div className="text-sm text-gray-500">{reclamation.client?.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {reclamation.agent ? (
                                                     <div 
                             className="flex items-center hover:bg-gray-50 p-2 rounded-lg cursor-pointer transition-colors"
                             onClick={() => handleAgentClick(reclamation.agent)}
                           >
                             <Avatar user={reclamation.agent} size="w-8 h-8" type="agent" />
                            <div className="ml-3 text-sm text-gray-900">
                              {reclamation.agent.prenom} {reclamation.agent.nom}
                            </div>
                          </div>
                        ) : (
                          <span className="text-sm text-gray-500">Non assigné</span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(reclamation.etat)}`}>
                          {reclamation.etat}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(reclamation.priorite)}`}>
                          {reclamation.priorite}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {new Date(reclamation.date).toLocaleDateString('fr-FR')}
                      </td>

                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </main>
      </div>

      {/* Create Agent Modal */}
      {showCreateAgentModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full mx-4">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Créer un nouvel agent</h2>
            <form onSubmit={handleCreateAgent} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Prénom</label>
                  <input
                    type="text"
                    required
                    value={newAgent.prenom}
                    onChange={(e) => setNewAgent({...newAgent, prenom: e.target.value})}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-[#004990] focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Nom</label>
                  <input
                    type="text"
                    required
                    value={newAgent.nom}
                    onChange={(e) => setNewAgent({...newAgent, nom: e.target.value})}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-[#004990] focus:border-transparent"
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input
                  type="email"
                  required
                  value={newAgent.email}
                  onChange={(e) => setNewAgent({...newAgent, email: e.target.value})}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-[#004990] focus:border-transparent"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Téléphone</label>
                <input
                  type="tel"
                  value={newAgent.telephone}
                  onChange={(e) => setNewAgent({...newAgent, telephone: e.target.value})}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-[#004990] focus:border-transparent"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Adresse</label>
                <input
                  type="text"
                  value={newAgent.adresse}
                  onChange={(e) => setNewAgent({...newAgent, adresse: e.target.value})}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-[#004990] focus:border-transparent"
                />
              </div>
              
              <div>
                <label className="block text sm font-medium text-gray-700 mb-1">Mot de passe</label>
                <input
                  type="password"
                  required
                  value={newAgent.password}
                  onChange={(e) => setNewAgent({...newAgent, password: e.target.value})}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-[#004990] focus:border-transparent"
                />
              </div>
              
              <div className="flex gap-4 mt-6">
                <button
                  type="submit"
                  className="flex-1 bg-gradient-to-r from-[#004990] to-[#0066CC] text-white py-2 px-4 rounded-lg font-semibold hover:from-[#0066CC] hover:to-[#004990] transition-all duration-200"
                >
                  Créer l'agent
                </button>
                <button
                  type="button"
                  onClick={() => setShowCreateAgentModal(false)}
                  className="flex-1 bg-gray-200 text-gray-700 py-2 px-4 rounded-lg font-semibold hover:bg-gray-300 transition-all duration-200"
                >
                  Annuler
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Reclamation Details Modal */}
      {showReclamationDetailsModal && selectedReclamation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Détails de la Réclamation</h2>
              <button
                onClick={() => setShowReclamationDetailsModal(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Reclamation Info */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-900 border-b pb-2">Informations Générales</h3>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Titre</label>
                  <p className="text-gray-900 font-medium">{selectedReclamation.titre}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                  <p className="text-gray-900">{selectedReclamation.description}</p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Statut</label>
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(selectedReclamation.etat)}`}>
                      {selectedReclamation.etat}
                    </span>
                  </div>
                  <div>
                    <label className="block text sm font-medium text-gray-700 mb-1">Priorité</label>
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${getPriorityColor(selectedReclamation.priorite)}`}>
                      {selectedReclamation.priorite}
                    </span>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Catégorie</label>
                    <p className="text-gray-900">{selectedReclamation.categorie}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Date de création</label>
                    <p className="text-gray-900">{new Date(selectedReclamation.date).toLocaleDateString('fr-FR')}</p>
                  </div>
                </div>
              </div>

              {/* Client & Agent Info */}
              <div className="space-y-6">
                {/* Client Info */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 border-b pb-2 mb-4">Client</h3>
                                     <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
                    <Avatar user={selectedReclamation.client} size="w-16 h-16" type="client" />
                    <div>
                      <p className="font-semibold text-gray-900">
                        {selectedReclamation.client?.prenom} {selectedReclamation.client?.nom}
                      </p>
                      <p className="text-gray-600">{selectedReclamation.client?.email}</p>
                      <p className="text-gray-600">{selectedReclamation.client?.telephone}</p>
                    </div>
                  </div>
                </div>

                {/* Agent Info */}
                {selectedReclamation.agent && (
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 border-b pb-2 mb-4">Agent Assigné</h3>
                                         <div className="flex items-center gap-4 p-4 bg-blue-50 rounded-lg">
                      <Avatar user={selectedReclamation.agent} size="w-16 h-16" type="agent" />
                      <div>
                        <p className="font-semibold text-gray-900">
                          {selectedReclamation.agent.prenom} {selectedReclamation.agent.nom}
                        </p>
                        <p className="text-gray-600">{selectedReclamation.agent.email}</p>
                        <p className="text-gray-600">{selectedReclamation.agent.telephone}</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Client Details Modal */}
      {showClientDetailsModal && selectedClient && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-2xl w-full mx-4">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Détails du Client</h2>
              <button
                onClick={() => setShowClientDetailsModal(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
                         <div className="flex items-center gap-6 mb-6">
              <Avatar user={selectedClient} size="w-24 h-24" type="client" />
              <div>
                <h3 className="text-xl font-semibold text-gray-900">
                  {selectedClient.prenom} {selectedClient.nom}
                </h3>
                <p className="text-gray-600">{selectedClient.email}</p>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Téléphone</label>
                <p className="text-gray-900">{selectedClient.telephone || 'Non renseigné'}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Adresse</label>
                <p className="text-gray-900">{selectedClient.adresse || 'Non renseignée'}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Agent Details Modal */}
      {showAgentDetailsModal && selectedAgent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-2xl w-full mx-4">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Détails de l'Agent</h2>
              <button
                onClick={() => setShowAgentDetailsModal(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
                         <div className="flex items-center gap-6 mb-6">
              <Avatar user={selectedAgent} size="w-24 h-24" type="agent" />
              <div>
                <h3 className="text-xl font-semibold text-gray-900">
                  {selectedAgent.prenom} {selectedAgent.nom}
                </h3>
                <p className="text-gray-600">{selectedAgent.email}</p>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Téléphone</label>
                <p className="text-gray-900">{selectedAgent.telephone || 'Non renseigné'}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Adresse</label>
                <p className="text-gray-900">{selectedAgent.adresse || 'Non renseignée'}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Disponibilité</label>
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                  selectedAgent.disponibilite === 'DISPONIBLE' ? 'bg-green-100 text-green-800' :
                  selectedAgent.disponibilite === 'INDISPONIBLE' ? 'bg-red-100 text-red-800' :
                  'bg-yellow-100 text-yellow-800'
                }`}>
                  {selectedAgent.disponibilite === 'DISPONIBLE' ? 'Disponible' :
                   selectedAgent.disponibilite === 'INDISPONIBLE' ? 'Indisponible' :
                   'En pause'}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard; 