import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Eye,
  AlertTriangle,
  RefreshCw,
  History,
  CheckCircle,
  XCircle,
  Archive
} from 'lucide-react';
import FicheReclamationModal from '../../../agent/complaints/FicheReclamationModal.jsx';
import { fetchAllClientReclamations, getUserIdFromToken } from '../../../services/reclamationsClient.js';

const ClientHistory = () => {
  const navigate = useNavigate();
  
  // API Data States
  const [historyComplaints, setHistoryComplaints] = useState([]);
  const [historyStatistics, setHistoryStatistics] = useState({
    total: 0,
    resolved: 0,
    refused: 0
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [historyPage, setHistoryPage] = useState(1);
  const [historyTotalPages, setHistoryTotalPages] = useState(1);

  // Modal States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedComplaintData, setSelectedComplaintData] = useState(null);

  // Fetch history data from API
  const fetchHistoryData = useCallback(async (page = 1) => {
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
        size: 10,
        status: ['RESOLUE', 'REFUSER'] // Only resolved and refused complaints
      };

      const result = await fetchAllClientReclamations(params);
      
      setHistoryComplaints(result.data);
      setHistoryTotalPages(result.totalPages);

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
  }, []);

  // Load data on component mount
  useEffect(() => {
    fetchHistoryData(historyPage);
  }, [historyPage, fetchHistoryData]);

  // Handle view complaint modal
  const handleViewReclamation = (complaint) => {
    console.log('handleViewReclamation called with:', complaint);
    
    if (!complaint || !complaint.id) {
      console.error('Invalid complaint object or missing ID:', complaint);
      return;
    }
    
    // Map the complaint data to match what the modal expects
    const mappedComplaint = {
      id: complaint.id,
      clientId: complaint.clientId || null,
      tire: complaint.title, // Map title to tire (what the modal expects)
      titre: complaint.title, // Also keep title
      description: complaint.description || 'Aucune description disponible',
      etat: complaint.status, // Map status to etat
      categorie: complaint.category, // Map category
      priorite: complaint.priorite || 'NORMALE', // Add priority if available
      date: complaint.closedDate, // Map closedDate to date
      dateResolution: complaint.closedDate, // Also keep closedDate
      lien: complaint.reference, // Map reference to lien
      pieceJointe: complaint.pieceJointe || null, // Add attachment if available
      // Add client information if available
      client: {
        nom: localStorage.getItem('user_nom') || 'Nom',
        prenom: localStorage.getItem('user_prenom') || 'Prénom',
        email: localStorage.getItem('user_email') || 'email@example.com',
        telephone: localStorage.getItem('user_telephone') || 'N/A'
      }
    };
    
    console.log('Mapped complaint data:', mappedComplaint);
    setSelectedComplaintData(mappedComplaint);
    setIsModalOpen(true);
  };

  // Handle close modal
  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedComplaintData(null);
  };

  // Handle history page change
  const handleHistoryPageChange = (page) => {
    setHistoryPage(page);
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
    <div className="space-y-6">
      {/* Breadcrumb */}
      <nav className="flex" aria-label="Breadcrumb">
        <ol className="inline-flex items-center space-x-1 md:space-x-3">
          <li className="inline-flex items-center">
            <button
              onClick={() => navigate('/client/dashboard')}
              className="inline-flex items-center text-sm font-medium text-gray-700 hover:text-[#004990]"
            >
              Dashboard
            </button>
          </li>
          <li>
            <div className="flex items-center">
              <svg className="w-6 h-6 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd"></path>
              </svg>
              <span className="ml-1 text-sm font-medium text-gray-500 md:ml-2">Historique</span>
            </div>
          </li>
        </ol>
      </nav>

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Historique des Réclamations</h1>
          <p className="text-gray-600 mt-2">Consultez l'historique de vos réclamations résolues et refusées</p>
        </div>
        <div className="flex items-center space-x-2">
          <Archive className="w-5 h-5 text-[#004990]" />
          <span className="text-sm text-gray-600">Archive</span>
        </div>
      </div>

      {/* History Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl border border-gray-100 p-6">
          <div className="flex items-center">
            <div className="p-3 bg-blue-50 rounded-lg">
              <History className="w-6 h-6 text-blue-500" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total</p>
              <p className="text-2xl font-bold text-gray-900">{historyStatistics.total}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-100 p-6">
          <div className="flex items-center">
            <div className="p-3 bg-green-50 rounded-lg">
              <CheckCircle className="w-6 h-6 text-green-500" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Résolues</p>
              <p className="text-2xl font-bold text-gray-900">{historyStatistics.resolved}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-100 p-6">
          <div className="flex items-center">
            <div className="p-3 bg-red-50 rounded-lg">
              <XCircle className="w-6 h-6 text-red-500" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Refusées</p>
              <p className="text-2xl font-bold text-gray-900">{historyStatistics.refused}</p>
            </div>
          </div>
        </div>
      </div>

      {/* History Table */}
      {loading ? (
        <LoadingSpinner />
      ) : error ? (
        <ErrorMessage message={error} onRetry={() => fetchHistoryData(historyPage)} />
      ) : (
        <div className="space-y-4">
          {historyComplaints.length > 0 ? (
            <>
              {/* History Table */}
              <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50 border-b border-gray-100">
                      <tr>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                          TITRE
                        </th>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                          CATÉGORIE
                        </th>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                          DATE
                        </th>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                          ÉTAT
                        </th>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                          ACTIONS
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {historyComplaints.map((complaint) => (
                        <tr key={complaint.id} className="hover:bg-gray-50 transition-colors">
                          <td className="px-6 py-4">
                            <div className="text-sm font-medium text-gray-900 max-w-xs truncate">
                              {complaint.tire || 'Sans titre'}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className="text-sm text-gray-600">
                              {complaint.categorie || 'Non spécifiée'}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-600">
                              {complaint.date ? new Date(complaint.date).toLocaleDateString('fr-FR', {
                                year: 'numeric',
                                month: 'short',
                                day: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit'
                              }) : 'N/A'}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <StatusBadge status={complaint.etat} />
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => handleViewReclamation(complaint)}
                                className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                title="Voir les détails"
                              >
                                <Eye className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Pagination */}
              {historyTotalPages > 1 && (
                <div className="flex items-center justify-between bg-white rounded-xl border border-gray-100 px-6 py-4">
                  <div className="text-sm text-gray-500">
                    Page {historyPage} sur {historyTotalPages}
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleHistoryPageChange(historyPage - 1)}
                      disabled={historyPage === 1}
                      className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                        historyPage === 1
                          ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                          : 'bg-gray-50 hover:bg-gray-100 text-gray-600 hover:text-gray-700'
                      }`}
                    >
                      Précédent
                    </button>
                    
                    <div className="flex items-center gap-1">
                      {Array.from({ length: Math.min(5, historyTotalPages) }, (_, i) => {
                        const pageNum = i + 1;
                        return (
                          <button
                            key={pageNum}
                            onClick={() => handleHistoryPageChange(pageNum)}
                            className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                              historyPage === pageNum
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
                      onClick={() => handleHistoryPageChange(historyPage + 1)}
                      disabled={historyPage === historyTotalPages}
                      className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                        historyPage === historyTotalPages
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

      {/* Modal de détail de réclamation */}
      <FicheReclamationModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        complaintData={selectedComplaintData}
        isClientView={true}
      />
    </div>
  );
};

export default ClientHistory;