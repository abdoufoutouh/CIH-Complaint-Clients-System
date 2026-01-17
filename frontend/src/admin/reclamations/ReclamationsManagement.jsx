import React, { useState, useEffect } from "react";
import AdminSidebar from "../components/AdminSidebar";
import AdminTopNavbar from "../components/AdminTopNavbar";
import { 
  FileText, 
  Search, 
  Filter, 
  Eye, 
  Edit, 
  Trash2, 
  User, 
  Calendar,
  AlertCircle,
  CheckCircle,
  Clock,
  TrendingUp,
  BarChart3,
  Download,
  RefreshCw
} from "lucide-react";
import api from "../../services/api.js";
import Avatar from "../../components/common/Avatar";

const ReclamationsManagement = () => {
  const [reclamations, setReclamations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterPriority, setFilterPriority] = useState("all");
  const [filterCategory, setFilterCategory] = useState("all");
  const [filterAgent, setFilterAgent] = useState("all");
  const [filterClient, setFilterClient] = useState("");
  const [filterAgentName, setFilterAgentName] = useState("");
  const [filterStartDate, setFilterStartDate] = useState("");
  const [filterEndDate, setFilterEndDate] = useState("");
  const [agents, setAgents] = useState([]);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedReclamation, setSelectedReclamation] = useState(null);
  const [showFilters, setShowFilters] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingReclamation, setEditingReclamation] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  // Set page title
  useEffect(() => {
    document.title = "Admin | Réclamations - CIH";
  }, []);

  const fetchData = async (silent = false) => {
    try {
      if (silent) setIsRefreshing(true); else setLoading(true);
      const [reclamationsRes, agentsRes] = await Promise.all([
        api.get("/api/admin/reclamations"),
        api.get("/api/admin/agents")
      ]);
      setReclamations(reclamationsRes.data);
      setAgents(agentsRes.data);
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      if (silent) setIsRefreshing(false); else setLoading(false);
    }
  };

  const openDetailsModal = (reclamation) => {
    setSelectedReclamation(reclamation);
    setShowDetailsModal(true);
  };

  const openEditModal = (reclamation) => {
    setEditingReclamation({ ...reclamation });
    setShowEditModal(true);
    setShowDetailsModal(false);
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/api/admin/reclamations/${editingReclamation.id}`, editingReclamation);
      setShowEditModal(false);
      setEditingReclamation(null);
      fetchData(); // Refresh the data
    } catch (error) {
      console.error("Error updating reclamation:", error);
      alert("Erreur lors de la mise à jour de la réclamation");
    }
  };

  const handleEditChange = (field, value) => {
    setEditingReclamation(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const filteredReclamations = reclamations.filter(reclamation => {
    const titreValue = (reclamation.titre || reclamation.tire || '').toLowerCase();
    const matchesSearch = 
      titreValue.includes(searchTerm.toLowerCase()) ||
      reclamation.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      `${reclamation.client?.prenom} ${reclamation.client?.nom}`.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = filterStatus === "all" || reclamation.etat === filterStatus;
    const matchesPriority = filterPriority === "all" || reclamation.priorite === filterPriority;
    const matchesCategory = filterCategory === "all" || reclamation.categorie === filterCategory;
    const matchesAgent = filterAgent === "all" || reclamation.agent?.id === parseInt(filterAgent);
    const matchesDate = (() => {
      if (!filterStartDate && !filterEndDate) return true;
      if (!reclamation.date) return false;
      const d = new Date(reclamation.date);
      if (isNaN(d)) return false;
      const dateOnly = new Date(d.getFullYear(), d.getMonth(), d.getDate());
      let ok = true;
      if (filterStartDate) {
        const start = new Date(filterStartDate);
        const startOnly = new Date(start.getFullYear(), start.getMonth(), start.getDate());
        ok = ok && (dateOnly >= startOnly);
      }
      if (filterEndDate) {
        const end = new Date(filterEndDate);
        const endOnly = new Date(end.getFullYear(), end.getMonth(), end.getDate());
        ok = ok && (dateOnly <= endOnly);
      }
      return ok;
    })();

    // Text filters for client and agent
    const clientFullName = `${reclamation.client?.prenom || ''} ${reclamation.client?.nom || ''}`.trim().toLowerCase();
    const clientEmail = (reclamation.client?.email || '').toLowerCase();
    const matchesClientText = filterClient.trim() === '' ||
      clientFullName.includes(filterClient.trim().toLowerCase()) ||
      clientEmail.includes(filterClient.trim().toLowerCase());

    const agentFullName = `${reclamation.agent?.prenom || ''} ${reclamation.agent?.nom || ''}`.trim().toLowerCase();
    const matchesAgentText = filterAgentName.trim() === '' ||
      agentFullName.includes(filterAgentName.trim().toLowerCase());
    
    return matchesSearch && matchesStatus && matchesPriority && matchesCategory && matchesAgent && matchesClientText && matchesAgentText && matchesDate;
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

  const getCategoryColor = (category) => {
    switch (category) {
      case "TECHNIQUE": return "bg-purple-100 text-purple-800";
      case "FINANCIER": return "bg-orange-100 text-orange-800";
      case "SERVICE": return "bg-indigo-100 text-indigo-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "EN_COURS": return <Clock className="w-4 h-4" />;
      case "RESOLUE": return <CheckCircle className="w-4 h-4" />;
      case "EN_ATTENTE": return <AlertCircle className="w-4 h-4" />;
      case "REFUSER": return <AlertCircle className="w-4 h-4" />;
      default: return <FileText className="w-4 h-4" />;
    }
  };

  const getPriorityIcon = (priority) => {
    switch (priority) {
      case "HAUTE": return <AlertCircle className="w-4 h-4" />;
      case "MOYENNE": return <Clock className="w-4 h-4" />;
      case "BASSE": return <CheckCircle className="w-4 h-4" />;
      default: return <FileText className="w-4 h-4" />;
    }
  };

  const exportToCSV = () => {
    const headers = ["ID", "Titre", "Description", "Client", "Agent", "Statut", "Priorité", "Catégorie", "Date"];
    const csvContent = [
      headers.join(","),
      ...filteredReclamations.map(r => [
        r.id,
        `"${r.titre || r.tire || ''}"`,
        `"${r.description || ''}"`,
        `"${r.client?.prenom || ''} ${r.client?.nom || ''}"`,
        `"${r.agent?.prenom || ''} ${r.agent?.nom || ''}"`,
        r.etat || '',
        r.priorite || '',
        r.categorie || '',
        r.date || ''
      ].join(","))
    ].join("\n");

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `reclamations_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getStats = () => {
    const total = reclamations.length;
    const byStatus = reclamations.reduce((acc, r) => {
      acc[r.etat || 'UNKNOWN'] = (acc[r.etat || 'UNKNOWN'] || 0) + 1;
      return acc;
    }, {});
    const byPriority = reclamations.reduce((acc, r) => {
      acc[r.priorite || 'UNKNOWN'] = (acc[r.priorite || 'UNKNOWN'] || 0) + 1;
      return acc;
    }, {});
    const byCategory = reclamations.reduce((acc, r) => {
      acc[r.categorie || 'UNKNOWN'] = (acc[r.categorie || 'UNKNOWN'] || 0) + 1;
      return acc;
    }, {});

    return { total, byStatus, byPriority, byCategory };
  };

  const stats = getStats();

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
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Gestion des Réclamations</h1>
            <p className="text-gray-600">Surveillez et gérez toutes les réclamations du système</p>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Réclamations</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
                </div>
                <div className="p-3 bg-blue-100 rounded-full">
                  <FileText className="w-6 h-6 text-blue-600" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">En Cours</p>
                  <p className="text-2xl font-bold text-blue-600">{stats.byStatus.EN_COURS || 0}</p>
                </div>
                <div className="p-3 bg-blue-100 rounded-full">
                  <Clock className="w-6 h-6 text-blue-600" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Résolues</p>
                  <p className="text-2xl font-bold text-green-600">{stats.byStatus.RESOLUE || 0}</p>
                </div>
                <div className="p-3 bg-green-100 rounded-full">
                  <CheckCircle className="w-6 h-6 text-green-600" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">En Attente</p>
                  <p className="text-2xl font-bold text-yellow-600">{stats.byStatus.EN_ATTENTE || 0}</p>
                </div>
                <div className="p-3 bg-yellow-100 rounded-full">
                  <AlertCircle className="w-6 h-6 text-yellow-600" />
                </div>
              </div>
            </div>
          </div>

          {/* Controls */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
              <div className="flex items-center gap-4">
                <button
                  onClick={() => setShowFilters(!showFilters)}
                  className="flex items-center gap-2 bg-gray-100 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-200 transition-all duration-200"
                >
                  <Filter className="w-4 h-4" />
                  {showFilters ? "Masquer" : "Afficher"} les filtres
                </button>
                
                <button
                  onClick={exportToCSV}
                  className="flex items-center gap-2 bg-green-100 text-green-700 px-4 py-2 rounded-lg hover:bg-green-200 transition-all duration-200"
                >
                  <Download className="w-4 h-4" />
                  Exporter CSV
                </button>
                
                <button
                  onClick={() => fetchData(true)}
                  className="flex items-center gap-2 bg-blue-100 text-blue-700 px-4 py-2 rounded-lg hover:bg-blue-200 transition-all duration-200"
                >
                  <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
                  Actualiser
                </button>
              </div>

              <div className="flex items-center gap-4">
                {/* Search */}
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input
                    type="text"
                    placeholder="Rechercher une réclamation..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#004990] focus:border-transparent w-full sm:w-64"
                  />
                </div>
              </div>
            </div>

            {/* Advanced Filters */}
            {showFilters && (
              <div className="mt-6 pt-6 border-t border-gray-200">
                <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Statut</label>
                    <select
                      value={filterStatus}
                      onChange={(e) => setFilterStatus(e.target.value)}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-[#004990] focus:border-transparent"
                    >
                      <option value="all">Tous les statuts</option>
                      <option value="EN_COURS">En cours</option>
                      <option value="RESOLUE">Résolue</option>
                      <option value="EN_ATTENTE">En attente</option>
                      <option value="REFUSER">Refusée</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Priorité</label>
                    <select
                      value={filterPriority}
                      onChange={(e) => setFilterPriority(e.target.value)}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-[#004990] focus:border-transparent"
                    >
                      <option value="all">Toutes priorités</option>
                      <option value="HAUTE">Haute</option>
                      <option value="MOYENNE">Moyenne</option>
                      <option value="BASSE">Basse</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Catégorie</label>
                    <select
                      value={filterCategory}
                      onChange={(e) => setFilterCategory(e.target.value)}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-[#004990] focus:border-transparent"
                    >
                      <option value="all">Toutes catégories</option>
                      <option value="TECHNIQUE">Technique</option>
                      <option value="FINANCIER">Financier</option>
                      <option value="SERVICE">Service</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Agent</label>
                    <select
                      value={filterAgent}
                      onChange={(e) => setFilterAgent(e.target.value)}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-[#004990] focus:border-transparent"
                    >
                      <option value="all">Tous les agents</option>
                      {agents.map(agentStats => (
                        <option key={agentStats.agent.id} value={agentStats.agent.id}>
                          {agentStats.agent.prenom} {agentStats.agent.nom}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Client (nom ou email)</label>
                    <input
                      type="text"
                      value={filterClient}
                      onChange={(e) => setFilterClient(e.target.value)}
                      placeholder="Rechercher client..."
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-[#004990] focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Agent (nom)</label>
                    <input
                      type="text"
                      value={filterAgentName}
                      onChange={(e) => setFilterAgentName(e.target.value)}
                      placeholder="Rechercher agent..."
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-[#004990] focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Date début</label>
                    <input
                      type="date"
                      value={filterStartDate}
                      onChange={(e) => setFilterStartDate(e.target.value)}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-[#004990] focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Date fin</label>
                    <input
                      type="date"
                      value={filterEndDate}
                      onChange={(e) => setFilterEndDate(e.target.value)}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-[#004990] focus:border-transparent"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Reclamations Table */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900">
                  Réclamations ({filteredReclamations.length})
                </h3>
                <div className="text-sm text-gray-500">
                  Affichage de {filteredReclamations.length} sur {reclamations.length} réclamations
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
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Catégorie</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredReclamations.map((reclamation) => (
                    <tr key={reclamation.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => openDetailsModal(reclamation)}
                            className="text-[#004990] hover:text-[#0066CC] p-1 hover:bg-blue-50 rounded"
                            title="Voir détails"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            className="text-[#004990] hover:text-[#0066CC] p-1 hover:bg-blue-50 rounded"
                            title="Modifier"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <div className="text-sm font-medium text-gray-900">{reclamation.titre}</div>
                          <div className="text-sm text-gray-500 truncate max-w-xs">{reclamation.description}</div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <Avatar user={reclamation.client} size="w-8 h-8" type="client" />
                          <div className="ml-3">
                            <div className="text-sm font-medium text-gray-900">
                              {reclamation.client?.prenom} {reclamation.client?.nom}
                            </div>
                            <div className="text-sm text-gray-500">{reclamation.client?.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {reclamation.agent ? (
                          <div className="flex items-center">
                            <Avatar user={reclamation.agent} size="w-8 h-8" type="agent" />
                            <div className="ml-3">
                              <div className="text-sm font-medium text-gray-900">
                                {reclamation.agent.prenom} {reclamation.agent.nom}
                              </div>
                              <div className="text-xs text-gray-500">
                                Groupe: {reclamation.agent.groupe?.nom || "—"}
                              </div>
                            </div>
                          </div>
                        ) : (
                          <span className="text-sm text-gray-500">Non assigné</span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          {getStatusIcon(reclamation.etat)}
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(reclamation.etat)}`}>
                            {reclamation.etat}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          {getPriorityIcon(reclamation.priorite)}
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(reclamation.priorite)}`}>
                            {reclamation.priorite}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getCategoryColor(reclamation.categorie)}`}>
                          {reclamation.categorie}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4" />
                          {new Date(reclamation.date).toLocaleDateString('fr-FR')}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-right">
                       
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </main>
      </div>

      {/* Reclamation Details Modal */}
      {showDetailsModal && selectedReclamation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Détails de la réclamation</h2>
              <button
                onClick={() => setShowDetailsModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <span className="sr-only">Fermer</span>
                ×
              </button>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Reclamation Info */}
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">Informations générales</h3>
                  <div className="space-y-3">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Titre</label>
                      <p className="text-sm text-gray-900 mt-1">{selectedReclamation.titre}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Description</label>
                      <p className="text-sm text-gray-900 mt-1">{selectedReclamation.description}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Date de création</label>
                      <p className="text-sm text-gray-900 mt-1">
                        {new Date(selectedReclamation.date).toLocaleDateString('fr-FR', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </p>
                    </div>
                  </div>
                </div>
                
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">Statut et priorité</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Statut</label>
                      <span className={`inline-block mt-1 px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(selectedReclamation.etat)}`}>
                        {selectedReclamation.etat}
                      </span>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Priorité</label>
                      <span className={`inline-block mt-1 px-3 py-1 rounded-full text-sm font-medium ${getPriorityColor(selectedReclamation.priorite)}`}>
                        {selectedReclamation.priorite}
                      </span>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Catégorie</label>
                      <span className={`inline-block mt-1 px-3 py-1 rounded-full text-sm font-medium ${getCategoryColor(selectedReclamation.categorie)}`}>
                        {selectedReclamation.categorie}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Client and Agent Info */}
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">Informations client</h3>
                  {selectedReclamation.client && (
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <div className="flex items-center gap-3 mb-3">
                        <Avatar user={selectedReclamation.client} size="w-12 h-12" type="client" />
                        <div>
                          <h4 className="font-medium text-gray-900">
                            {selectedReclamation.client.prenom} {selectedReclamation.client.nom}
                          </h4>
                          <p className="text-sm text-gray-600">Client</p>
                        </div>
                      </div>
                      <div className="space-y-2 text-sm">
                        <p><span className="font-medium">Email:</span> {selectedReclamation.client.email}</p>
                        <p><span className="font-medium">Téléphone:</span> {selectedReclamation.client.telephone || "Non renseigné"}</p>
                        <p><span className="font-medium">Adresse:</span> {selectedReclamation.client.adresse || "Non renseigné"}</p>
                      </div>
                    </div>
                  )}
                </div>
                
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">Agent assigné</h3>
                  {selectedReclamation.agent ? (
                    <div className="bg-blue-50 p-4 rounded-lg">
                      <div className="flex items-center gap-3 mb-3">
                        <Avatar user={selectedReclamation.agent} size="w-12 h-12" type="agent" />
                        <div>
                          <h4 className="font-medium text-gray-900">
                            {selectedReclamation.agent.prenom} {selectedReclamation.agent.nom}
                          </h4>
                          <p className="text-sm text-gray-600">Agent</p>
                        </div>
                      </div>
                      <div className="space-y-2 text-sm">
                        <p><span className="font-medium">Email:</span> {selectedReclamation.agent.email}</p>
                        <p><span className="font-medium">Téléphone:</span> {selectedReclamation.agent.telephone || "Non renseigné"}</p>
                        <p><span className="font-medium">Disponibilité:</span> {selectedReclamation.agent.disponibilite}</p>
                        <p><span className="font-medium">Groupe:</span> {selectedReclamation.agent.groupe?.nom || "—"}</p>
                      </div>
                    </div>
                  ) : (
                    <div className="bg-yellow-50 p-4 rounded-lg">
                      <p className="text-sm text-yellow-800">Aucun agent assigné à cette réclamation</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
            
            <div className="mt-8 pt-6 border-t border-gray-200">
              <div className="flex gap-4">
                <button
                  onClick={() => setShowDetailsModal(false)}
                  className="flex-1 bg-gray-200 text-gray-700 py-2 px-4 rounded-lg font-semibold hover:bg-gray-300 transition-all duration-200"
                >
                  Fermer
                </button>
                <button 
                  onClick={() => openEditModal(selectedReclamation)}
                  className="flex-1 bg-gradient-to-r from-[#004990] to-[#0066CC] text-white py-2 px-4 rounded-lg font-semibold hover:from-[#0066CC] hover:to-[#004990] transition-all duration-200"
                >
                  Modifier la réclamation
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Reclamation Modal */}
      {showEditModal && editingReclamation && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-2xl font-bold text-gray-900">Modifier la réclamation</h2>
              <p className="text-gray-600 mt-2">
                Vous pouvez uniquement modifier la priorité et l'agent assigné
              </p>
            </div>

            <form onSubmit={handleEditSubmit} className="p-6 space-y-6">
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Priorité
                    </label>
                    <select
                      value={editingReclamation.priorite || ""}
                      onChange={(e) => handleEditChange('priorite', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#004990] focus:border-transparent"
                      required
                    >
                      <option value="BASSE">Basse</option>
                      <option value="MOYENNE">Moyenne</option>
                      <option value="HAUTE">Haute</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Agent assigné
                    </label>
                    <select
                      value={editingReclamation.agent?.id || ""}
                      onChange={(e) => {
                        const value = e.target.value;
                        if (!value) {
                          handleEditChange('agent', null);
                        } else {
                          const selected = agents.find(as => as.agent.id === parseInt(value));
                          handleEditChange('agent', selected?.agent || null);
                        }
                      }}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#004990] focus:border-transparent"
                    >
                      <option value="">Aucun agent</option>
                      {agents.map(agentStats => (
                        <option key={agentStats.agent.id} value={agentStats.agent.id}>
                          {agentStats.agent.prenom} {agentStats.agent.nom}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div className="flex gap-4 pt-6 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => {
                    setShowEditModal(false);
                    setEditingReclamation(null);
                  }}
                  className="flex-1 bg-gray-200 text-gray-700 py-2 px-4 rounded-lg font-semibold hover:bg-gray-300 transition-all duration-200"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-gradient-to-r from-[#004990] to-[#0066CC] text-white py-2 px-4 rounded-lg font-semibold hover:from-[#0066CC] hover:to-[#004990] transition-all duration-200"
                >
                  Enregistrer les modifications
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ReclamationsManagement; 