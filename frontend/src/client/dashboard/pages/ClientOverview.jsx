import React, { useState, useEffect, useCallback } from 'react';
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
  RefreshCw,
  FileText,
  CheckCircle,
  Bell,
  History,
  Archive
} from 'lucide-react';
import { fetchActiveClientReclamations, fetchClientStatistics, getUserIdFromToken } from '../../../services/reclamationsClient.js';

const ClientOverview = ({ onNewComplaint }) => {
  // Get user info from localStorage
  const nom = localStorage.getItem('user_nom');
  const prenom = localStorage.getItem('user_prenom');

  // API Data States
  const [complaints, setComplaints] = useState([]);
  const [statistics, setStatistics] = useState({
    totalComplaints: 0,
    activeComplaints: 0,
    resolvedComplaints: 0,
    unreadMessages: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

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
        page: 1,
        size: 3 // Only show 3 recent for overview
      });
      
      setComplaints(reclamationsResult.data);
      
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
      setError('Erreur lors du chargement des données. Veuillez réessayer.');
    } finally {
      setLoading(false);
    }
  }, []);

  // Load data on component mount
  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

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
    <div className="space-y-8">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Vue d'ensemble</h1>
          <p className="text-gray-600 mt-2">Bienvenue, {prenom} {nom}</p>
        </div>
      </div>

      {/* Quick Actions Section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Ajouter une Réclamation */}
        <div className="group relative overflow-hidden rounded-2xl p-6 bg-gradient-to-br from-[#004e9e] via-[#1976d2] to-[#60a5fa] shadow-lg border border-blue-100/60 transition-all duration-500 hover:shadow-2xl hover:scale-[1.02] cursor-pointer"
             onClick={onNewComplaint}>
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
             onClick={() => window.location.href = '/client/dashboard/inbox'}>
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


        {/* Documents */}
        <div className="group relative overflow-hidden rounded-2xl p-6 bg-gradient-to-br from-[#dc2626] via-[#ef4444] to-[#fecaca] shadow-lg border border-red-100/60 transition-all duration-500 hover:shadow-2xl hover:scale-[1.02] cursor-pointer"
             onClick={() => window.location.href = '/client/dashboard/documents'}>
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

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center">
            <div className="p-3 bg-blue-50 rounded-lg">
              <FileText className="w-6 h-6 text-blue-500" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Réclamations</p>
              <p className="text-2xl font-bold text-gray-900">{statistics.totalComplaints}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center">
            <div className="p-3 bg-yellow-50 rounded-lg">
              <Clock className="w-6 h-6 text-yellow-500" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">En Cours</p>
              <p className="text-2xl font-bold text-gray-900">{statistics.activeComplaints}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center">
            <div className="p-3 bg-green-50 rounded-lg">
              <CheckCircle className="w-6 h-6 text-green-500" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Résolues</p>
              <p className="text-2xl font-bold text-gray-900">{statistics.resolvedComplaints}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center">
            <div className="p-3 bg-purple-50 rounded-lg">
              <Bell className="w-6 h-6 text-purple-500" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Messages Non Lus</p>
              <p className="text-2xl font-bold text-gray-900">{statistics.unreadMessages}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
          <Clock className="w-5 h-5 text-[#004990] mr-2" />
          Réclamations Actives Récentes
        </h3>
        
        {loading ? (
          <LoadingSpinner />
        ) : error ? (
          <ErrorMessage message={error} onRetry={fetchDashboardData} />
        ) : (
          <div className="space-y-3">
            {complaints.length > 0 ? (
              complaints.map((complaint) => (
                <div
                  key={complaint.id}
                  className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">
                      {complaint.titre || complaint.tire || complaint.title || 'Sans titre'}
                    </p>
                    <p className="text-sm text-gray-600">
                      {complaint.categorie || 'Non spécifiée'} • {complaint.etat || 'En attente'}
                    </p>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => window.location.href = `/client/reclamations/${complaint.id}`}
                      className="text-[#004990] hover:text-[#0066CC] p-1.5 rounded-full hover:bg-blue-50 transition-colors duration-200"
                      title="Voir les détails"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-gray-500">
                <FileText className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                <p>Aucune réclamation active</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ClientOverview;