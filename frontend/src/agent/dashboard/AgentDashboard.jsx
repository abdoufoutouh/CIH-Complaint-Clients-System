import React, { useState, useEffect, useCallback } from 'react';
import Sidebar from '../../components/layout/Sidebar.jsx';
import TopNavbar from '../../components/layout/TopNavbar.jsx';
import ComplaintsTable from '../complaints/ComplaintsTable.jsx';
import FiltersBar from '../complaints/FiltersBar.jsx';
import FicheReclamationModal from '../complaints/FicheReclamationModal.jsx';
import asset1 from '../../assets/asset1.png';
import axios from 'axios';
import StatsCard from './StatsCard';

const imageCards = [
  { id: 1, src: asset1 },
  { id: 2, src: asset1 },
  { id: 3, src: asset1 },
];

// Removed static tableData, switching to dynamic ComplaintsTable

const priorityColors = {
  high: 'bg-blue-500',
  medium: 'bg-yellow-400',
  low: 'bg-gray-400',
  urgent: 'bg-red-500',
};

const statusColors = {
  new: 'bg-blue-400',
  assigned: 'bg-yellow-400',
  'in progress': 'bg-blue-500',
  'pending info': 'bg-orange-400',
  resolved: 'bg-green-500',
  closed: 'bg-gray-400',
};

const cihBlue = "#004e9e";
const cihOrange = "#ff7f32";
const cihGreen = "#00b388";

// SVG overlay for creative effect (optional)
const gridOverlay = `
<svg width="100%" height="100%" viewBox="0 0 400 220" fill="none" xmlns="http://www.w3.org/2000/svg">
  <circle cx="320" cy="60" r="36" fill="#fff" fill-opacity="0.08"/>
  <circle cx="80" cy="180" r="28" fill="#fff" fill-opacity="0.06"/>
  <rect x="0" y="0" width="400" height="220" fill="url(#paint0_linear)" fill-opacity="0.03"/>
  <defs>
    <linearGradient id="paint0_linear" x1="0" y1="0" x2="400" y2="220" gradientUnits="userSpaceOnUse">
      <stop stop-color="#fff"/>
      <stop offset="1" stop-color="#fff" stop-opacity="0"/>
    </linearGradient>
  </defs>
</svg>
`;

const AgentDashboard = () => {
  const [complaints, setComplaints] = useState([]);
  const [filteredComplaints, setFilteredComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState({
    activeComplaints: 0,
    resolvedComplaints: 0,
    resolutionRate: 0
  });
  const [filters, setFilters] = useState({
    search: '',
    etat: '',
    priorite: '',
    categorie: ''
  });

    // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedComplaintData, setSelectedComplaintData] = useState(null);

  // Helper: check if a date corresponds to today (yyyy-mm-dd)
  const isSameDay = (dateLike, referenceDate = new Date()) => {
    if (!dateLike) return false;
    const d = new Date(dateLike);
    if (isNaN(d)) return false;
    const dayStr = d.toISOString().split('T')[0];
    const refStr = new Date(referenceDate).toISOString().split('T')[0];
    return dayStr === refStr;
  };

  // Calculate statistics (overall):
  // - Active: EN_COURS or EN_ATTENTE (tolerate variants)
  // - Resolved: RESOLUE (tolerate accented variant)
  // - Rate: resolved / total complaints assigned to the agent
  const calculateStats = useCallback((complaintsData) => {
    const normalize = (value) => (value || '').toString().trim().toUpperCase().replace('É', 'E');

    const total = Array.isArray(complaintsData) ? complaintsData.length : 0;

    const active = (complaintsData || []).filter((c) => {
      const etat = normalize(c.etat);
      return etat === 'EN_COURS' || etat === 'EN ATTENTE' || etat === 'EN_ATTENTE';
    }).length;

    const resolved = (complaintsData || []).filter((c) => {
      const etat = normalize(c.etat);
      return etat === 'RESOLUE';
    }).length;

    const resolutionRate = total > 0 ? Math.round((resolved / total) * 100) : 0;

    setStats({
      activeComplaints: active,
      resolvedComplaints: resolved,
      resolutionRate,
    });
  }, []);

  useEffect(() => {
    const fetchComplaints = async () => {
      try {
        const token = localStorage.getItem('jwt_token');
        if (!token) {
          setError('Token d\'authentification manquant');
          setLoading(false);
          return;
        }

        // Extraire l'ID de l'utilisateur depuis le token JWT (sécurisé)
        let payload = {};
        try {
          const parts = token.split('.');
          if (parts.length >= 2) {
            payload = JSON.parse(atob(parts[1]));
          }
        } catch (e) {
          console.warn('Impossible de décoder le token JWT:', e);
        }
        console.log('Token payload complet:', payload);
        console.log('Tous les champs du payload:', Object.keys(payload || {}));

        let agentId = payload && payload.userId;
        console.log('Agent ID extrait du token (raw):', agentId);
        console.log('Type de agentId:', typeof agentId);

        // Convertir en nombre si c'est une chaîne
        if (agentId && typeof agentId === 'string') {
          agentId = parseInt(agentId, 10);
          console.log('Agent ID converti en nombre:', agentId);
        }

        if (!agentId || isNaN(agentId)) {
          console.warn('ID d\'agent non trouvé ou invalide dans le token, utilisation d\'un ID temporaire pour test');
          console.log('Payload complet pour debug:', JSON.stringify(payload, null, 2));
          // Utiliser un ID temporaire pour test
          agentId = 2; // Utiliser l'ID de agent2@gmail.com selon votre DB
        }

        console.log('Agent ID final utilisé:', agentId);

        const response = await axios.get(`http://localhost:8080/api/agents/reclamations/${agentId}`, {
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          // Add timeout to prevent hanging requests
          timeout: 10000
        });

        if (response.status === 200 && response.data) {
          console.log('Complaints data received:', response.data);
          const complaintsData = (Array.isArray(response.data) ? response.data : []).map(c => ({
            // Normaliser le titre afin d'éviter les erreurs d'accès
            ...c,
            titre: c.titre || c.tire || c.title || ''
          }));
          setComplaints(complaintsData);
          setFilteredComplaints(complaintsData); // Initialiser les données filtrées
          calculateStats(complaintsData); // Calculate stats when data is loaded
        } else {
          throw new Error('Invalid response format from server');
        }
      } catch (err) {
        console.error('Error fetching complaints:', {
          message: err.message,
          response: err.response?.data,
          status: err.response?.status
        });
        setError(`Failed to load complaints. ${err.response?.data?.message || err.message || 'Please check your backend connection.'}`);
      } finally {
        setLoading(false);
      }
    };

    fetchComplaints();
  }, [calculateStats]);

  // Set page title
  useEffect(() => {
    document.title = "Agent | Dashboard - CIH";
  }, []);

  // Fonction pour gérer les changements de filtres
  const handleFiltersChange = useCallback((newFilters) => {
    setFilters(newFilters);
  }, []);

  // Fonction pour filtrer les réclamations
  const filterComplaints = useCallback(async (filters) => {
    try {
      const token = localStorage.getItem('jwt_token');
      if (!token) {
        setError('Token d\'authentification manquant');
        return;
      }

      // Extraire l'ID de l'agent depuis le token
      const payload = JSON.parse(atob(token.split('.')[1]));
      let agentId = payload.userId;
      if (agentId && typeof agentId === 'string') {
        agentId = parseInt(agentId, 10);
      }
      if (!agentId || isNaN(agentId)) {
        agentId = 2; // ID temporaire pour test
      }

      // Construire les paramètres de requête
      const params = new URLSearchParams();
      if (filters.search) params.append('search', filters.search);
      
      // Always exclude 'Résolue' and 'REFUSER' status by default unless explicitly filtered by them
      if (filters.etat) {
        // Only include the status filter if it's not in the excluded statuses
        if (filters.etat === 'Résolue' || filters.etat === 'RESOLUE') {
          params.append('etat', 'Résolue');
        } else if (filters.etat === 'REFUSER' || filters.etat === 'refuser') {
          params.append('etat', 'REFUSER');
        } else {
          params.append('etat', filters.etat);
        }
      } else {
        // Exclude resolved and refused complaints by default in the main dashboard
        params.append('excludeEtat', 'Résolue');
        params.append('excludeEtat', 'RESOLUE');
        params.append('excludeEtat', 'REFUSER');
        params.append('excludeEtat', 'refuser');
      }
      
      if (filters.priorite) params.append('priorite', filters.priorite);
      if (filters.categorie) params.append('categorie', filters.categorie);

      const url = `http://localhost:8080/api/agents/reclamations/${agentId}/filter?${params.toString()}`;

      console.log('Fetching filtered complaints with URL:', url);

      const response = await axios.get(url, {
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        timeout: 10000
      });

      if (response.status === 200 && response.data) {
        console.log('Filtered complaints received:', response.data);
        // Apply additional client-side filtering to ensure no resolved/refused complaints slip through
        const filteredData = Array.isArray(response.data) 
          ? response.data.filter(complaint => {
              // If filtering by a specific status, only show that status
              if (filters.etat) {
                if (filters.etat === 'Résolue' || filters.etat === 'RESOLUE') {
                  return complaint.etat === 'Résolue' || complaint.etat === 'RESOLUE';
                } else if (filters.etat === 'REFUSER' || filters.etat === 'refuser') {
                  return complaint.etat === 'REFUSER' || complaint.etat === 'refuser';
                }
                return complaint.etat === filters.etat;
              }
              // Otherwise exclude resolved and refused complaints
              return !['Résolue', 'RESOLUE', 'REFUSER', 'refuser'].includes(complaint.etat);
            })
          : [];
        setFilteredComplaints(filteredData);
      } else {
        // Si l'API de filtrage n'est pas disponible, filtrer côté client
        console.warn('API de filtrage non disponible, filtrage côté client');
        filterComplaintsLocally(filters);
      }
    } catch (error) {
      console.error('Error fetching filtered complaints:', error);
      // En cas d'erreur, filtrer côté client
      filterComplaintsLocally(filters);
    }
  }, []);

  // Filtrage côté client en cas d'échec de l'API
  const filterComplaintsLocally = useCallback((filters) => {
    // Start with all complaints
    let filtered = [...complaints];

    // Apply status filter if explicitly set
    if (filters.etat) {
      // If specifically filtering for resolved, only show resolved
      if (filters.etat === 'Résolue' || filters.etat === 'RESOLUE') {
        filtered = filtered.filter(complaint => 
          complaint.etat === 'Résolue' || complaint.etat === 'RESOLUE'
        );
      } 
      // If specifically filtering for refused, only show refused
      else if (filters.etat === 'REFUSER' || filters.etat === 'refuser') {
        filtered = filtered.filter(complaint => 
          complaint.etat === 'REFUSER' || complaint.etat === 'refuser'
        );
      } 
      else {
        // For other status filters, exclude resolved and refused by default
        filtered = filtered.filter(complaint => 
          complaint.etat === filters.etat && 
          complaint.etat !== 'Résolue' && 
          complaint.etat !== 'RESOLUE' &&
          complaint.etat !== 'REFUSER' &&
          complaint.etat !== 'refuser'
        );
      }
    } else {
      // By default, exclude resolved and refused complaints in the main dashboard
      filtered = filtered.filter(complaint => 
        complaint.etat && 
        complaint.etat.toUpperCase() !== 'RÉSOLUE' && 
        complaint.etat.toUpperCase() !== 'RESOLUE' &&
        complaint.etat.toUpperCase() !== 'REFUSER'
      );
    }

    // Apply other filters
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      filtered = filtered.filter(complaint => {
        const titreValue = (complaint.titre || complaint.tire || '').toLowerCase();
        const descValue = (complaint.description || '').toLowerCase();
        return titreValue.includes(searchLower) || descValue.includes(searchLower);
      });
    }

    if (filters.priorite) {
      filtered = filtered.filter(complaint =>
        complaint.priorite === filters.priorite
      );
    }

    if (filters.categorie) {
      filtered = filtered.filter(complaint =>
        complaint.categorie === filters.categorie
      );
    }

    setFilteredComplaints(filtered);
  }, [complaints]);

  // Appliquer les filtres quand ils changent
  useEffect(() => {
    if (complaints.length > 0) {
      filterComplaints(filters);
    }
  }, [filters, complaints, filterComplaints]);

  // Handle view complaint modal
  const handleViewReclamation = useCallback((complaint) => {
    console.log('handleViewReclamation called with:', complaint);
    console.log('Complaint ID:', complaint.id);
    console.log('Complaint object keys:', Object.keys(complaint));
    
    if (!complaint || !complaint.id) {
      console.error('Invalid complaint object or missing ID:', complaint);
      return;
    }
    
    setSelectedComplaintData(complaint);
    setIsModalOpen(true);
  }, []);

  // Handle close modal
  const handleCloseModal = useCallback(() => {
    setIsModalOpen(false);
    setSelectedComplaintData(null);
  }, []);

  if (loading) {
    return (
        <div className="flex min-h-screen w-full bg-gradient-to-br from-slate-50 via-blue-50/30 to-orange-50/20">
          <Sidebar />
          <div className="flex-1 flex items-center justify-center">
            <div className="relative">
              <div className="animate-spin rounded-full h-16 w-16 border-4 border-[#004990]/20 border-t-[#FF6A00] shadow-lg"></div>
              <div className="absolute inset-0 animate-pulse rounded-full h-16 w-16 bg-gradient-to-r from-[#004990]/10 to-[#FF6A00]/10"></div>
            </div>
          </div>
        </div>
    );
  }

  if (error) {
    return (
        <div className="flex min-h-screen w-full bg-gradient-to-br from-slate-50 via-blue-50/30 to-orange-50/20">
          <Sidebar />
          <div className="flex-1 flex items-center justify-center">
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-8 shadow-xl border border-red-200/50 max-w-md mx-4">
              <div className="text-red-600 text-center">
                <div className="w-12 h-12 mx-auto mb-4 rounded-full bg-red-100 flex items-center justify-center">
                  <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">Erreur de Connexion</h3>
                <p className="text-sm text-gray-600">{error}</p>
              </div>
            </div>
          </div>
        </div>
    );
  }

  return (
      <div className="flex min-h-screen w-full bg-gradient-to-br from-slate-50 via-blue-50/30 to-orange-50/20 relative">
        {/* CIH Watermark Background */}
        <div className="absolute inset-0 opacity-[0.02] pointer-events-none">
          <div className="absolute top-1/4 left-1/4 text-[#004990] text-9xl font-bold transform -rotate-12">CIH</div>
          <div className="absolute bottom-1/4 right-1/4 text-[#004990] text-9xl font-bold transform rotate-12">BANK</div>
        </div>
        
        <Sidebar />
        <div className="flex-1 flex flex-col overflow-hidden relative z-10">
          <TopNavbar />
          <main className="flex-1 overflow-y-auto p-5 md:p-8">
            {/* Dashboard Header */}
            <div className="flex justify-between items-center mb-8">
              <h1 className="text-2xl font-bold text-gray-900">Dashboard Agent CIH</h1>
            </div>
            
            {/* CIH Stats Cards - Optimized Layout */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8 px-4">
              <style>{`
                .card-container {
                  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                  height: 100%;
                  display: flex;
                  flex-direction: column;
                }
                .card-container:hover {
                  transform: translateY(-3px) scale(1.01);
                  box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
                }
                .card-content {
                  flex: 1;
                  display: flex;
                  flex-direction: column;
                }
              `}</style>
              {/* Réclamations Actives - Enhanced Blue Card */}
              <div
                className="group relative overflow-hidden rounded-2xl p-6 bg-gradient-to-br from-[#004e9e] via-[#1976d2] to-[#60a5fa] shadow-lg border border-blue-100/60 min-w-[280px] flex-1 transition-all duration-500 hover:shadow-2xl hover:scale-[1.03] hover:border-blue-300"
              >
                {/* Decorative Dots */}
                <div className="absolute -top-6 -right-6 w-24 h-24 rounded-full bg-blue-200/30 opacity-40 group-hover:opacity-60 transition-all duration-700 group-hover:scale-110" />
                <div className="absolute -bottom-8 -left-8 w-20 h-20 rounded-full bg-blue-100/40 opacity-30 group-hover:opacity-50 transition-all duration-500 group-hover:scale-110" />
                {/* Subtle grid/abstract overlay */}
                <div
                  className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700"
                  style={{
                    backgroundImage:
                      'url("data:image/svg+xml,%3Csvg width=\'60\' height=\'60\' viewBox=\'0 0 60 60\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cpath d=\'M54 20h6v6h-6v-6zm-12-6h6v6h-6v-6zM6 44h6v6H6v-6zm0 12h6v6H6v-6zm0-24h6v6H6v-6zm0-12h6v6H6v-6zm12 0h6v6h-6v-6zm24 0h6v6h-6v-6z\' fill=\'%23004e9e\' fill-opacity=\'0.05\' fill-rule=\'evenodd\'/%3E%3C/svg%3E")',
                    backgroundRepeat: 'repeat',
                  }}
                />
                {/* Subtle glow effect on hover */}
                <div className="absolute inset-0 bg-gradient-to-br from-transparent via-transparent to-blue-100/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

                {/* Card Content */}
                <div className="relative z-10 flex items-center space-x-4">
                  {/* Icon Block */}
                  <div className="p-3 rounded-xl bg-gradient-to-br from-blue-100 to-blue-50 shadow-md flex items-center justify-center transition-transform duration-300 group-hover:scale-110">
                    <svg
                      className="w-7 h-7 text-[#004e9e] drop-shadow"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={2}
                      viewBox="0 0 24 24"
                    >
                      <path d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                    </svg>
                  </div>
                  {/* Text Content */}
                  <div className="flex-1">
                    <p className="text-sm font-medium text-blue-100/90 mb-1">Réclamations Actives</p>
                    <div className="flex items-end gap-2">
                      <span className="text-4xl font-extrabold text-white drop-shadow-sm">{stats.activeComplaints}</span>
                      {/* Optional: add a badge or trend indicator here if needed */}
                    </div>
                  </div>
                </div>
              </div>

              {/* Réclamations Résolues - Enhanced Green Card */}
              <div
                className="group relative overflow-hidden rounded-2xl p-6 bg-gradient-to-br from-[#0e7c4d] via-[#34d399] to-[#a7f3d0] shadow-lg border border-green-100/60 min-w-[280px] flex-1 transition-all duration-500 hover:shadow-2xl hover:scale-[1.03] hover:border-green-300"
              >
                {/* Decorative Dots */}
                <div className="absolute -top-6 -right-6 w-24 h-24 rounded-full bg-green-200/30 opacity-40 group-hover:opacity-60 transition-all duration-700 group-hover:scale-110" />
                <div className="absolute -bottom-8 -left-8 w-20 h-20 rounded-full bg-green-100/40 opacity-30 group-hover:opacity-50 transition-all duration-500 group-hover:scale-110" />
                {/* Subtle grid/abstract overlay */}
                <div
                  className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700"
                  style={{
                    backgroundImage:
                      'url("data:image/svg+xml,%3Csvg width=\'60\' height=\'60\' viewBox=\'0 0 60 60\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cpath d=\'M54 20h6v6h-6v-6zm-12-6h6v6h-6v-6zM6 44h6v6H6v-6zm0 12h6v6H6v-6zm0-24h6v6H6v-6zm0-12h6v6H6v-6zm12 0h6v6h-6v-6zm24 0h6v6h-6v-6z\' fill=\'%230e7c4d\' fill-opacity=\'0.05\' fill-rule=\'evenodd\'/%3E%3C/svg%3E")',
                    backgroundRepeat: 'repeat',
                  }}
                />
                {/* Subtle glow effect on hover */}
                <div className="absolute inset-0 bg-gradient-to-br from-transparent via-transparent to-green-100/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

                {/* Card Content */}
                <div className="relative z-10 flex items-center space-x-4">
                  {/* Icon Block */}
                  <div className="p-3 rounded-xl bg-gradient-to-br from-green-100 to-green-50 shadow-md flex items-center justify-center transition-transform duration-300 group-hover:scale-110">
                    <svg
                      className="w-7 h-7 text-[#0e7c4d] drop-shadow"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={2}
                      viewBox="0 0 24 24"
                    >
                      <path d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  {/* Text Content */}
                  <div className="flex-1">
                    <p className="text-sm font-medium text-green-100/90 mb-1">Réclamations Résolues</p>
                    <div className="flex items-end gap-2">
                      <span className="text-4xl font-extrabold text-white drop-shadow-sm">{stats.resolvedComplaints}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Taux de Résolution - Enhanced Purple Card */}
              <div
                className="group relative overflow-hidden rounded-2xl p-6 bg-gradient-to-br from-[#6d28d9] via-[#a78bfa] to-[#f3e8ff] shadow-lg border border-purple-100/60 min-w-[280px] flex-1 transition-all duration-500 hover:shadow-2xl hover:scale-[1.03] hover:border-purple-300"
              >
                {/* Decorative Dots */}
                <div className="absolute -top-6 -right-6 w-24 h-24 rounded-full bg-purple-200/30 opacity-40 group-hover:opacity-60 transition-all duration-700 group-hover:scale-110" />
                <div className="absolute -bottom-8 -left-8 w-20 h-20 rounded-full bg-purple-100/40 opacity-30 group-hover:opacity-50 transition-all duration-500 group-hover:scale-110" />
                {/* Subtle grid/abstract overlay */}
                <div
                  className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700"
                  style={{
                    backgroundImage:
                      'url("data:image/svg+xml,%3Csvg width=\'60\' height=\'60\' viewBox=\'0 0 60 60\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cpath d=\'M54 20h6v6h-6v-6zm-12-6h6v6h-6v-6zM6 44h6v6H6v-6zm0 12h6v6H6v-6zm0-24h6v6H6v-6zm0-12h6v6H6v-6zm12 0h6v6h-6v-6zm24 0h6v6h-6v-6z\' fill=\'%236d28d9\' fill-opacity=\'0.05\' fill-rule=\'evenodd\'/%3E%3C/svg%3E")',
                    backgroundRepeat: 'repeat',
                  }}
                />
                {/* Subtle glow effect on hover */}
                <div className="absolute inset-0 bg-gradient-to-br from-transparent via-transparent to-purple-100/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

                {/* Card Content */}
                <div className="relative z-10 flex items-center space-x-4">
                  {/* Icon Block */}
                  <div className="p-3 rounded-xl bg-gradient-to-br from-purple-100 to-purple-50 shadow-md flex items-center justify-center transition-transform duration-300 group-hover:scale-110">
                    <svg
                      className="w-7 h-7 text-[#6d28d9] drop-shadow"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={2}
                      viewBox="0 0 24 24"
                    >
                      <circle cx="12" cy="12" r="10" />
                      <path d="M12 6v6l4 2" />
                    </svg>
                  </div>
                  {/* Text Content */}
                  <div className="flex-1">
                    <p className="text-sm font-medium text-purple-100/90 mb-1">Taux de Résolution</p>
                    <div className="flex items-end gap-2">
                      <span className="text-4xl font-extrabold text-white drop-shadow-sm">{stats.resolutionRate}%</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Table Section with Optimized Space */}
            <div className="relative group mt-6">
              <div className="absolute -inset-0.5 bg-gradient-to-r from-[#004990] via-[#FF6A00] to-[#004990] rounded-2xl blur opacity-15 group-hover:opacity-30 transition duration-300"></div>
              <div className="relative bg-white/95 backdrop-blur-sm rounded-2xl shadow-xl border border-white/30 overflow-hidden">
                {/* Header avec branding CIH et filtres intégrés */}
                <div className="bg-gradient-to-r from-[#004990] to-[#0066CC] px-6 py-6">
                  {/* Titre et compteur */}
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
                        <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                        </svg>
                      </div>
                      <div>
                        <h2 className="text-xl font-bold text-white">Gestion des Réclamations</h2>
                        <p className="text-blue-100 text-sm">Tableau de bord CIH Bank</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <div className="w-2 h-2 bg-[#FF6A00] rounded-full animate-pulse"></div>
                      <span className="text-blue-100 text-sm font-medium">{filteredComplaints.length} réclamations</span>
                    </div>
                  </div>
                  
                  {/* Filtres intégrés dans l'en-tête */}
                  <FiltersBar
                      onFiltersChange={handleFiltersChange}
                      loading={loading}
                      integrated={true}
                  />
                </div>
                
                {/* Contenu du tableau */}
                <div className="p-1">
                  <ComplaintsTable 
                    data={filteredComplaints} 
                    onViewReclamation={handleViewReclamation}
                  />
                </div>
              </div>
            </div>
          </main>
          {/* Modal de détail de réclamation */}
          <FicheReclamationModal
            isOpen={isModalOpen}
            onClose={handleCloseModal}
            complaintData={selectedComplaintData}
            onAfterRefusal={(updated) => {
              // Remove or update the refused reclamation from the list
              setComplaints((prev) => prev.map(c => c.id === updated.id ? { ...c, ...updated } : c));
              // Re-apply filters so refused ones disappear from default view
              filterComplaints(filters);
            }}
            onAfterAccept={(updated) => {
              // Update status to EN_COURS in the list then re-apply filters
              setComplaints((prev) => prev.map(c => c.id === updated.id ? { ...c, ...updated } : c));
              filterComplaints(filters);
            }}
          />
        </div>
      </div>
  );
};

export default AgentDashboard;