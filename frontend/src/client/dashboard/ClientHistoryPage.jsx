import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import ClientSidebar from './components/ClientSidebar.jsx';
import ClientTopNavbar from './components/ClientTopNavbar.jsx';
import FicheReclamationModal from '../../agent/complaints/FicheReclamationModal.jsx';
import { 
  History,
  Archive,
  Eye,
  RefreshCw,
  AlertTriangle,
  CheckCircle,
  XCircle,
  ArrowLeft
} from 'lucide-react';
import CihKpiCard from '../../components/common/CihKpiCard.jsx';
import { Search, Filter, Clock } from 'lucide-react';
import { fetchAllClientReclamations, getUserIdFromToken, fetchClientResponses } from '../../services/reclamationsClient.js';

const ClientHistoryPage = () => {
  const navigate = useNavigate();

  // Get user info from localStorage
  const nom = localStorage.getItem('user_nom');
  const prenom = localStorage.getItem('user_prenom');

  // State management
  const [historyComplaints, setHistoryComplaints] = useState([]);
  const [historyStatistics, setHistoryStatistics] = useState({
    total: 0,
    resolved: 0,
    refused: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Filters state (match active page UX)
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  // Modal States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedComplaintData, setSelectedComplaintData] = useState(null);

  // Fetch history data from API
  const fetchHistoryData = async (page = 1) => {
    try {
      setLoading(true);
      setError(null);

      const clientId = getUserIdFromToken();
      if (!clientId) {
        throw new Error('Client ID not found');
      }

      const params = {
        clientId,
        page,
        size: 50,
        status: ['RESOLUE', 'REFUSER'] // Only resolved and refused complaints
      };

      const result = await fetchAllClientReclamations(params);
      
      setHistoryComplaints(result.data);
      setTotalPages(result.totalPages);

      // Calculate statistics
      const resolved = result.data.filter(c => c.etat?.toUpperCase() === 'RESOLUE').length;
      const refused = result.data.filter(c => c.etat?.toUpperCase() === 'REFUSER').length;
      
      setHistoryStatistics({
        total: result.total,
        resolved,
        refused
      });

    } catch (err) {
      console.error('Error fetching history:', err);
      setError('Impossible de charger l\'historique des réclamations. Veuillez réessayer.');
    } finally {
      setLoading(false);
    }
  };

  // Build dynamic category options from loaded history
  const categoryOptions = React.useMemo(() => {
    const set = new Set();
    historyComplaints.forEach((c) => {
      if (c?.categorie) set.add(String(c.categorie));
    });
    return Array.from(set.values());
  }, [historyComplaints]);

  // Client-side filtered dataset
  const filteredHistory = React.useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    return historyComplaints.filter((c) => {
      const matchesTerm =
        term === '' ||
        c?.tire?.toLowerCase().includes(term) ||
        c?.description?.toLowerCase().includes(term);

      const matchesCategory =
        categoryFilter === 'all' || (c?.categorie && String(c.categorie) === categoryFilter);

      const s = String(c?.etat || '').toUpperCase();
      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'RESOLUE' && s === 'RESOLUE') ||
        (statusFilter === 'REFUSER' && s === 'REFUSER');

      return matchesTerm && matchesCategory && matchesStatus;
    });
  }, [historyComplaints, searchTerm, categoryFilter, statusFilter]);

  const handleClearFilters = () => {
    setSearchTerm('');
    setCategoryFilter('all');
    setStatusFilter('all');
  };

  // Load data on component mount
  useEffect(() => {
    fetchHistoryData(currentPage);
  }, [currentPage]);

  // Handle view complaint modal
  const handleViewReclamation = async (complaint) => {
    console.log('handleViewReclamation called with:', complaint);
    
    if (!complaint || !complaint.id) {
      console.error('Invalid complaint object or missing ID:', complaint);
      return;
    }
    
    // Map the complaint data to match what the modal expects
    const mappedComplaint = {
      id: complaint.id,
      clientId: complaint.clientId || null,
      tire: complaint.tire || complaint.title, // Map title to tire (what the modal expects)
      titre: complaint.tire || complaint.title, // Also keep title
      description: complaint.description || 'Aucune description disponible',
      etat: complaint.etat || complaint.status, // Map status to etat
      categorie: complaint.categorie || complaint.category, // Map category
      priorite: complaint.priorite || 'NORMALE', // Add priority if available
      date: complaint.date || complaint.closedDate, // Map closedDate to date
      dateResolution: complaint.date || complaint.closedDate, // Also keep closedDate
      lien: complaint.lien || complaint.reference, // Map reference to lien
      pieceJointe: complaint.pieceJointe || null, // Add attachment if available
      // Add client information if available
      client: {
        nom: localStorage.getItem('user_nom') || 'Nom',
        prenom: localStorage.getItem('user_prenom') || 'Prénom',
        email: localStorage.getItem('user_email') || 'email@example.com',
        telephone: localStorage.getItem('user_telephone') || 'N/A'
      }
    };

    // Try to enrich with response details if available for resolved complaints
    try {
      const clientId = getUserIdFromToken();
      if (clientId) {
        const responses = await fetchClientResponses(clientId, true);
        const match = Array.isArray(responses)
          ? responses.find(r => Number(r.reclamationId) === Number(complaint.id))
          : null;
        if (match) {
          mappedComplaint.reponse = {
            subject: match.subject,
            description: match.description,
            updatedAt: match.updatedAt,
            attachmentUrl: match.attachmentUrl,
            attachmentFileName: match.attachmentFileName
          };
        }
      }
    } catch (e) {
      // Non-bloquant: si l'appel échoue, on affiche simplement la description
      console.warn('Impossible de charger la réponse pour la réclamation', complaint.id, e);
    }
    
    console.log('Mapped complaint data:', mappedComplaint);
    setSelectedComplaintData(mappedComplaint);
    setIsModalOpen(true);
  };

  // Handle close modal
  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedComplaintData(null);
  };

  // Handle page change
  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  // Status Badge Component
  const StatusBadge = ({ status }) => {
    const statusConfig = {
      'en_attente': { bg: 'bg-blue-100', text: 'text-blue-800', label: 'En attente' },
      'en_cours': { bg: 'bg-yellow-100', text: 'text-yellow-800', label: 'En cours' },
      'resolue': { bg: 'bg-green-100', text: 'text-green-800', label: 'Résolue' },
      'refusée': { bg: 'bg-red-100', text: 'text-red-800', label: 'Refusée' },
      'EN_ATTENTE': { bg: 'bg-blue-100', text: 'text-blue-800', label: 'En attente' },
      'EN_COURS': { bg: 'bg-yellow-100', text: 'text-yellow-800', label: 'En cours' },
      'RESOLUE': { bg: 'bg-green-100', text: 'text-green-800', label: 'Résolue' },
      'REFUSER': { bg: 'bg-red-100', text: 'text-red-800', label: 'Refusée' }
    };
    
    const config = statusConfig[status] || { bg: 'bg-gray-100', text: 'text-gray-800', label: status };
    
    return (
      <span className={`px-3 py-1 text-xs font-medium rounded-full ${config.bg} ${config.text}`}>
        {config.label}
      </span>
    );
  };

  // CIH-styled category badge
  const CategoryBadge = ({ value }) => {
    const label = value || 'Non spécifiée';
    return (
      <span className="inline-flex items-center px-3 py-1 text-xs font-medium rounded-full bg-blue-50 text-[#004990] border border-blue-200">
        {label}
      </span>
    );
  };

  const formatDateTime = (iso) => {
    if (!iso) return 'N/A';
    try {
      return new Date(iso).toLocaleString('fr-FR', {
        year: 'numeric',
        month: 'short',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return 'N/A';
    }
  };

  // Loading component
  const LoadingSpinner = () => (
    <div className="flex items-center justify-center p-8">
      <RefreshCw className="w-8 h-8 text-[#004990] animate-spin" />
      <span className="ml-2 text-gray-600">Chargement...</span>
    </div>
  );

  // Error component
  const ErrorMessage = ({ message, onRetry }) => (
    <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center">
      <AlertTriangle className="w-8 h-8 text-red-500 mx-auto mb-2" />
      <p className="text-red-700 mb-4">{message}</p>
      <button
        onClick={onRetry}
        className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors"
      >
        Réessayer
      </button>
    </div>
  );

  return (
    <div className="flex min-h-screen w-full bg-gradient-to-br from-slate-50 via-blue-50/30 to-orange-50/20 relative">
      {/* CIH Watermark Background */}
      <div className="absolute inset-0 opacity-[0.02] pointer-events-none">
        <div className="absolute top-1/4 left-1/4 text-[#004990] text-9xl font-bold transform -rotate-12">CIH</div>
        <div className="absolute bottom-1/4 right-1/4 text-[#004990] text-9xl font-bold transform rotate-12">BANK</div>
      </div>
      
      <ClientSidebar />
      <div className="flex-1 flex flex-col overflow-hidden relative z-10">
        <ClientTopNavbar />
        <main className="flex-1 overflow-y-auto p-5 md:p-8">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => navigate('/client/dashboard')}
                className="p-2 text-gray-600 hover:text-[#004990] hover:bg-gray-100 rounded-lg transition-colors"
                title="Retour au dashboard"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Historique des Réclamations</h1>
                <p className="text-gray-600 mt-1">Bienvenue, {prenom} {nom}</p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Archive className="w-5 h-5 text-[#004990]" />
              <span className="text-sm text-gray-600">Archive</span>
            </div>
          </div>

          {/* Statistics Cards - match Active page styling */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <CihKpiCard title="Total" value={historyStatistics.total} icon={History} variant="duo" />
            <CihKpiCard title="Résolues" value={historyStatistics.resolved} icon={CheckCircle} variant="blue" />
            <CihKpiCard title="Refusées" value={historyStatistics.refused} icon={XCircle} variant="orange" />
          </div>

          {/* Filters Bar - CIH style to match Active page */}
          <div className="bg-white/90 backdrop-blur-[1px] rounded-2xl p-7 md:p-8 shadow-xl border border-white/40 mb-8">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4 text-[#004990]" />
                <h3 className="text-sm font-semibold text-[#0F172A] tracking-wide">Filtres</h3>
                <span className="text-xs text-gray-500">Résultats: {filteredHistory.length}</span>
              </div>
              <button
                onClick={handleClearFilters}
                className="inline-flex items-center gap-2 text-sm px-3 py-1.5 rounded-lg border border-gray-200 text-gray-700 hover:bg-gray-50 hover:border-gray-300 transition-colors"
              >
                <RefreshCw className="w-4 h-4 text-[#004990]" />
                Réinitialiser
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-6 items-end">
              {/* Search */}
              <div className="md:col-span-6">
                <label className="block text-xs font-medium text-gray-500 mb-2 uppercase tracking-wide">Recherche</label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input
                    type="text"
                    placeholder="Titre ou description..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full h-11 pl-10 pr-4 rounded-xl border border-gray-300 bg-white focus:ring-2 focus:ring-[#004990] focus:border-transparent shadow-sm"
                  />
                </div>
              </div>

              {/* Category */}
              <div className="md:col-span-3">
                <label className="block text-xs font-medium text-gray-500 mb-2 uppercase tracking-wide">Catégorie</label>
                <div className="relative">
                  <Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <select
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                    className="w-full h-11 pl-10 pr-8 rounded-xl border border-gray-300 bg-white focus:ring-2 focus:ring-[#004990] focus:border-transparent shadow-sm"
                  >
                    <option value="all">Toutes les catégories</option>
                    {categoryOptions.map((opt) => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Status */}
              <div className="md:col-span-3">
                <label className="block text-xs font-medium text-gray-500 mb-2 uppercase tracking-wide">État</label>
                <div className="relative">
                  <Clock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="w-full h-11 pl-10 pr-8 rounded-xl border border-gray-300 bg-white focus:ring-2 focus:ring-[#004990] focus:border-transparent shadow-sm"
                  >
                    <option value="all">Tous les états</option>
                    <option value="RESOLUE">Résolue</option>
                    <option value="REFUSER">Refusée</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="bg-white/95 backdrop-blur-sm rounded-2xl shadow-xl border border-white/30 overflow-hidden">
            <div className="p-6">
              {loading ? (
                <LoadingSpinner />
              ) : error ? (
                <ErrorMessage message={error} onRetry={() => fetchHistoryData(currentPage)} />
              ) : (
                <div className="space-y-4">
                  {historyComplaints.length > 0 ? (
                    <>
                      {/* History Table - CIH branded */}
                      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
                        <div className="overflow-x-auto">
                          <table className="w-full">
                            <thead className="sticky top-0 z-10 text-white">
                              <tr className="bg-gradient-to-r from-[#0B2E63] via-[#004990] to-[#F36F21]">
                                <th className="px-6 py-4 text-left text-[11px] font-semibold uppercase tracking-wider">Titre</th>
                                <th className="px-6 py-4 text-left text-[11px] font-semibold uppercase tracking-wider">Catégorie</th>
                                <th className="px-6 py-4 text-left text-[11px] font-semibold uppercase tracking-wider">Date</th>
                                <th className="px-6 py-4 text-left text-[11px] font-semibold uppercase tracking-wider">État</th>
                                <th className="px-6 py-4 text-left text-[11px] font-semibold uppercase tracking-wider">Actions</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                              {filteredHistory.map((complaint) => (
                                <tr key={complaint.id} className="group transition-colors hover:bg-blue-50/50">
                                  <td className="px-6 py-4">
                                    <div className="flex items-center gap-3 max-w-md">
                                      <span className="inline-block w-2 h-2 rounded-full bg-gradient-to-r from-[#004990] to-[#F36F21]"></span>
                                      <span className="text-sm font-medium text-gray-900 truncate">
                                        {complaint.tire || 'Sans titre'}
                                      </span>
                                    </div>
                                  </td>
                                  <td className="px-6 py-4 whitespace-nowrap">
                                    <CategoryBadge value={complaint.categorie} />
                                  </td>
                                  <td className="px-6 py-4 whitespace-nowrap">
                                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs bg-gray-50 text-gray-700 border border-gray-200">
                                      {formatDateTime(complaint.date)}
                                    </span>
                                  </td>
                                  <td className="px-6 py-4 whitespace-nowrap">
                                    <StatusBadge status={complaint.etat} />
                                  </td>
                                  <td className="px-6 py-4 whitespace-nowrap">
                                    <button
                                      onClick={() => handleViewReclamation(complaint)}
                                      className="inline-flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-[#004990] border border-[#004990]/20 rounded-lg hover:bg-[#004990]/5 transition-colors"
                                      title="Voir les détails"
                                    >
                                      <Eye className="w-4 h-4" />
                                      Voir
                                    </button>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>

                      {/* Pagination */}
                      {totalPages > 1 && (
                        <div className="flex items-center justify-between bg-white rounded-xl border border-gray-100 px-6 py-4">
                          <div className="text-sm text-gray-500">
                            Page {currentPage} sur {totalPages}
                          </div>
                          
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => handlePageChange(currentPage - 1)}
                              disabled={currentPage === 1}
                              className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                                currentPage === 1
                                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                                  : 'bg-gray-50 hover:bg-gray-100 text-gray-600 hover:text-gray-700'
                              }`}
                            >
                              Précédent
                            </button>
                            
                            <div className="flex items-center gap-1">
                              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                                const pageNum = i + 1;
                                return (
                                  <button
                                    key={pageNum}
                                    onClick={() => handlePageChange(pageNum)}
                                    className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                                      currentPage === pageNum
                                        ? 'bg-blue-500 text-white'
                                        : 'bg-gray-50 hover:bg-gray-100 text-gray-600 hover:text-gray-700'
                                    }`}
                                  >
                                    {pageNum}
                                  </button>
                                );
                              })}
                            </div>
                            
                            <button
                              onClick={() => handlePageChange(currentPage + 1)}
                              disabled={currentPage === totalPages}
                              className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                                currentPage === totalPages
                                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                                  : 'bg-gray-50 hover:bg-gray-100 text-gray-600 hover:text-gray-700'
                              }`}
                            >
                              Suivant
                            </button>
                          </div>
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="text-center py-20">
                      <div className="w-20 h-20 mx-auto mb-6 bg-gray-50 rounded-full flex items-center justify-center">
                        <History className="w-10 h-10 text-gray-300" />
                      </div>
                      <h3 className="text-xl font-semibold text-gray-900 mb-3">
                        Aucun historique disponible
                      </h3>
                      <p className="text-gray-500 max-w-sm mx-auto leading-relaxed">
                        Vous n'avez pas encore de réclamations résolues ou refusées. 
                        Elles apparaîtront ici une fois traitées par nos agents.
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </main>
      </div>

      {/* Modal de détail de réclamation */}
      <FicheReclamationModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        complaintData={selectedComplaintData}
        isClientView={true}
        showResponseInsteadOfDescription={true}
      />
    </div>
  );
};

export default ClientHistoryPage;
