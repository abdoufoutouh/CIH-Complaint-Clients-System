import React, { useState, useEffect, useCallback, useDeferredValue, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import ClientSidebar from '../../client/dashboard/components/ClientSidebar.jsx';
import ClientTopNavbar from '../../client/dashboard/components/ClientTopNavbar.jsx';
import ClientComplaintsTable from '../../components/complaints/ClientComplaintsTable.jsx';
import { fetchActiveClientReclamations, getUserIdFromToken } from '../../services/reclamationsClient.js';
import { 
  Search, 
  Filter, 
  Clock, 
  AlertCircle, 
  CheckCircle, 
  RefreshCw,
  FileText,
  Eye,
  Tag,
  Calendar,
  Info,
  Paperclip,
  User,
  Mail,
  Phone,
  MapPin
} from 'lucide-react';
import CihKpiCard from '../../components/common/CihKpiCard.jsx';
import cihLogo from '../../assets/cih_logo.png';

// Custom hook for debounced search
const useDebouncedSearch = (initialValue = '', delay = 300) => {
  const [searchTerm, setSearchTerm] = useState(initialValue);
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState(initialValue);
  const [isFiltering, setIsFiltering] = useState(false);

  useEffect(() => {
    setIsFiltering(true);
    const handler = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
      setIsFiltering(false);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [searchTerm, delay]);

  return [searchTerm, setSearchTerm, debouncedSearchTerm, isFiltering];
};

const ActiveReclamations = () => {
  const navigate = useNavigate();
  
  // State management with debounced search
  const [reclamations, setReclamations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm, debouncedSearchTerm, isFiltering] = useDebouncedSearch('', 300);
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedReclamation, setSelectedReclamation] = useState(null);
  const [showReclamationModal, setShowReclamationModal] = useState(false);

  // Use deferred value for smooth filtering
  const deferredSearchTerm = useDeferredValue(debouncedSearchTerm);
  const deferredCategoryFilter = useDeferredValue(categoryFilter);
  const deferredStatusFilter = useDeferredValue(statusFilter);

  // Get user info from localStorage
  const nom = localStorage.getItem('user_nom');
  const prenom = localStorage.getItem('user_prenom');
  const role = localStorage.getItem('user_role');

  // Check if user is authorized
  useEffect(() => {
    if (role !== 'ROLE_CLIENT') {
      navigate('/login');
      return;
    }
  }, [role, navigate]);

  // Fetch active reclamations
  useEffect(() => {
    const fetchReclamations = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const clientId = getUserIdFromToken();
        if (!clientId) {
          throw new Error('Impossible de récupérer l\'ID du client');
        }

        const response = await fetchActiveClientReclamations({ 
          clientId, 
          page: 1, 
          size: 50, // Get more items for client-side filtering
          status: ['EN_ATTENTE', 'EN_COURS'] 
        });
        
        setReclamations(response.data);
      } catch (err) {
        console.error('Error fetching reclamations:', err);
        setError(err.message || 'Erreur lors du chargement des réclamations');
      } finally {
        setLoading(false);
      }
    };

    fetchReclamations();
  }, []);

  // Memoized filtered reclamations to prevent unnecessary re-renders
  const normalizeCategory = useCallback((value) => {
    if (value == null) return '';
    return String(value).trim().toUpperCase().replace(/\s+/g, '_');
  }, []);

  const humanizeCategory = useCallback((value) => {
    if (!value) return 'Non spécifiée';
    const cleaned = String(value)
      .replace(/_/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .toLowerCase();
    return cleaned.replace(/\b\w/g, (c) => c.toUpperCase());
  }, []);

  // Build dynamic category options from loaded reclamations
  const categoryOptions = useMemo(() => {
    const map = new Map();
    reclamations.forEach((r) => {
      const raw = r.categorie;
      const norm = normalizeCategory(raw);
      if (norm) {
        if (!map.has(norm)) map.set(norm, humanizeCategory(raw));
      }
    });
    return Array.from(map.entries()).map(([value, label]) => ({ value, label }));
  }, [reclamations, normalizeCategory, humanizeCategory]);

  const filteredReclamations = useMemo(() => {
    return reclamations.filter(reclamation => {
      const matchesSearch = deferredSearchTerm === '' || 
        reclamation.tire?.toLowerCase().includes(deferredSearchTerm.toLowerCase()) ||
        reclamation.description?.toLowerCase().includes(deferredSearchTerm.toLowerCase());
      
      const matchesCategory = deferredCategoryFilter === 'all' || 
        normalizeCategory(reclamation.categorie) === deferredCategoryFilter;
      
      const matchesStatus = deferredStatusFilter === 'all' || 
        reclamation.etat?.toLowerCase() === deferredStatusFilter.toLowerCase();
      
      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [reclamations, deferredSearchTerm, deferredCategoryFilter, deferredStatusFilter, normalizeCategory]);

  // Calculate statistics
  const stats = useMemo(() => ({
    total: reclamations.length,
    enAttente: reclamations.filter(r => r.etat?.toUpperCase() === 'EN_ATTENTE').length,
    enCours: reclamations.filter(r => r.etat?.toUpperCase() === 'EN_COURS').length,
  }), [reclamations]);

  // Handle view reclamation
  const handleViewReclamation = useCallback((reclamation) => {
    setSelectedReclamation(reclamation);
    setShowReclamationModal(true);
  }, []);

  // Handle retry
  const handleRetry = useCallback(() => {
    window.location.reload();
  }, []);

  // Clear all filters for quick reset
  const handleClearFilters = useCallback(() => {
    setSearchTerm('');
    setCategoryFilter('all');
    setStatusFilter('all');
  }, []);

  // Status Badge Component
  const StatusBadge = ({ status }) => {
    if (!status) return <span className="px-3 py-1 text-xs font-medium rounded-full bg-gray-100 text-gray-800">N/A</span>;
    
    const statusLower = status.toLowerCase();
    
    let bgColor = 'bg-gray-100';
    let textColor = 'text-gray-800';
    let displayText = status;
    
    switch(statusLower) {
      case 'en_attente':
      case 'en attente':
        bgColor = 'bg-blue-100';
        textColor = 'text-blue-800';
        displayText = 'En attente';
        break;
      case 'en_cours':
      case 'en cours':
        bgColor = 'bg-yellow-100';
        textColor = 'text-yellow-800';
        displayText = 'En cours';
        break;
      case 'resolue':
      case 'résolue':
        bgColor = 'bg-green-100';
        textColor = 'text-green-800';
        displayText = 'Résolue';
        break;
      case 'refuser':
      case 'refusée':
        bgColor = 'bg-red-100';
        textColor = 'text-red-800';
        displayText = 'Refusée';
        break;
      default:
        displayText = status;
    }
    
    return (
      <span className={`px-3 py-1 text-xs font-medium rounded-full ${bgColor} ${textColor}`}>
        {displayText}
      </span>
    );
  };

  // Priority Badge Component
  const PriorityBadge = ({ priority }) => {
    if (!priority) return <span className="px-3 py-1 text-xs font-medium rounded-full bg-gray-100 text-gray-800">N/A</span>;
    
    const cleanPriority = String(priority).trim().toLowerCase();
    
    let bgColor = 'bg-gray-100';
    let textColor = 'text-gray-800';
    let displayText = priority;
    
    if (['haute', 'high', 'urgent', 'élevée', 'élevé'].includes(cleanPriority)) {
      bgColor = 'bg-red-100';
      textColor = 'text-red-800';
      displayText = 'Haute';
    } else if (['moyenne', 'medium', 'moyen', 'normal', 'moy'].includes(cleanPriority)) {
      bgColor = 'bg-yellow-100';
      textColor = 'text-yellow-800';
      displayText = 'Moyenne';
    } else if (['basse', 'low', 'faible', 'bas'].includes(cleanPriority)) {
      bgColor = 'bg-green-100';
      textColor = 'text-green-800';
      displayText = 'Basse';
    }
    
    return (
      <span className={`px-3 py-1 text-xs font-medium rounded-full ${bgColor} ${textColor}`}>
        {displayText}
      </span>
    );
  };

  // Client Avatar Component
  const ClientAvatar = ({ name }) => {
    const initials = name
      ?.split(' ')
      .map(word => word.charAt(0))
      .join('')
      .toUpperCase()
      .slice(0, 2) || 'CL';
    
    return (
      <div className="relative">
        <div className="w-16 h-16 bg-gradient-to-br from-[#004B87] to-[#0066CC] rounded-full flex items-center justify-center text-white font-bold text-lg shadow-lg">
          {initials}
        </div>
        <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-green-400 rounded-full border-2 border-white"></div>
      </div>
    );
  };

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
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-gray-900">Mes réclamations (Actives)</h1>
            <p className="text-gray-600 mt-1">Suivez l'état de vos réclamations en cours</p>
          </div>

          {/* Statistics Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <CihKpiCard title="En attente" value={stats.enAttente} icon={Clock} variant="blue" />
            <CihKpiCard title="En cours" value={stats.enCours} icon={AlertCircle} variant="orange" />
            <CihKpiCard title="Total actives" value={stats.total} icon={FileText} variant="duo" />
          </div>

          {/* Filters Bar - improved spacing and UX */}
          <div className="bg-white/90 backdrop-blur-[1px] rounded-2xl p-7 md:p-8 shadow-xl border border-white/40 mb-10">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4 text-[#004990]" />
                <h3 className="text-sm font-semibold text-[#0F172A] tracking-wide">Filtres</h3>
                <span className="text-xs text-gray-500">Résultats: {filteredReclamations.length}</span>
              </div>
              <button
                onClick={handleClearFilters}
                className="inline-flex items-center gap-2 text-sm px-3 py-1.5 rounded-lg border border-gray-200 text-gray-700 hover:bg-gray-50 hover:border-gray-300 transition-colors"
              >
                <RefreshCw className="w-4 h-4 text-[#004990]" />
                Réinitialiser
              </button>
            </div>

            {/* Main filters row */}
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

              {/* Category - dynamically built from user's data */}
              <div className="md:col-span-3">
                <label className="block text-xs font-medium text-gray-500 mb-2 uppercase tracking-wide">Catégorie</label>
                <div className="relative">
                  <Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <select
                    value={deferredCategoryFilter === 'all' ? 'all' : deferredCategoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                    className="w-full h-11 pl-10 pr-8 rounded-xl border border-gray-300 bg-white focus:ring-2 focus:ring-[#004990] focus:border-transparent shadow-sm"
                  >
                    <option value="all">Toutes les catégories</option>
                    {categoryOptions.map((opt) => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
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
                    <option value="en_attente">En attente</option>
                    <option value="en_cours">En cours</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Content - Stable container with minimum height matching Agent baseline */}
          <div className="bg-white/95 backdrop-blur-sm rounded-2xl shadow-xl border border-white/30 overflow-hidden relative min-h-[560px]">
            {/* Loading overlay - Absolute positioned to maintain layout stability */}
            {loading && (
              <div className="absolute inset-0 bg-white/40 backdrop-blur-[1px] flex items-center justify-center z-20">
                <div className="text-center">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#004990] mx-auto mb-4"></div>
                  <p className="text-gray-600">Chargement des réclamations...</p>
                </div>
              </div>
            )}

            {/* Error overlay - Absolute positioned to maintain layout stability */}
            {error && !loading && (
              <div className="absolute inset-0 bg-white/40 backdrop-blur-[1px] flex items-center justify-center z-20">
                <div className="text-center">
                  <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
                  <p className="text-gray-600 mb-4">{error}</p>
                  <button
                    onClick={handleRetry}
                    className="bg-[#004990] text-white px-4 py-2 rounded-lg hover:bg-[#0066CC] transition-colors flex items-center space-x-2 mx-auto"
                  >
                    <RefreshCw className="w-4 h-4" />
                    <span>Réessayer</span>
                  </button>
                </div>
              </div>
            )}

            {/* Filtering overlay - Shows during search debounce without layout shift */}
            {isFiltering && !loading && (
              <div className="absolute inset-0 bg-white/20 backdrop-blur-[0.5px] flex items-center justify-center z-10">
                <div className="text-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#004990] mx-auto mb-2"></div>
                  <p className="text-gray-600 text-sm">Recherche en cours...</p>
                </div>
              </div>
            )}

            {/* Table - Always rendered to maintain layout stability, never unmounted */}
            <ClientComplaintsTable
              data={filteredReclamations}
              onViewReclamation={handleViewReclamation}
              isLoading={loading || isFiltering}
            />
          </div>
        </main>
      </div>

      {/* Reclamation Details Modal */}
      {showReclamationModal && selectedReclamation && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl max-w-7xl w-full mx-4 shadow-2xl max-h-[90vh] overflow-y-auto">
            {/* Premium Header */}
            <div 
              className="px-8 py-6 flex items-center justify-between relative overflow-hidden rounded-t-2xl"
              style={{
                background: 'linear-gradient(135deg, #003366 0%, #004B87 50%, #0066CC 100%)',
              }}
            >
              {/* Decorative elements with orange accents */}
              <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-orange-400 to-orange-500 opacity-10 rounded-full -translate-y-16 translate-x-16"></div>
              <div className="absolute bottom-0 left-0 w-24 h-24 bg-gradient-to-tr from-orange-300 to-orange-400 opacity-10 rounded-full translate-y-12 -translate-x-12"></div>
              <div className="absolute top-1/2 right-1/4 w-16 h-16 bg-orange-400 opacity-5 rounded-full animate-pulse"></div>
              
              <div className="flex items-center space-x-4 relative z-10">
                <div className="relative">
                  <img src={cihLogo} alt="CIH Logo" className="w-12 h-12 rounded-lg shadow-lg" />
                  <div className="absolute -top-1 -right-1 w-4 h-4 bg-gradient-to-br from-orange-400 to-orange-500 rounded-full animate-pulse"></div>
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-white flex items-center">
                    Fiche Détaillée de Réclamation
                    <span className="ml-2 w-2 h-2 bg-orange-400 rounded-full animate-pulse"></span>
                  </h2>
                  <p className="text-blue-100 text-sm mt-1 flex items-center">
                    CIH Bank - Gestion des réclamations
                    <span className="ml-2 px-2 py-0.5 bg-orange-400 bg-opacity-20 text-orange-200 text-xs rounded-full font-medium">Premium</span>
                  </p>
                </div>
              </div>
              
              <button
                onClick={() => setShowReclamationModal(false)}
                className="relative z-10 text-white/80 hover:text-white transition-colors duration-200"
              >
                <span className="sr-only">Fermer</span>
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Main Content */}
            <div className="p-8">
              {loading && (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#004990] mx-auto mb-4"></div>
                  <p className="text-gray-600">Chargement des détails...</p>
                </div>
              )}

              {selectedReclamation && (
                <div className="grid grid-cols-1 gap-8">
                  {/* Premium Complaint Details Card */}
                  <div className="xl:col-span-1">
                    <div 
                      className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
                      style={{
                        background: 'linear-gradient(135deg, #F7FAFE 0%, #FAFBFD 100%)',
                        boxShadow: '0 4px 16px rgba(0, 51, 102, 0.08)'
                      }}
                    >
                      <div className="flex items-center space-x-3 mb-6">
                        <div className="p-3 bg-gradient-to-br from-[#004B87] to-[#0066CC] rounded-xl shadow-lg">
                          <FileText className="w-6 h-6 text-white" />
                        </div>
                        <div>
                          <h3 className="text-xl font-bold text-[#003366]">Détails de la Réclamation</h3>
                          <p className="text-[#004B87] text-sm">Informations complètes</p>
                        </div>
                      </div>

                      <div className="space-y-6">
                        {/* Title */}
                        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
                          <div className="flex items-center mb-2">
                            <Tag className="w-5 h-5 text-[#004B87] mr-2" />
                            <span className="text-sm text-gray-600 font-medium">Titre de la réclamation</span>
                          </div>
                          <h4 className="text-xl font-bold text-[#1A1A1A]">
                            {selectedReclamation.tire || 'Sans titre'}
                          </h4>
                        </div>

                        {/* Status and Priority */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
                            <span className="text-sm text-gray-600 font-medium mb-3 block">État actuel</span>
                            <StatusBadge status={selectedReclamation.etat} />
                          </div>
                          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
                            <span className="text-sm text-gray-600 font-medium mb-3 block">Niveau de priorité</span>
                            <PriorityBadge priority={selectedReclamation.priorite} />
                          </div>
                        </div>

                        {/* Category and Date */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
                            <div className="flex items-center mb-2">
                              <Tag className="w-5 h-5 text-[#004B87] mr-2" />
                              <span className="text-sm text-gray-600 font-medium">Catégorie</span>
                            </div>
                            <p className="text-[#1A1A1A] font-semibold">
                              {selectedReclamation.categorie?.replace(/([A-Z])/g, ' $1').trim() || 'Non spécifiée'}
                            </p>
                          </div>
                          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
                            <div className="flex items-center mb-2">
                              <Calendar className="w-5 h-5 text-[#004B87] mr-2" />
                              <span className="text-sm text-gray-600 font-medium">Date de création</span>
                            </div>
                            <p className="text-[#1A1A1A] font-semibold">
                              {selectedReclamation.date ? new Date(selectedReclamation.date).toLocaleDateString('fr-FR') : 'N/A'}
                            </p>
                          </div>
                        </div>

                        {/* Description */}
                        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
                          <div className="flex items-center mb-3">
                            <Info className="w-5 h-5 text-[#004B87] mr-2" />
                            <span className="text-sm text-gray-600 font-medium">Description complète</span>
                          </div>
                          <div className="bg-gray-50 rounded-lg p-4">
                            <p className="text-[#1A1A1A] whitespace-pre-line">
                              {selectedReclamation.description || 'Aucune description disponible'}
                            </p>
                          </div>
                        </div>

                        {/* Attachments and Links */}
                        {(selectedReclamation.pieceJointe || selectedReclamation.lien) && (
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {selectedReclamation.pieceJointe && (
                              <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
                                <div className="flex items-center mb-2">
                                  <Paperclip className="w-5 h-5 text-[#004B87] mr-2" />
                                  <span className="text-sm text-gray-600 font-medium">Pièce jointe</span>
                                </div>
                                <a
                                  href={selectedReclamation.pieceJointe}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-[#004B87] hover:text-[#0066CC] inline-flex items-center gap-2 font-medium"
                                >
                                  <FileText className="w-4 h-4" /> Voir la pièce jointe
                                </a>
                              </div>
                            )}
                            {selectedReclamation.lien && (
                              <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
                                <div className="flex items-center mb-2">
                                  <svg className="w-5 h-5 text-[#004B87] mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.828 10.172a4 4 0 010 5.656l-2 2a4 4 0 11-5.656-5.656l1.172-1.172m8.485-3.314l1.172-1.172a4 4 0 10-5.656-5.656l-2 2a4 4 0 005.656 5.656" />
                                  </svg>
                                  <span className="text-sm text-gray-600 font-medium">Lien associé</span>
                                </div>
                                <a
                                  href={selectedReclamation.lien}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-[#004B87] hover:text-[#0066CC] break-all font-medium"
                                >
                                  {selectedReclamation.lien}
                                </a>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ActiveReclamations;
