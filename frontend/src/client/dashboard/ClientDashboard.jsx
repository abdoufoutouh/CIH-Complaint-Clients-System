import React, { useState, useEffect, useCallback } from 'react';
import { ReclamationForm } from '../../pages/SubmitReclamation.jsx';
import { useLocation } from 'react-router-dom';

import ClientSidebar from './components/ClientSidebar.jsx';
import ClientTopNavbar from './components/ClientTopNavbar.jsx';
import FicheReclamationModal from '../../agent/complaints/FicheReclamationModal.jsx';
import { 
  Plus, 
  Inbox, 
  Clock, 
  XCircle, 
  MessageCircle,
  Search,
  Filter,
  Download,
  Eye,
  AlertTriangle,
  Calendar,
  User,
  Settings,
  LogOut,
  ChevronDown,
  ChevronUp,
  Star,
  MessageSquare,
  File,
  Upload,
  HelpCircle,
  Bot,
  RefreshCw,
  FileText,
  CheckCircle,
  Bell,
  History,
  Archive
  
} from 'lucide-react';
import ChatbotAssistant from './components/ChatbotAssistant.jsx';
import MessageReplyModal from './components/MessageReplyModal.jsx';
import MessagesThread from './components/MessagesThread.jsx';
import { fetchActiveClientReclamations, fetchAllClientReclamations, fetchClientStatistics, fetchClientResponses, getUserIdFromToken } from '../../services/reclamationsClient.js';

const ClientDashboard = () => {
  // const navigate = useNavigate(); // no page navigation for new complaint; use modal instead
  const location = useLocation();

  // Get user info from localStorage
  const nom = localStorage.getItem('user_nom');
  const prenom = localStorage.getItem('user_prenom');
  const role = localStorage.getItem('user_role');
  const message = localStorage.getItem('user_message');

  // State management
  const [activeTab, setActiveTab] = useState('overview');
  const [showNewComplaintModal, setShowNewComplaintModal] = useState(false);
  const [showSpamWarning, setShowSpamWarning] = useState(false);
  const [lastComplaintTime, setLastComplaintTime] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');

  // API Data States
  const [complaints, setComplaints] = useState([]);
  const [historyComplaints, setHistoryComplaints] = useState([]);
  const [statistics, setStatistics] = useState({
    totalComplaints: 0,
    activeComplaints: 0,
    resolvedComplaints: 0,
    unreadMessages: 0
  });
  const [historyStatistics, setHistoryStatistics] = useState({
    total: 0,
    resolved: 0,
    refused: 0
  });
  const [loading, setLoading] = useState(true);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [error, setError] = useState(null);
  const [historyError, setHistoryError] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [historyPage, setHistoryPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [historyTotalPages, setHistoryTotalPages] = useState(1);

  // Modal States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedComplaintData, setSelectedComplaintData] = useState(null);

  // Inbox messages (dynamic: includes refusal messages derived from refused complaints)
  const [inboxMessages, setInboxMessages] = useState([]);
  // Response detail modal
  const [isResponseModalOpen, setIsResponseModalOpen] = useState(false);
  const [responseDetail, setResponseDetail] = useState(null);
  // Messaging feature states (client)
  const [isReplyOpen, setIsReplyOpen] = useState(false);
  const [replyReclamationId, setReplyReclamationId] = useState(null);
  const [openThreadFor, setOpenThreadFor] = useState(null);

  // Fetch history data from API
  const fetchHistoryData = useCallback(async (page = 1) => {
    try {
      setHistoryLoading(true);
      setHistoryError(null);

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
      setHistoryError('Impossible de charger l\'historique des réclamations. Veuillez réessayer.');
    } finally {
      setHistoryLoading(false);
    }
  }, []);

  // Fetch data from API
  const fetchDashboardData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      const clientId = getUserIdFromToken();
      if (!clientId) {
        throw new Error('Client ID not found');
      }

      // Fetch statistics
      const stats = await fetchClientStatistics(clientId);
      setStatistics(stats);

      // Fetch active reclamations only (EN_ATTENTE and EN_COURS)
      const reclamationsResult = await fetchActiveClientReclamations({
        clientId,
        page: currentPage,
        size: 10
      });
      
      setComplaints(reclamationsResult.data);
      
      // Get read responses from localStorage
      const readResponses = JSON.parse(localStorage.getItem('readResponses') || '{}');
      
      // Fetch unread responses from the server
      console.log('Fetching responses for client:', clientId);
      const responses = await fetchClientResponses(clientId, false);
      console.log('Raw responses from API:', responses);
      
      // Update unread count based on server response
      setStatistics(prev => ({
        ...prev,
        unreadMessages: responses.length
      }));
      setTotalPages(reclamationsResult.totalPages);

      // Build dynamic inbox messages from refused complaints + responses
      try {
        const allRes = await fetchAllClientReclamations({ clientId, page: 1, size: 200 });
        const allComplaints = allRes.data || [];
        console.log('All complaints:', allComplaints);
        const refused = allComplaints.filter(c => (c.etat || '').toUpperCase() === 'REFUSER');
        
        // Create refusal messages for refused complaints
        const refusalMessages = refused.map((c) => ({
          id: `refusal-${c.id}`,
          from: 'Agent CIH',
          subject: 'Réponse à votre réclamation',
          message: `Votre réclamation "${c.titre || 'sans titre'}" a été refusée.`,
          date: c.date || new Date().toISOString(),
          isRead: false,
          type: 'refusal',
          complaintId: c.id,
          status: 'REFUSER'
        }));

        console.log('Responses from server:', responses);
        
        // Map responses to inbox message format
        const responseMessages = responses.map((r) => {
          const complaint = allComplaints.find(c => c.id === r.reclamationId);
          const status = complaint?.etat?.toUpperCase() || 'RESOLUE';
          const isEnCours = status === 'EN_COURS';
          
          console.log('Processing response:', { 
            response: r, 
            complaint, 
            status, 
            isEnCours 
          });
          
          return {
            id: `response-${r.id || r.reclamationId}-${new Date().getTime()}`,
            from: 'Agent CIH',
            subject: isEnCours 
              ? (r.subject || 'Mise à jour de votre réclamation')
              : (r.subject || 'Réponse à votre réclamation'),
            message: r.description || (isEnCours 
              ? 'Votre réclamation est en cours de traitement.'
              : 'Vous avez reçu une réponse à votre réclamation.'),
            date: r.updatedAt || new Date().toISOString(),
            isRead: r.isRead || false,
            type: 'response',
            complaintId: r.reclamationId,
            reclamationId: r.reclamationId,
            status: status,
            attachment: r.attachmentUrl ? {
              url: r.attachmentUrl,
              name: r.attachmentFileName || 'piece_jointe.pdf'
            } : null
          };
        });

        // Combine and sort by date (newest first)
        const combined = [...refusalMessages, ...responseMessages].sort((a, b) => 
          new Date(b.date) - new Date(a.date)
        );

        console.log('Final combined inbox messages:', combined);
        setInboxMessages(combined);
        // Update unread counter in statistics (non-blocking)
        setStatistics(prev => ({
          ...prev,
          unreadMessages: combined.filter(m => !m.isRead).length
        }));
      } catch (e) {
        // Non-blocking if building inbox fails
        setInboxMessages([]);
        setStatistics((prev) => ({ ...prev, unreadMessages: 0 }));
      }
      
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
      setError('Erreur lors du chargement des données. Veuillez réessayer.');
    } finally {
      setLoading(false);
    }
  }, [currentPage]);

  // Load data on component mount
  useEffect(() => {
    fetchDashboardData();
  }, [currentPage, fetchDashboardData]);

  // Handle navigation state changes from sidebar
  useEffect(() => {
    if (location.state?.activeTab) {
      setActiveTab(location.state.activeTab);
      // Clear the state to prevent it from persisting
      window.history.replaceState({}, document.title);
    }
  }, [location.state]);

  // Fetch history data when history tab is active
  useEffect(() => {
    if (activeTab === 'history') {
      fetchHistoryData(historyPage);
    }
  }, [activeTab, historyPage, fetchHistoryData]);

  // Anti-spam logic
  const handleNewComplaint = () => {
    setShowNewComplaintModal(true);
  };

  // Inbox: response detail handlers
  const openResponseDetail = (msg) => {
    setResponseDetail(msg);
    setIsResponseModalOpen(true);
  };
  const closeResponseDetail = () => {
    setIsResponseModalOpen(false);
    setResponseDetail(null);
  };
  const markResponseAsSeen = async () => {
    if (!responseDetail) {
      console.log('No responseDetail, returning');
      return;
    }
    
    try {
      const clientId = getUserIdFromToken();
      if (!clientId) {
        console.error('Client ID not found');
        return;
      }

      const reclamationId = responseDetail.reclamationId ?? responseDetail.complaintId;
      if (reclamationId == null) {
        console.error('Missing reclamationId on responseDetail:', responseDetail);
        alert("Identifiant de réclamation manquant pour marquer comme vu.");
        return;
      }

      // Call backend API to mark response as read
      const response = await fetch(`http://localhost:8080/api/clients/${clientId}/reclamations/${reclamationId}/response/read`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('jwt_token')}`
        }
      });

      if (!response.ok) {
        if (response.status === 404) {
          console.warn('Mark as read returned 404 (response not found). Treating as already handled.', {
            clientId,
            reclamationId,
            responseDetail
          });
          // Refresh anyway and close modal
          await fetchDashboardData();
          closeResponseDetail();
          alert("La réponse est introuvable ou déjà marquée comme lue.");
          return;
        }
        throw new Error('Failed to mark response as read');
      }
      
      // Refresh the dashboard data to get the latest state from the server
      await fetchDashboardData();
      
      // Close the response detail modal
      closeResponseDetail();
      
    } catch (error) {
      console.error('Error marking response as read:', error);
      // Show error message to user
      alert('Une erreur est survenue lors du marquage de la réponse comme lue. Veuillez réessayer.');
    }
  };
  const handleDownloadAttachment = (url) => {
    if (!url) return;
    window.open(url, '_blank');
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
    <div className="flex min-h-screen w-full bg-gradient-to-br from-slate-50 via-blue-50/30 to-orange-50/20 relative">
      {/* CIH Watermark Background */}
      <div className="absolute inset-0 opacity-[0.02] pointer-events-none">
        <div className="absolute top-1/4 left-1/4 text-[#004990] text-9xl font-bold transform -rotate-12">CIH</div>
        <div className="absolute bottom-1/4 right-1/4 text-[#004990] text-9xl font-bold transform rotate-12">BANK</div>
      </div>
      
      <ClientSidebar onNewComplaint={handleNewComplaint} />
      <div className="flex-1 flex flex-col overflow-hidden relative z-10">
        <ClientTopNavbar />
        <main className="flex-1 overflow-y-auto p-5 md:p-8">
                     {/* Header */}
           <div className="flex justify-between items-center mb-8">
             <div>
               <h1 className="text-2xl font-bold text-gray-900">Dashboard Client CIH</h1>
               <p className="text-gray-600 mt-1">Bienvenue, {prenom} {nom}</p>
             </div>
           </div>

          {/* Quick Actions Section */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            {/* Ajouter une Réclamation */}
            <div className="group relative overflow-hidden rounded-2xl p-6 bg-gradient-to-br from-[#004e9e] via-[#1976d2] to-[#60a5fa] shadow-lg border border-blue-100/60 transition-all duration-500 hover:shadow-2xl hover:scale-[1.02] cursor-pointer"
                 onClick={handleNewComplaint}>
              <div className="absolute -top-6 -right-6 w-24 h-24 rounded-full bg-blue-200/30 opacity-40 group-hover:opacity-60 transition-all duration-700" />
              <div className="relative z-10 flex items-center space-x-4">
                <div className="p-3 rounded-xl bg-gradient-to-br from-blue-100 to-blue-50 shadow-md">
                  <Plus className="w-7 h-7 text-[#004e9e]" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-blue-100/90 mb-1">Ajouter une Réclamation</p>
                  <p className="text-white/80 text-xs">Nouvelle demande</p>
                </div>
              </div>
            </div>

            {/* Boîte de Réception */}
            <div className="group relative overflow-hidden rounded-2xl p-6 bg-gradient-to-br from-[#0e7c4d] via-[#34d399] to-[#a7f3d0] shadow-lg border border-green-100/60 transition-all duration-500 hover:shadow-2xl hover:scale-[1.02] cursor-pointer"
                 onClick={() => setActiveTab('inbox')}>
              <div className="absolute -top-6 -right-6 w-24 h-24 rounded-full bg-green-200/30 opacity-40 group-hover:opacity-60 transition-all duration-700" />
              <div className="relative z-10 flex items-center space-x-4">
                <div className="p-3 rounded-xl bg-gradient-to-br from-green-100 to-green-50 shadow-md relative">
                  <Inbox className="w-7 h-7 text-[#0e7c4d]" />
                  {statistics.unreadMessages > 0 && (
                    <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full text-xs text-white flex items-center justify-center font-bold">
                      {statistics.unreadMessages}
                    </span>
                  )}
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-green-100/90 mb-1">Boîte de Réception</p>
                  <p className="text-white/80 text-xs">{statistics.unreadMessages} nouveau(x)</p>
                </div>
              </div>
            </div>

            {/* Chatbot Assistant */}
            <div className="group relative overflow-hidden rounded-2xl p-6 bg-gradient-to-br from-[#6d28d9] via-[#a78bfa] to-[#f3e8ff] shadow-lg border border-purple-100/60 transition-all duration-500 hover:shadow-2xl hover:scale-[1.02] cursor-pointer">
              <div className="absolute -top-6 -right-6 w-24 h-24 rounded-full bg-purple-200/30 opacity-40 group-hover:opacity-60 transition-all duration-700" />
              <div className="relative z-10 flex items-center space-x-4">
                <div className="p-3 rounded-xl bg-gradient-to-br from-purple-100 to-purple-50 shadow-md">
                  <Bot className="w-7 h-7 text-[#6d28d9]" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-purple-100/90 mb-1">Assistant IA</p>
                  <p className="text-white/80 text-xs">Aide rapide</p>
                </div>
              </div>
            </div>

            {/* Documents */}
            <div className="group relative overflow-hidden rounded-2xl p-6 bg-gradient-to-br from-[#dc2626] via-[#ef4444] to-[#fecaca] shadow-lg border border-red-100/60 transition-all duration-500 hover:shadow-2xl hover:scale-[1.02] cursor-pointer">
              <div className="absolute -top-6 -right-6 w-24 h-24 rounded-full bg-red-200/30 opacity-40 group-hover:opacity-60 transition-all duration-700" />
              <div className="relative z-10 flex items-center space-x-4">
                <div className="p-3 rounded-xl bg-gradient-to-br from-red-100 to-red-50 shadow-md">
                  <File className="w-7 h-7 text-[#dc2626]" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-red-100/90 mb-1">Documents</p>
                  <p className="text-white/80 text-xs">Gérer mes fichiers</p>
                </div>
              </div>
            </div>
          </div>

          {/* Statistics Cards - removed per request */}

          {/* Main Content Tabs */}
          <div className="bg-white/95 backdrop-blur-sm rounded-2xl shadow-xl border border-white/30 overflow-hidden">
            {/* Tab Navigation */}
            <div className="bg-gradient-to-r from-[#004990] to-[#0066CC] px-6 py-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-6">
                  <button
                    onClick={() => setActiveTab('overview')}
                    className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 ${
                      activeTab === 'overview'
                        ? 'bg-white/20 text-white shadow-lg'
                        : 'text-blue-100 hover:bg-white/10'
                    }`}
                  >
                    Vue d'ensemble
                  </button>
                                     <button
                     onClick={() => setActiveTab('complaints')}
                     className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 ${
                       activeTab === 'complaints'
                         ? 'bg-white/20 text-white shadow-lg'
                         : 'text-blue-100 hover:bg-white/10'
                     }`}
                   >
                     Mes Réclamations Actives
                   </button>
                  <button
                    onClick={() => setActiveTab('inbox')}
                    className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 relative ${
                      activeTab === 'inbox'
                        ? 'bg-white/20 text-white shadow-lg'
                        : 'text-blue-100 hover:bg-white/10'
                    }`}
                  >
                    Boîte de Réception
                    {statistics.unreadMessages > 0 && (
                      <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full text-xs text-white flex items-center justify-center font-bold">
                        {statistics.unreadMessages}
                      </span>
                    )}
                  </button>
                  <button
                    onClick={() => setActiveTab('history')}
                    className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 ${activeTab === 'history'
                      ? 'bg-white/20 text-white shadow-lg'
                      : 'text-blue-100 hover:bg-white/10'
                    }`}
                  >
                    Historique
                  </button>
                  <button
                    onClick={() => setActiveTab('chatbot')}
                    className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 ${activeTab === 'chatbot'
                      ? 'bg-white/20 text-white shadow-lg'
                      : 'text-blue-100 hover:bg-white/10'
                    }`}
                  >
                    Assistant IA
                  </button>
                  <button
                    onClick={() => setActiveTab('help')}
                    className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 ${activeTab === 'help'
                      ? 'bg-white/20 text-white shadow-lg'
                      : 'text-blue-100 hover:bg-white/10'
                    }`}
                  >
                    Aide
                  </button>
                </div>
              </div>
            </div>

            {/* Tab Content */}
            <div className="p-6">
            {activeTab === 'overview' && (
  <div className="space-y-6">
    <h3 className="text-xl font-bold text-gray-900 mb-4">Vue d'ensemble</h3>

    {loading ? (
      <LoadingSpinner />
    ) : error ? (
      <ErrorMessage message={error} onRetry={fetchDashboardData} />
    ) : (
      <>
        {/* Recent Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <Clock className="w-5 h-5 text-[#004990] mr-2" />
              Réclamations Actives Récentes
            </h4>
            <div className="space-y-3">
              {complaints.slice(0, 3).map((complaint) => (
                <div
                  key={complaint.id}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                >
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">
                      {complaint.titre || complaint.tire || complaint.title || 'Sans titre'}
                    </p>
                    <p className="text-sm text-gray-600">
                      {complaint.categorie || 'Non spécifiée'}
                    </p>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => handleViewReclamation(complaint)}
                      className="text-[#004990] hover:text-[#0066CC] p-1.5 rounded-full hover:bg-blue-50 transition-colors duration-200"
                      title="Voir les détails"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                  </div>
                </div>

              ))}
            </div>
          </div>
        </div>

        </>
      )}
    </div>
  )}

  {activeTab === 'complaints' && (
    <div className="space-y-6">
      <h3 className="text-xl font-bold text-gray-900">Mes Réclamations Actives</h3>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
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
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <div className="text-sm text-gray-700">Page {currentPage} sur {totalPages}</div>
          <div className="flex space-x-2">
            <button
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className={`px-3 py-1 rounded border ${currentPage === 1 ? 'bg-gray-100 text-gray-400 cursor-not-allowed' : 'bg-white text-gray-700 hover:bg-gray-50'}`}
            >
              Précédent
            </button>
            <button
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className={`px-3 py-1 rounded border ${currentPage === totalPages ? 'bg-gray-100 text-gray-400 cursor-not-allowed' : 'bg-white text-gray-700 hover:bg-gray-50'}`}
            >
              Suivant
            </button>
          </div>
        </div>
      )}
    </div>
  )}
      {activeTab === 'inbox' && (
                <div className="space-y-6">
                  <h3 className="text-xl font-bold text-gray-900">Boîte de Réception</h3>
                  
                  {inboxMessages.length === 0 ? (
                    <div className="text-center py-20 bg-white rounded-xl border border-gray-100">
                      <div className="w-20 h-20 mx-auto mb-6 bg-gray-50 rounded-full flex items-center justify-center">
                        <Inbox className="w-10 h-10 text-gray-300" />
                      </div>
                      <h4 className="text-lg font-semibold text-gray-900 mb-2">Aucun message pour le moment</h4>
                      <p className="text-gray-500 max-w-sm mx-auto leading-relaxed">
                        Dès qu'un agent répond à votre réclamation, le message apparaîtra ici.
                      </p>
                    </div>
                  ) : (
                  <div className="space-y-4">
                    {inboxMessages.map((message) => (
                      <div
                        key={message.id}
                        className={`bg-white rounded-xl p-6 shadow-sm border border-gray-100 ${
                          message.type === 'response'
                            ? message.complaintStatus === 'EN_COURS'
                              ? 'border-l-4 border-l-blue-500'
                              : 'border-l-4 border-l-green-500'
                            : message.isUnread
                              ? 'border-l-4 border-l-red-500'
                              : ''
                        }`}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center space-x-3 mb-2">
                              <h4 className="text-lg font-semibold text-gray-900">{message.subject}</h4>
                              {message.type === 'response' ? (
                                message.complaintStatus === 'EN_COURS' ? (
                                  <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs font-medium rounded-full">
                                    En cours
                                  </span>
                                ) : (
                                  <span className="px-2 py-1 bg-green-100 text-green-800 text-xs font-medium rounded-full">
                                    Réponse
                                  </span>
                                )
                              ) : (
                                message.isUnread && (
                                  <span className="px-2 py-1 bg-red-100 text-red-800 text-xs font-medium rounded-full">
                                    Refus
                                  </span>
                                )
                              )}
                            </div>
                            <p className="text-sm text-gray-600 mb-2">De: {message.from}</p>
                            <p className="text-gray-900 mb-3">{message.message}</p>
                            <div className="flex items-center justify-between">
                              <span className="text-sm text-gray-500">
                                {new Date(message.date).toLocaleDateString('fr-FR')}
                              </span>
                              <div className="flex items-center space-x-2">
                                {message.hasAttachment && (
                                  <button
                                    onClick={() => handleDownloadAttachment(message.attachmentUrl)}
                                    className={`p-1 ${
                                      message.type === 'response' 
                                        ? message.complaintStatus === 'EN_COURS'
                                          ? 'text-blue-600 hover:text-blue-700'
                                          : 'text-green-600 hover:text-green-700'
                                        : 'text-red-600 hover:text-red-700'
                                    }`}
                                    title={message.attachmentFileName || 'Télécharger la pièce jointe'}
                                  >
                                    <Download className="w-4 h-4" />
                                  </button>
                                )}
                                {message.type === 'response' && (
                                  <button
                                    onClick={() => openResponseDetail(message)}
                                    className={`p-1 ${
                                      message.complaintStatus === 'EN_COURS'
                                        ? 'text-blue-600 hover:text-blue-700'
                                        : 'text-green-600 hover:text-green-700'
                                    }`}
                                    title="Voir la réponse"
                                  >
                                    <Eye className="w-4 h-4" />
                                  </button>
                                )}
                                {/* Reply action for EN_COURS or ACCEPTER */}
                                {message.type === 'response' && (message.status === 'EN_COURS' || message.status === 'ACCEPTER') && (
                                  <button
                                    onClick={() => { setReplyReclamationId(message.reclamationId || message.complaintId); setIsReplyOpen(true); }}
                                    className="px-2 py-1 text-xs rounded-lg bg-[#004990] text-white hover:bg-[#0066CC]"
                                    title="Répondre"
                                  >
                                    Répondre
                                  </button>
                                )}
                                {/* Voir tout -> open thread */}
                                {message.type === 'response' && (
                                  <button
                                    onClick={() => setOpenThreadFor(prev => (prev === (message.reclamationId || message.complaintId) ? null : (message.reclamationId || message.complaintId)))}
                                    className="px-2 py-1 text-xs rounded-lg border border-gray-200 text-gray-700 hover:bg-gray-50"
                                    title="Voir toute la conversation"
                                  >
                                    Voir tout
                                  </button>
                                )}
                              </div>
                            </div>
                            {/* Thread viewer */}
                            {openThreadFor === (message.reclamationId || message.complaintId) && (
                              <div className="mt-3 border-t pt-3">
                                <MessagesThread
                                  reclamationId={message.reclamationId || message.complaintId}
                                  role={'CLIENT'}
                                  actorId={getUserIdFromToken()}
                                />
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                  )}
                </div>
              )}

              {activeTab === 'history' && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-xl font-bold text-gray-900">Historique des Réclamations</h3>
                      <p className="text-sm text-gray-600 mt-1">Consultez l'historique de vos réclamations résolues et refusées</p>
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

                  {historyLoading ? (
                    <LoadingSpinner />
                  ) : historyError ? (
                    <ErrorMessage message={historyError} onRetry={() => fetchHistoryData(historyPage)} />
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
                </div>
              )}

              {activeTab === 'chatbot' && (
                <div className="space-y-6">
                  <h3 className="text-xl font-bold text-gray-900">Assistant IA CIH Bank</h3>
                  <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                    <div className="text-center py-8">
                      <Bot className="w-16 h-16 text-[#004990] mx-auto mb-4" />
                      <h4 className="text-lg font-semibold text-gray-900 mb-2">Assistant Virtuel</h4>
                      <p className="text-gray-600 mb-4">
                        Notre assistant IA est disponible pour vous aider 24h/24 et 7j/7
                      </p>
                      <p className="text-sm text-gray-500">
                        L'assistant est accessible via le bouton flottant en bas à droite de votre écran
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'help' && (
                <div className="space-y-6">
                  <h3 className="text-xl font-bold text-gray-900">Centre d'Aide CIH Bank</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                      <HelpCircle className="w-8 h-8 text-[#004990] mb-4" />
                      <h4 className="text-lg font-semibold text-gray-900 mb-2">Comment créer une réclamation ?</h4>
                      <p className="text-gray-600 text-sm">
                        1. Cliquez sur "Ajouter Réclamation" dans la barre latérale<br/>
                        2. Remplissez le formulaire avec vos informations<br/>
                        3. Soumettez votre demande
                      </p>
                    </div>
                    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                      <MessageSquare className="w-8 h-8 text-[#004990] mb-4" />
                      <h4 className="text-lg font-semibold text-gray-900 mb-2">Suivre vos réclamations</h4>
                      <p className="text-gray-600 text-sm">
                        Consultez l'onglet "Mes Réclamations Actives" pour voir le statut de vos demandes en cours
                      </p>
                    </div>
                    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                      <Inbox className="w-8 h-8 text-[#004990] mb-4" />
                      <h4 className="text-lg font-semibold text-gray-900 mb-2">Boîte de réception</h4>
                      <p className="text-gray-600 text-sm">
                        Recevez les réponses et mises à jour de vos réclamations dans votre boîte de réception
                      </p>
                    </div>
                    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                      <History className="w-8 h-8 text-[#004990] mb-4" />
                      <h4 className="text-lg font-semibold text-gray-900 mb-2">Historique</h4>
                      <p className="text-gray-600 text-sm">
                        Consultez l'historique de toutes vos réclamations résolues et refusées
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          
          </div>

          {/* New Complaint Modal */}
          {showNewComplaintModal && (
            <div className="fixed inset-0 z-50">
              {/* Backdrop with blur */}
              <div
                className="absolute inset-0 bg-black/40 backdrop-blur-sm"
                onClick={() => setShowNewComplaintModal(false)}
              />
              {/* Modal */}
              <div className="relative z-10 flex min-h-full items-center justify-center p-4">
                <div className="w-full max-w-2xl rounded-2xl bg-white/90 backdrop-blur-md shadow-2xl border border-white/40 overflow-hidden">
                  {/* Header */}
                  <div className="flex items-center justify-between px-6 py-4 bg-gradient-to-r from-[#004990] to-[#0066CC] text-white">
                    <h3 className="text-lg font-semibold">Nouvelle Réclamation</h3>
                    <button
                      onClick={() => setShowNewComplaintModal(false)}
                      className="text-white/80 hover:text-white"
                      aria-label="Fermer"
                    >
                      <XCircle className="w-6 h-6" />
                    </button>
                  </div>
                  {/* Body */}
                  <div className="px-6 py-5 max-h-[78vh] overflow-y-auto">
                    <ReclamationForm
                      compact
                      onSuccess={() => setShowNewComplaintModal(false)}
                      onCancel={() => setShowNewComplaintModal(false)}
                    />
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
      
      {/* Chatbot Assistant */}
      <ChatbotAssistant />

      {/* Modal de détail de réclamation */}
      <FicheReclamationModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        complaintData={selectedComplaintData}
        isClientView={true}
      />

      {/* Modal de détail de réponse (Boîte de Réception) */}
      {isResponseModalOpen && responseDetail && (
        <div 
          className="fixed inset-0 z-[9999] flex items-center justify-center p-4"
          style={{
            backgroundColor: 'rgba(0, 0, 0, 0.4)',
            backdropFilter: 'blur(8px)',
            WebkitBackdropFilter: 'blur(8px)'
          }}
          onClick={closeResponseDetail}
        >
          {/* Modal */}
          <div className="relative z-10 w-full max-w-2xl">
            <div className={`w-full max-h-[90vh] flex flex-col bg-white/95 backdrop-blur-md shadow-2xl border overflow-hidden rounded-2xl ${
              responseDetail.complaintStatus === 'EN_COURS' 
                ? 'border-blue-200/60' 
                : 'border-green-200/60'
            }`}>
              {/* Header */}
              <div className={`flex items-center justify-between px-6 py-4 text-white ${
                responseDetail.complaintStatus === 'EN_COURS'
                  ? 'bg-gradient-to-r from-blue-600 to-blue-500'
                  : 'bg-gradient-to-r from-green-600 to-green-500'
              }`}>
                <h3 className="text-lg font-semibold">Détail de la Réponse</h3>
                <button onClick={closeResponseDetail} className="text-white/90 hover:text-white" aria-label="Fermer">
                  <XCircle className="w-6 h-6" />
                </button>
              </div>
              {/* Body */}
              <div className="px-6 py-5 space-y-4 overflow-y-auto max-h-[calc(90vh-120px)]">
                <div>
                  <p className="text-sm text-gray-500">Sujet</p>
                  <p className="text-lg font-semibold text-gray-900">{responseDetail.subject}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Titre de la réclamation</p>
                  <p className="text-gray-900">{responseDetail.reclamationTitle || 'Sans titre'}</p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-500">Réclamation</p>
                    <p className="text-gray-900">#{responseDetail.reclamationId ?? responseDetail.complaintId}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Date</p>
                    <p className="text-gray-900">{new Date(responseDetail.date).toLocaleString('fr-FR')}</p>
                  </div>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Message</p>
                  <div className={`mt-1 p-4 rounded-lg border text-gray-900 ${
                    responseDetail.complaintStatus === 'EN_COURS'
                      ? 'bg-blue-50 border-blue-100'
                      : 'bg-green-50 border-green-100'
                  }`}>
                    {responseDetail.message}
                  </div>
                </div>
                {responseDetail.hasAttachment && responseDetail.attachmentUrl && (
                  <div className="flex items-center justify-between p-3 rounded-lg bg-gray-50 border border-gray-200">
                    <div>
                      <p className="text-sm text-gray-600">Pièce jointe</p>
                      <p className="text-gray-900 text-sm font-medium">{responseDetail.attachmentFileName || 'document'}</p>
                    </div>
                    <button
                      onClick={() => handleDownloadAttachment(responseDetail.attachmentUrl)}
                      className={`inline-flex items-center gap-2 px-3 py-2 rounded-lg text-white text-sm ${
                        responseDetail.complaintStatus === 'EN_COURS'
                          ? 'bg-blue-600 hover:bg-blue-700'
                          : 'bg-green-600 hover:bg-green-700'
                      }`}
                    >
                      <Download className="w-4 h-4" /> Télécharger
                    </button>
                  </div>
                )}
                <div className="flex items-center justify-end pt-2">
                  {responseDetail.complaintStatus !== 'EN_COURS' && (
                    <button
                      onClick={markResponseAsSeen}
                      className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-white text-sm font-medium shadow-sm ${
                        'bg-green-600 hover:bg-green-700'
                      }`}
                    >
                      Marquer comme vu
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* Reply Modal (client) */}
      <MessageReplyModal
        isOpen={isReplyOpen}
        onClose={() => setIsReplyOpen(false)}
        reclamationId={replyReclamationId}
        role={'CLIENT'}
        actorId={getUserIdFromToken()}
        onSent={() => {
          alert('Message envoyé.');
        }}
      />
    </div>
  );
};

export default ClientDashboard;