import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Search,
  Filter,
  Eye,
  AlertTriangle,
  RefreshCw,
  FileText,
  Plus
} from 'lucide-react';
import FicheReclamationModal from '../../../agent/complaints/FicheReclamationModal.jsx';
import { fetchActiveClientReclamations, getUserIdFromToken } from '../../../services/reclamationsClient.js';

const ClientReclamations = () => {
  const navigate = useNavigate();
  
  // State management
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');

  // API Data States
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Modal States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedComplaintData, setSelectedComplaintData] = useState(null);

  // Fetch data from API
  const fetchReclamationsData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      const clientId = getUserIdFromToken();
      if (!clientId) {
        throw new Error('Client ID not found');
      }

      // Fetch active reclamations only (EN_ATTENTE and EN_COURS)
      const reclamationsResult = await fetchActiveClientReclamations({
        clientId,
        page: currentPage,
        size: 10
      });
      
      setComplaints(reclamationsResult.data);
      setTotalPages(reclamationsResult.totalPages);
      
    } catch (err) {
      console.error('Error fetching reclamations data:', err);
      setError('Erreur lors du chargement des données. Veuillez réessayer.');
    } finally {
      setLoading(false);
    }
  }, [currentPage]);

  // Load data on component mount
  useEffect(() => {
    fetchReclamationsData();
  }, [fetchReclamationsData]);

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

  // Filter complaints based on search and filters
  const filteredComplaints = complaints.filter(complaint => {
    const titleValue = (complaint.titre || complaint.tire || complaint.title || '').toLowerCase();
    const descValue = (complaint.description || '').toLowerCase();
    const term = searchTerm.toLowerCase();
    const matchesSearch = titleValue.includes(term) || descValue.includes(term);
    const matchesStatus = statusFilter === 'all' || complaint.etat?.toLowerCase() === statusFilter;
    const matchesCategory = categoryFilter === 'all' || complaint.categorie === categoryFilter;
    const matchesPriority = priorityFilter === 'all' || complaint.priorite?.toLowerCase() === priorityFilter;
    
    return matchesSearch && matchesStatus && matchesCategory && matchesPriority;
  });

  // Get unique categories from complaints for dynamic filter options
  const uniqueCategories = [...new Set(complaints.map(c => c.categorie).filter(Boolean))];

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

  // Priority Badge Component
  const PriorityBadge = ({ priority }) => {
    const priorityConfig = {
      'haute': { bg: 'bg-red-100', text: 'text-red-800', label: 'Haute' },
      'moyenne': { bg: 'bg-yellow-100', text: 'text-yellow-800', label: 'Moyenne' },
      'basse': { bg: 'bg-green-100', text: 'text-green-800', label: 'Basse' },
      'HAUTE': { bg: 'bg-red-100', text: 'text-red-800', label: 'Haute' },
      'MOYENNE': { bg: 'bg-yellow-100', text: 'text-yellow-800', label: 'Moyenne' },
      'BASSE': { bg: 'bg-green-100', text: 'text-green-800', label: 'Basse' }
    };
    
    const config = priorityConfig[priority] || { bg: 'bg-gray-100', text: 'text-gray-800', label: priority };
    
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
              <span className="ml-1 text-sm font-medium text-gray-500 md:ml-2">Mes Réclamations</span>
            </div>
          </li>
        </ol>
      </nav>

      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Mes Réclamations Actives</h1>
          <p className="text-gray-600 mt-2">Suivez l'état de vos réclamations en cours</p>
        </div>
        <button
          onClick={() => navigate('/client/reclamations/nouvelle')}
          className="bg-[#004990] text-white px-4 py-2 rounded-lg hover:bg-[#0066CC] transition-colors flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Nouvelle Réclamation
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Rechercher..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#004990] focus:border-transparent"
            />
          </div>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#004990] focus:border-transparent"
          >
            <option value="all">Tous les statuts</option>
            <option value="en_attente">En attente</option>
            <option value="en_cours">En cours</option>
            <option value="resolue">Résolue</option>
            <option value="refusée">Refusée</option>
          </select>

          {/* Category Filter */}
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#004990] focus:border-transparent"
          >
            <option value="all">Toutes les catégories</option>
            {uniqueCategories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>

          {/* Priority Filter */}
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#004990] focus:border-transparent"
          >
            <option value="all">Toutes les priorités</option>
            <option value="haute">Haute</option>
            <option value="moyenne">Moyenne</option>
            <option value="basse">Basse</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        {loading ? (
          <LoadingSpinner />
        ) : error ? (
          <ErrorMessage message={error} onRetry={fetchReclamationsData} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Titre</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Catégorie</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">État</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Priorité</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredComplaints.length > 0 ? (
                  filteredComplaints.map((complaint) => (
                    <tr key={complaint.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{complaint.titre || complaint.tire || complaint.title || 'Sans titre'}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{complaint.categorie || 'Non spécifiée'}</td>
                      <td className="px-6 py-4 whitespace-nowrap"><StatusBadge status={complaint.etat} /></td>
                      <td className="px-6 py-4 whitespace-nowrap"><PriorityBadge priority={complaint.priorite} /></td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{complaint.date ? new Date(complaint.date).toLocaleDateString('fr-FR') : 'N/A'}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-center">
                        <button
                          onClick={() => handleViewReclamation(complaint)}
                          className="text-[#004990] hover:text-[#0066CC] p-1.5 rounded-full hover:bg-blue-50 transition-colors duration-200"
                          title="Voir les détails"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" className="px-6 py-8 text-center text-gray-500">
                      {searchTerm || statusFilter !== 'all' || categoryFilter !== 'all' || priorityFilter !== 'all'
                        ? 'Aucune réclamation ne correspond aux critères de recherche'
                        : 'Aucune réclamation trouvée'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between bg-white rounded-xl border border-gray-100 px-6 py-4">
          <div className="text-sm text-gray-500">
            Page {currentPage} sur {totalPages}
          </div>
          
          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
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
                    onClick={() => setCurrentPage(pageNum)}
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
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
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

export default ClientReclamations;