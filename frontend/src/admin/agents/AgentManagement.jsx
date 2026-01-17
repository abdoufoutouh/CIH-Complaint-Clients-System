import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import AdminSidebar from "../components/AdminSidebar";
import AdminTopNavbar from "../components/AdminTopNavbar";
import { 
  Users, 
  Plus, 
  Search, 
  Filter, 
  Edit, 
  Trash2, 
  Eye, 
  MoreVertical,
  Mail,
  Phone,
  MapPin,
  Calendar,
  TrendingUp,
  CheckCircle,
  Clock,
  AlertCircle
} from "lucide-react";
import axios from "axios";
import Avatar from "../../components/common/Avatar";
import { uploadAgentAvatar, getProfilePhotoUrl } from "../../services/profileService";

const AgentManagement = () => {
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterAvailability, setFilterAvailability] = useState("all");
  const [filterPerformance, setFilterPerformance] = useState("all");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedAgent, setSelectedAgent] = useState(null);
  const [agentPerformance, setAgentPerformance] = useState(null);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  // Form states
  const [newAgent, setNewAgent] = useState({
    nom: "",
    prenom: "",
    email: "",
    telephone: "",
    adresse: "",
    PhotodeProfil: "",
    profile_image_download_url: null
  });

  // In the editAgent state, add PhotodeProfil for the edit modal
  const [editAgent, setEditAgent] = useState({
    nom: "",
    prenom: "",
    email: "",
    telephone: "",
    adresse: "",
    disponibilite: "DISPONIBLE",
    PhotodeProfil: "",
    profile_image_download_url: null
  });

  const [createAvatarUploading, setCreateAvatarUploading] = useState(false);
  const [editAvatarUploading, setEditAvatarUploading] = useState(false);
  const fileInputCreateRef = React.useRef(null);
  const fileInputEditRef = React.useRef(null);
  const [editAvatarDisplayUrl, setEditAvatarDisplayUrl] = useState(null);

  useEffect(() => {
    fetchAgents();
  }, []);

  // Open create modal automatically if navigated with state { openCreate: true }
  useEffect(() => {
    if (location.state?.openCreate) {
      setShowCreateModal(true);
      // Replace state to avoid reopening on back/refresh
      navigate(location.pathname, { replace: true });
    }
  }, [location, navigate]);

  // Set page title
  useEffect(() => {
    document.title = "Admin | Gestion des Agents - CIH";
  }, []);

  const fetchAgents = async () => {
    try {
      setLoading(true);
      const response = await axios.get("http://localhost:8080/api/admin/agents");
      setAgents(response.data);
    } catch (error) {
      console.error("Error fetching agents:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchAgentPerformance = async (agentId) => {
    try {
      const response = await axios.get(`http://localhost:8080/api/admin/agents/${agentId}/performance`);
      setAgentPerformance(response.data);
    } catch (error) {
      console.error("Error fetching agent performance:", error);
    }
  };

  const handleCreateAgent = async (e) => {
    e.preventDefault();
    try {
      const agentToSend = { ...newAgent };
      if (newAgent.PhotodeProfil) {
        agentToSend.profile_image_url = newAgent.PhotodeProfil;
      }
      delete agentToSend.PhotodeProfil;
      await axios.post("http://localhost:8080/api/admin/agents", agentToSend);
      setShowCreateModal(false);
      setNewAgent({ nom: "", prenom: "", email: "", telephone: "", adresse: "", PhotodeProfil: "" });
      fetchAgents();
    } catch (error) {
      console.error("Error creating agent:", error);
      const msg = error?.response?.data?.message || "Erreur lors de la création de l'agent";
      alert(msg);
    }
  };

  // In handleEditAgent, map PhotodeProfil to profile_image_url before sending
  const handleEditAgent = async (e) => {
    e.preventDefault();
    try {
      const agentToSend = { ...editAgent };
      if (editAgent.PhotodeProfil) {
        agentToSend.profile_image_url = editAgent.PhotodeProfil;
      }
      delete agentToSend.PhotodeProfil;
      await axios.put(`http://localhost:8080/api/admin/agents/${selectedAgent.id}`, agentToSend);
      setShowEditModal(false);
      setSelectedAgent(null);
      setEditAgent({ nom: "", prenom: "", email: "", telephone: "", adresse: "", disponibilite: "DISPONIBLE", PhotodeProfil: "" });
      fetchAgents();
    } catch (error) {
      console.error("Error updating agent:", error);
      alert("Erreur lors de la mise à jour de l'agent");
    }
  };

  const handleDeleteAgent = async (agentId) => {
    if (window.confirm("Êtes-vous sûr de vouloir supprimer cet agent ?")) {
      try {
        await axios.delete(`http://localhost:8080/api/admin/agents/${agentId}`);
        fetchAgents();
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

  // When opening the edit modal, prefill PhotodeProfil from profile_image_url
  const openEditModal = (agent) => {
    setSelectedAgent(agent);
    setEditAgent({
      nom: agent.nom || "",
      prenom: agent.prenom || "",
      email: agent.email || "",
      telephone: agent.telephone || "",
      adresse: agent.adresse || "",
      disponibilite: agent.disponibilite || "DISPONIBLE",
      PhotodeProfil: agent.profile_image_url || "",
      profile_image_download_url: null
    });
    setShowEditModal(true);
    // Resolve presigned URL for existing key if needed
    (async () => {
      try {
        if (agent.profile_image_url) {
          const url = await getProfilePhotoUrl(agent.profile_image_url);
          setEditAvatarDisplayUrl(url);
        } else {
          setEditAvatarDisplayUrl(null);
        }
      } catch {
        setEditAvatarDisplayUrl(null);
      }
    })();
  };

  const handleCreateAvatarFile = async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    try {
      setCreateAvatarUploading(true);
      const tempAgentId = "new"; // no id yet; we’ll store only local preview URL
      const previewUrl = URL.createObjectURL(file);
      setNewAgent(prev => ({ ...prev, PhotodeProfil: prev.PhotodeProfil || "", profile_image_download_url: previewUrl }));
      // Real upload will happen after agent creation is supported; for now keep URL field usage
    } finally {
      setCreateAvatarUploading(false);
      e.target.value = '';
    }
  };

  const handleEditAvatarFile = async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file || !selectedAgent?.id) return;
    try {
      setEditAvatarUploading(true);
      const result = await uploadAgentAvatar(selectedAgent.id, file);
      setEditAgent(prev => ({
        ...prev,
        PhotodeProfil: result.fileName || prev.PhotodeProfil,
        profile_image_download_url: result.downloadUrl || prev.profile_image_download_url
      }));
      if (result.downloadUrl) setEditAvatarDisplayUrl(result.downloadUrl);
      // reflect in list view immediately
      setAgents(prev => prev.map(as => as.agent.id === selectedAgent.id ? { ...as, agent: { ...as.agent, profile_image_url: result.fileName } } : as));
    } catch (err) {
      alert(err?.response?.data?.error || "Erreur lors de l'upload de la photo");
    } finally {
      setEditAvatarUploading(false);
      e.target.value = '';
    }
  };

  // When the editAgent changes (e.g., after manual mapping), ensure display URL is available
  useEffect(() => {
    const sync = async () => {
      if (editAgent.profile_image_download_url) {
        setEditAvatarDisplayUrl(editAgent.profile_image_download_url);
        return;
      }
      if (editAgent.PhotodeProfil && typeof editAgent.PhotodeProfil === 'string' &&
          !editAgent.PhotodeProfil.startsWith('http') && !editAgent.PhotodeProfil.startsWith('/uploads/')) {
        try {
          const url = await getProfilePhotoUrl(editAgent.PhotodeProfil);
          setEditAvatarDisplayUrl(url);
        } catch {
          setEditAvatarDisplayUrl(null);
        }
      }
    };
    if (showEditModal) sync();
  }, [editAgent.profile_image_download_url, editAgent.PhotodeProfil, showEditModal]);

  const openDetailsModal = async (agent) => {
    setSelectedAgent(agent);
    await fetchAgentPerformance(agent.id);
    setShowDetailsModal(true);
  };

  // Fix: Use agentStats.agent instead of agent everywhere in filteredAgents and table rendering
  const filteredAgents = agents.filter(agentStats => {
    const agent = agentStats.agent;
    const matchesSearch = 
      agent.nom?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      agent.prenom?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      agent.email?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesAvailability = filterAvailability === "all" || agent.disponibilite === filterAvailability;

    let matchesPerformance = true;
    if (filterPerformance !== "all") {
      const resolutionRate = agentStats.resolutionRate || 0;
      switch (filterPerformance) {
        case "high":
          matchesPerformance = resolutionRate >= 80;
          break;
        case "medium":
          matchesPerformance = resolutionRate >= 50 && resolutionRate < 80;
          break;
        case "low":
          matchesPerformance = resolutionRate < 50;
          break;
      }
    }

    return matchesSearch && matchesAvailability && matchesPerformance;
  });

  const getAvailabilityColor = (availability) => {
    switch (availability) {
      case "DISPONIBLE": return "bg-green-100 text-green-800";
      case "INDISPONIBLE": return "bg-red-100 text-red-800";
      case "EN_PAUSE": return "bg-yellow-100 text-yellow-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getPerformanceColor = (rate) => {
    if (rate >= 80) return "text-green-600";
    if (rate >= 50) return "text-yellow-600";
    return "text-red-600";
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
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Gestion des Agents</h1>
            <p className="text-gray-600">Créez, gérez et surveillez les performances de vos agents</p>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Agents</p>
                  <p className="text-2xl font-bold text-gray-900">{agents.length}</p>
                </div>
                <div className="p-3 bg-blue-100 rounded-full">
                  <Users className="w-6 h-6 text-blue-600" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Agents Disponibles</p>
                  <p className="text-2xl font-bold text-green-600">
                    {agents.filter(agentStats => agentStats.agent.disponibilite === "DISPONIBLE").length}
                  </p>
                </div>
                <div className="p-3 bg-green-100 rounded-full">
                  <CheckCircle className="w-6 h-6 text-green-600" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Agents Indisponibles</p>
                  <p className="text-2xl font-bold text-red-600">
                    {agents.filter(agentStats => agentStats.agent.disponibilite === "INDISPONIBLE").length}
                  </p>
                </div>
                <div className="p-3 bg-red-100 rounded-full">
                  <AlertCircle className="w-6 h-6 text-red-600" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Performance Moyenne</p>
                  <p className="text-2xl font-bold text-purple-600">
                    {agents.length > 0 ? 
                      Math.round(agents.reduce((sum, agentStats) => sum + (agentStats.resolutionRate || 0), 0) / agents.length) : 0}%
                  </p>
                </div>
                <div className="p-3 bg-purple-100 rounded-full">
                  <TrendingUp className="w-6 h-6 text-purple-600" />
                </div>
              </div>
            </div>
          </div>



          {/* Controls */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
              <div className="flex items-center gap-4">
                <button
                  onClick={() => setShowCreateModal(true)}
                  className="flex items-center gap-2 bg-gradient-to-r from-[#004990] to-[#0066CC] text-white px-6 py-3 rounded-lg hover:from-[#0066CC] hover:to-[#004990] transition-all duration-200 font-semibold"
                >
                  <Plus className="w-5 h-5" />
                  Nouvel Agent
                </button>
              </div>

              <div className="flex flex-col sm:flex-row gap-4">
                {/* Search */}
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input
                    type="text"
                    placeholder="Rechercher un agent..."
                    value={searchTerm}
                    onChange={(e) => {
                      setSearchTerm(e.target.value);
                      setShowSuggestions(true);
                    }}
                    onBlur={() => setTimeout(() => setShowSuggestions(false), 150)}
                    onFocus={() => searchTerm && setShowSuggestions(true)}
                    className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#004990] focus:border-transparent w-full sm:w-64"
                  />
                  {/* Suggestions Dropdown */}
                  {showSuggestions && searchTerm && (
                    <div className="absolute z-10 left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-48 overflow-y-auto">
                      {agents
                        .filter(agentStats => {
                          const agent = agentStats.agent;
                          return (
                            agent.nom?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            agent.prenom?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            agent.email?.toLowerCase().includes(searchTerm.toLowerCase())
                          );
                        })
                        .slice(0, 8)
                        .map(agentStats => {
                          const agent = agentStats.agent;
                          const label = `${agent.prenom} ${agent.nom} (${agent.email})`;
                          return (
                            <div
                              key={agent.id}
                              className="px-4 py-2 cursor-pointer hover:bg-gray-100 text-sm"
                              onMouseDown={() => {
                                setSearchTerm(`${agent.prenom} ${agent.nom}`);
                                setShowSuggestions(false);
                              }}
                            >
                              {label}
                            </div>
                          );
                        })}
                      {/* No results */}
                      {agents.filter(agentStats => {
                        const agent = agentStats.agent;
                        return (
                          agent.nom?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          agent.prenom?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          agent.email?.toLowerCase().includes(searchTerm.toLowerCase())
                        );
                      }).length === 0 && (
                        <div className="px-4 py-2 text-gray-400 text-sm">Aucun résultat</div>
                      )}
                    </div>
                  )}
                </div>

                {/* Filters */}
                <div className="flex items-center gap-2">
                  <Filter className="w-4 h-4 text-gray-500" />
                  <select
                    value={filterAvailability}
                    onChange={(e) => setFilterAvailability(e.target.value)}
                    className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-[#004990] focus:border-transparent"
                  >
                    <option value="all">Toutes disponibilités</option>
                    <option value="DISPONIBLE">Disponible</option>
                    <option value="INDISPONIBLE">Indisponible</option>
                    <option value="EN_PAUSE">En pause</option>
                  </select>
                  
                  <select
                    value={filterPerformance}
                    onChange={(e) => setFilterPerformance(e.target.value)}
                    className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-[#004990] focus:border-transparent"
                  >
                    <option value="all">Toutes performances</option>
                    <option value="high">Haute (≥80%)</option>
                    <option value="medium">Moyenne (50-79%)</option>
                    <option value="low">Basse (&lt;50%)</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Agents Table */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Agent</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Contact</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Disponibilité</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Groupe</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Performance</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredAgents.map((agentStats) => (
                    <tr key={agentStats.agent.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <Avatar user={agentStats.agent} size="w-12 h-12" type="agent" />
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">
                              {agentStats.agent.prenom} {agentStats.agent.nom}
                            </div>
                            <div className="text-sm text-gray-500">ID: {agentStats.agent.id}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{agentStats.agent.email}</div>
                        <div className="text-sm text-gray-500">{agentStats.agent.telephone || "Non renseigné"}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getAvailabilityColor(agentStats.agent.disponibilite)}`}>
                          {agentStats.agent.disponibilite}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {agentStats.agent.groupe?.nom || "—"}
                        </div>
                        {agentStats.agent.groupe?.id && (
                          <div className="text-xs text-gray-500">ID: {agentStats.agent.groupe.id}</div>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          <span className={`font-medium ${getPerformanceColor(agentStats.resolutionRate)}`}>
                            {agentStats.resolutionRate.toFixed(1)}%
                          </span>
                        </div>
                        <div className="text-xs text-gray-500">
                          {agentStats.resolvedReclamations}/{agentStats.totalReclamations} réclamations
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => openDetailsModal(agentStats.agent)}
                            className="text-[#004990] hover:text-[#0066CC] p-1 hover:bg-blue-50 rounded"
                            title="Voir détails"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => openEditModal(agentStats.agent)}
                            className="text-[#004990] hover:text-[#0066CC] p-1 hover:bg-blue-50 rounded"
                            title="Modifier"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteAgent(agentStats.agent.id)}
                            className="text-red-600 hover:text-red-700 p-1 hover:bg-red-50 rounded"
                            title="Supprimer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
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
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full mx-4">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Créer un nouvel agent</h2>
            <form onSubmit={handleCreateAgent} className="space-y-4">
            <div>
                <div className="flex items-center gap-4 justify-center mx-auto">
                  {(newAgent.profile_image_download_url || newAgent.PhotodeProfil) ? (
                    <img
                      src={newAgent.profile_image_download_url || newAgent.PhotodeProfil}
                      alt="Agent"
                      className="w-16 h-16 rounded-full object-cover cursor-pointer"
                      onClick={() => fileInputCreateRef.current && fileInputCreateRef.current.click()}
                    />
                  ) : null}
                  <div className={`w-16 h-16 bg-gradient-to-r from-[#004990] to-[#0066CC] rounded-full flex items-center justify-center text-white font-semibold ${ (newAgent.profile_image_download_url || newAgent.PhotodeProfil) ? 'hidden' : ''} cursor-pointer`} onClick={() => fileInputCreateRef.current && fileInputCreateRef.current.click()}>
                    +
                  </div>
                  <input ref={fileInputCreateRef} type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={handleCreateAvatarFile} />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Prénom *</label>
                  <input
                    type="text"
                    required
                    value={newAgent.prenom || ""}
                    onChange={(e) => setNewAgent({...newAgent, prenom: e.target.value})}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-[#004990] focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Nom *</label>
                  <input
                    type="text"
                    required
                    value={newAgent.nom || ""}
                    onChange={(e) => setNewAgent({...newAgent, nom: e.target.value})}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-[#004990] focus:border-transparent"
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
                <input
                  type="email"
                  required
                  value={newAgent.email || ""}
                  onChange={(e) => setNewAgent({...newAgent, email: e.target.value})}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-[#004990] focus:border-transparent"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Téléphone</label>
                <input
                  type="tel"
                  value={newAgent.telephone || ""}
                  onChange={(e) => setNewAgent({...newAgent, telephone: e.target.value})}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-[#004990] focus:border-transparent"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Adresse</label>
                <input
                  type="text"
                  value={newAgent.adresse || ""}
                  onChange={(e) => setNewAgent({...newAgent, adresse: e.target.value})}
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
                  onClick={() => setShowCreateModal(false)}
                  className="flex-1 bg-gray-200 text-gray-700 py-2 px-4 rounded-lg font-semibold hover:bg-gray-300 transition-all duration-200"
                >
                  Annuler
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Agent Modal */}
      {showEditModal && selectedAgent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full mx-4">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Modifier l'agent</h2>
            <form onSubmit={handleEditAgent} className="space-y-4">
            <div>
                <div className="flex items-center justify-center gap-4 ">
                  {(editAvatarDisplayUrl || editAgent.profile_image_download_url || editAgent.PhotodeProfil) ? (
                    <img
                      src={editAvatarDisplayUrl || editAgent.profile_image_download_url || editAgent.PhotodeProfil}
                      alt="Agent"
                      className="w-16 h-16 rounded-full object-cover cursor-pointer"
                      onClick={() => fileInputEditRef.current && fileInputEditRef.current.click()}
                    />
                  ) : null}
                  <div className={`w-16 h-16 bg-gradient-to-r from-[#004990] to-[#0066CC] rounded-full flex items-center justify-center text-white font-semibold ${ (editAvatarDisplayUrl || editAgent.profile_image_download_url || editAgent.PhotodeProfil) ? 'hidden' : ''} cursor-pointer`} onClick={() => fileInputEditRef.current && fileInputEditRef.current.click()}>
                    +
                  </div>
                  <input ref={fileInputEditRef} type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={handleEditAvatarFile} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Prénom *</label>
                  <input
                    type="text"
                    required
                    value={editAgent.prenom}
                    onChange={(e) => setEditAgent({...editAgent, prenom: e.target.value})}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-[#004990] focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Nom *</label>
                  <input
                    type="text"
                    required
                    value={editAgent.nom}
                    onChange={(e) => setEditAgent({...editAgent, nom: e.target.value})}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-[#004990] focus:border-transparent"
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
                <input
                  type="email"
                  required
                  value={editAgent.email}
                  onChange={(e) => setEditAgent({...editAgent, email: e.target.value})}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-[#004990] focus:border-transparent"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Téléphone</label>
                <input
                  type="tel"
                  value={editAgent.telephone}
                  onChange={(e) => setEditAgent({...editAgent, telephone: e.target.value})}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-[#004990] focus:border-transparent"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Adresse</label>
                <input
                  type="text"
                  value={editAgent.adresse}
                  onChange={(e) => setEditAgent({...editAgent, adresse: e.target.value})}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-[#004990] focus:border-transparent"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Disponibilité</label>
                <select
                  value={editAgent.disponibilite}
                  onChange={(e) => setEditAgent({...editAgent, disponibilite: e.target.value})}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-[#004990] focus:border-transparent"
                >
                  <option value="DISPONIBLE">Disponible</option>
                  <option value="INDISPONIBLE">Indisponible</option>
                  <option value="EN_PAUSE">En pause</option>
                </select>
              </div>
              
            
              
              <div className="flex gap-4 mt-6">
                <button
                  type="submit"
                  className="flex-1 bg-gradient-to-r from-[#004990] to-[#0066CC] text-white py-2 px-4 rounded-lg font-semibold hover:from-[#0066CC] hover:to-[#004990] transition-all duration-200"
                >
                  Mettre à jour
                </button>
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  className="flex-1 bg-gray-200 text-gray-700 py-2 px-4 rounded-lg font-semibold hover:bg-gray-300 transition-all duration-200"
                >
                  Annuler
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Agent Details Modal */}
      {showDetailsModal && selectedAgent && agentPerformance && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Détails de l'agent</h2>
              <button
                onClick={() => setShowDetailsModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <span className="sr-only">Fermer</span>
                ×
              </button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Agent Info */}
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <div className="w-20 h-20 bg-gradient-to-r from-[#004990] to-[#0066CC] rounded-full flex items-center justify-center text-white font-semibold text-2xl overflow-hidden">
                    <Avatar user={selectedAgent} size="w-20 h-20" type="agent" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-gray-900">
                      {selectedAgent.prenom} {selectedAgent.nom}
                    </h3>
                    <p className="text-gray-600">ID: {selectedAgent.id}</p>
                  </div>
                </div>
                
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <Mail className="w-4 h-4 text-gray-500" />
                    <span className="text-gray-700">{selectedAgent.email}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Phone className="w-4 h-4 text-gray-500" />
                    <span className="text-gray-700">{selectedAgent.telephone || "Non renseigné"}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <MapPin className="w-4 h-4 text-gray-500" />
                    <span className="text-gray-700">{selectedAgent.adresse || "Non renseigné"}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Calendar className="w-4 h-4 text-gray-500" />
                    <span className="text-gray-700">
                      Disponibilité: {selectedAgent.disponibilite}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Users className="w-4 h-4 text-gray-500" />
                    <span className="text-gray-700">Groupe: {agentPerformance?.agent?.groupe?.nom || selectedAgent.groupe?.nom || "Aucun groupe"}</span>
                  </div>
                </div>
              </div>
              
              {/* Performance Stats */}
              <div className="space-y-4">
                <h4 className="text-lg font-semibold text-gray-900">Statistiques de performance</h4>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <p className="text-sm text-gray-600">Total réclamations</p>
                    <p className="text-2xl font-bold text-gray-900">{agentPerformance.totalReclamations}</p>
                  </div>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <p className="text-sm text-gray-600">Taux de résolution</p>
                    <p className="text-2xl font-bold text-green-600">
                      {agentPerformance.totalReclamations > 0 ? 
                        Math.round((agentPerformance.monthlyStats?.filter(s => s.status === 'RESOLU').length / agentPerformance.totalReclamations) * 100) : 0}%
                    </p>
                  </div>
                </div>
                
                {agentPerformance.reclamationsByStatus && (
                  <div>
                    <h5 className="text-sm font-medium text-gray-700 mb-2">Répartition par statut</h5>
                    <div className="space-y-2">
                      {Object.entries(agentPerformance.reclamationsByStatus).map(([status, count]) => (
                        <div key={status} className="flex justify-between text-sm">
                          <span className="text-gray-600">{status}</span>
                          <span className="font-medium text-gray-900">{count}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
            
            <div className="mt-6 pt-6 border-t border-gray-200">
              <button
                onClick={() => setShowDetailsModal(false)}
                className="w-full bg-gray-200 text-gray-700 py-2 px-4 rounded-lg font-semibold hover:bg-gray-300 transition-all duration-200"
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AgentManagement; 