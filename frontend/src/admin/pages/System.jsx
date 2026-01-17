import React, { useState, useEffect } from "react";
import AdminSidebar from "../components/AdminSidebar";
import AdminTopNavbar from "../components/AdminTopNavbar";
import { 
  Server, 
  Database, 
  Shield, 
  Activity, 
  Settings, 
  AlertTriangle,
  CheckCircle,
  Clock,
  RefreshCw,
  Download,
  Upload,
  Trash2,
  Save,
  Eye,
  EyeOff
} from "lucide-react";
import axios from "axios";

const System = () => {
  const [systemStatus, setSystemStatus] = useState({
    database: "online",
    api: "online",
    frontend: "online",
    lastCheck: new Date()
  });
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const [systemMetrics, setSystemMetrics] = useState({
    cpuUsage: 45,
    memoryUsage: 62,
    diskUsage: 78,
    activeConnections: 127
  });
  const [backupStatus, setBackupStatus] = useState({
    lastBackup: "2024-01-15 02:00:00",
    nextBackup: "2024-01-16 02:00:00",
    backupSize: "2.4 GB",
    status: "completed"
  });
  const [logs, setLogs] = useState([
    { id: 1, level: "INFO", message: "Système démarré avec succès", timestamp: "2024-01-15 08:00:00" },
    { id: 2, level: "INFO", message: "Sauvegarde automatique terminée", timestamp: "2024-01-15 02:00:00" },
    { id: 3, level: "WARNING", message: "Utilisation du disque élevée (78%)", timestamp: "2024-01-15 07:30:00" },
    { id: 4, level: "INFO", message: "Nouvel agent connecté: ahmed@cih.com", timestamp: "2024-01-15 07:15:00" },
    { id: 5, level: "ERROR", message: "Échec de connexion à la base de données", timestamp: "2024-01-15 06:45:00" }
  ]);
  const [showBackupModal, setShowBackupModal] = useState(false);
  const [showLogsModal, setShowLogsModal] = useState(false);
  const [showMaintenanceModal, setShowMaintenanceModal] = useState(false);

  useEffect(() => {
    // Simulate real-time system monitoring
    const interval = setInterval(() => {
      setSystemMetrics(prev => ({
        ...prev,
        cpuUsage: Math.max(20, Math.min(90, prev.cpuUsage + (Math.random() - 0.5) * 10)),
        memoryUsage: Math.max(40, Math.min(85, prev.memoryUsage + (Math.random() - 0.5) * 5)),
        activeConnections: Math.max(100, Math.min(200, prev.activeConnections + Math.floor((Math.random() - 0.5) * 20)))
      }));
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  // Set page title
  useEffect(() => {
    document.title = "Admin | Système - CIH";
  }, []);

  const checkSystemStatus = async () => {
    try {
      // Simulate API calls to check system status
      setSystemStatus(prev => ({
        ...prev,
        lastCheck: new Date()
      }));
      
      // In a real application, you would make actual API calls here
      console.log("Checking system status...");
    } catch (error) {
      console.error("Error checking system status:", error);
    }
  };

  const toggleMaintenanceMode = () => {
    setMaintenanceMode(!maintenanceMode);
    setShowMaintenanceModal(false);
  };

  const createBackup = async () => {
    try {
      // Simulate backup creation
      console.log("Creating backup...");
      setBackupStatus(prev => ({
        ...prev,
        lastBackup: new Date().toISOString().replace('T', ' ').substring(0, 19),
        status: "in_progress"
      }));
      
      // Simulate backup completion after 3 seconds
      setTimeout(() => {
        setBackupStatus(prev => ({
          ...prev,
          status: "completed"
        }));
      }, 3000);
      
      setShowBackupModal(false);
    } catch (error) {
      console.error("Error creating backup:", error);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "online": return "text-green-600 bg-green-100";
      case "offline": return "text-red-600 bg-red-100";
      case "warning": return "text-yellow-600 bg-yellow-100";
      default: return "text-gray-600 bg-gray-100";
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "online": return <CheckCircle className="w-4 h-4" />;
      case "offline": return <AlertTriangle className="w-4 h-4" />;
      case "warning": return <Clock className="w-4 h-4" />;
      default: return <Activity className="w-4 h-4" />;
    }
  };

  const getLogLevelColor = (level) => {
    switch (level) {
      case "ERROR": return "text-red-600 bg-red-100";
      case "WARNING": return "text-yellow-600 bg-yellow-100";
      case "INFO": return "text-blue-600 bg-blue-100";
      default: return "text-gray-600 bg-gray-100";
    }
  };

  return (
    <div className="flex h-screen bg-gray-50">
      <AdminSidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <AdminTopNavbar />
        
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-50 p-6">
          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-gray-900 mb-2">Gestion du Système</h1>
                <p className="text-gray-600">Surveillez et gérez l'état de votre système de réclamations</p>
              </div>
              <div className="flex items-center gap-4">
                <button
                  onClick={checkSystemStatus}
                  className="flex items-center gap-2 bg-gray-100 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-200 transition-all duration-200"
                >
                  <RefreshCw className="w-4 h-4" />
                  Actualiser
                </button>
                <span className="text-sm text-gray-500">
                  Dernière vérification: {systemStatus.lastCheck.toLocaleTimeString()}
                </span>
              </div>
            </div>
          </div>

          {/* System Status Overview */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Base de Données</p>
                  <p className="text-2xl font-bold text-gray-900">En ligne</p>
                </div>
                <div className="p-3 bg-green-100 rounded-full">
                  <Database className="w-6 h-6 text-green-600" />
                </div>
              </div>
              <div className="mt-4">
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(systemStatus.database)}`}>
                  {getStatusIcon(systemStatus.database)}
                  <span className="ml-1">{systemStatus.database}</span>
                </span>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">API Backend</p>
                  <p className="text-2xl font-bold text-gray-900">En ligne</p>
                </div>
                <div className="p-3 bg-blue-100 rounded-full">
                  <Server className="w-6 h-6 text-blue-600" />
                </div>
              </div>
              <div className="mt-4">
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(systemStatus.api)}`}>
                  {getStatusIcon(systemStatus.api)}
                  <span className="ml-1">{systemStatus.api}</span>
                </span>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Frontend</p>
                  <p className="text-2xl font-bold text-gray-900">En ligne</p>
                </div>
                <div className="p-3 bg-purple-100 rounded-full">
                  <Activity className="w-6 h-6 text-purple-600" />
                </div>
              </div>
              <div className="mt-4">
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(systemStatus.frontend)}`}>
                  {getStatusIcon(systemStatus.frontend)}
                  <span className="ml-1">{systemStatus.frontend}</span>
                </span>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Mode Maintenance</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {maintenanceMode ? "Activé" : "Désactivé"}
                  </p>
                </div>
                <div className="p-3 bg-orange-100 rounded-full">
                  <Shield className="w-6 h-6 text-orange-600" />
                </div>
              </div>
              <div className="mt-4">
                <button
                  onClick={() => setShowMaintenanceModal(true)}
                  className={`px-3 py-1 rounded-lg text-xs font-medium transition-all duration-200 ${
                    maintenanceMode 
                      ? "bg-red-100 text-red-800 hover:bg-red-200" 
                      : "bg-green-100 text-green-800 hover:bg-green-200"
                  }`}
                >
                  {maintenanceMode ? "Désactiver" : "Activer"}
                </button>
              </div>
            </div>
          </div>

          {/* System Metrics */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            {/* Resource Usage */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Utilisation des Ressources</h3>
              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-700">CPU</span>
                    <span className="text-sm font-medium text-gray-900">{systemMetrics.cpuUsage.toFixed(1)}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full ${
                        systemMetrics.cpuUsage > 80 ? "bg-red-500" : 
                        systemMetrics.cpuUsage > 60 ? "bg-yellow-500" : "bg-green-500"
                      }`}
                      style={{ width: `${systemMetrics.cpuUsage}%` }}
                    ></div>
                  </div>
                </div>
                
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-700">Mémoire</span>
                    <span className="text-sm font-medium text-gray-900">{systemMetrics.memoryUsage.toFixed(1)}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full ${
                        systemMetrics.memoryUsage > 80 ? "bg-red-500" : 
                        systemMetrics.memoryUsage > 60 ? "bg-yellow-500" : "bg-green-500"
                      }`}
                      style={{ width: `${systemMetrics.memoryUsage}%` }}
                    ></div>
                  </div>
                </div>
                
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-700">Disque</span>
                    <span className="text-sm font-medium text-gray-900">{systemMetrics.diskUsage}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full ${
                        systemMetrics.diskUsage > 80 ? "bg-red-500" : 
                        systemMetrics.diskUsage > 60 ? "bg-yellow-500" : "bg-green-500"
                      }`}
                      style={{ width: `${systemMetrics.diskUsage}%` }}
                    ></div>
                  </div>
                </div>
                
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-700">Connexions Actives</span>
                    <span className="text-sm font-medium text-gray-900">{systemMetrics.activeConnections}</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-blue-500 h-2 rounded-full" 
                      style={{ width: `${(systemMetrics.activeConnections / 200) * 100}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            </div>

            {/* Backup Status */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Sauvegarde</h3>
                <button
                  onClick={() => setShowBackupModal(true)}
                  className="flex items-center gap-2 bg-[#004990] text-white px-3 py-1 rounded-lg text-sm hover:bg-[#0066CC] transition-all duration-200"
                >
                  <Download className="w-4 h-4" />
                  Créer
                </button>
              </div>
              
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Dernière sauvegarde:</span>
                  <span className="text-sm font-medium text-gray-900">{backupStatus.lastBackup}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Prochaine sauvegarde:</span>
                  <span className="text-sm font-medium text-gray-900">{backupStatus.nextBackup}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Taille:</span>
                  <span className="text-sm font-medium text-gray-900">{backupStatus.backupSize}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Statut:</span>
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    backupStatus.status === "completed" ? "bg-green-100 text-green-800" :
                    backupStatus.status === "in_progress" ? "bg-yellow-100 text-yellow-800" :
                    "bg-red-100 text-red-800"
                  }`}>
                    {backupStatus.status === "completed" ? "Terminée" :
                     backupStatus.status === "in_progress" ? "En cours" : "Échouée"}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* System Logs */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 mb-8">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900">Journaux Système</h3>
                <button
                  onClick={() => setShowLogsModal(true)}
                  className="text-[#004990] hover:text-[#0066CC] text-sm font-medium"
                >
                  Voir tous les journaux →
                </button>
              </div>
            </div>
            
            <div className="p-6">
              <div className="space-y-3">
                {logs.slice(0, 5).map((log) => (
                  <div key={log.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getLogLevelColor(log.level)}`}>
                        {log.level}
                      </span>
                      <span className="text-sm text-gray-900">{log.message}</span>
                    </div>
                    <span className="text-xs text-gray-500">{log.timestamp}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* System Settings */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200">
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">Paramètres Système</h3>
            </div>
            
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Nom du système
                  </label>
                  <input
                    type="text"
                    defaultValue="CIH Reclamation System"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#004990] focus:border-transparent"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Langue par défaut
                  </label>
                  <select className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#004990] focus:border-transparent">
                    <option value="fr">Français</option>
                    <option value="en">English</option>
                    <option value="ar">العربية</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Fuseau horaire
                  </label>
                  <select className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#004990] focus:border-transparent">
                    <option value="Africa/Casablanca">Casablanca (UTC+0/+1)</option>
                    <option value="Europe/Paris">Paris (UTC+1/+2)</option>
                    <option value="UTC">UTC</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Taille max des fichiers
                  </label>
                  <select className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#004990] focus:border-transparent">
                    <option value="5MB">5 MB</option>
                    <option value="10MB">10 MB</option>
                    <option value="25MB">25 MB</option>
                    <option value="50MB">50 MB</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Timeout de session (minutes)
                  </label>
                  <input
                    type="number"
                    min="15"
                    max="120"
                    defaultValue="30"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#004990] focus:border-transparent"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Fréquence de sauvegarde
                  </label>
                  <select className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#004990] focus:border-transparent">
                    <option value="hourly">Toutes les heures</option>
                    <option value="daily">Quotidienne</option>
                    <option value="weekly">Hebdomadaire</option>
                    <option value="monthly">Mensuelle</option>
                  </select>
                </div>
              </div>
              
              <div className="mt-6 space-y-4">
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div>
                    <h4 className="font-medium text-gray-900">Mode maintenance</h4>
                    <p className="text-sm text-gray-600">
                      Activer pour mettre le système en maintenance
                    </p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={maintenanceMode}
                      onChange={toggleMaintenanceMode}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                  </label>
                </div>
                
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div>
                    <h4 className="font-medium text-gray-900">Sauvegarde automatique</h4>
                    <p className="text-sm text-gray-600">
                      Activer la sauvegarde automatique
                    </p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      defaultChecked
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                  </label>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* Backup Modal */}
      {showBackupModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full mx-4">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Créer une Sauvegarde</h2>
            <p className="text-gray-600 mb-6">
              Cette action créera une sauvegarde complète de la base de données et des fichiers système.
            </p>
            <div className="flex gap-4">
              <button
                onClick={createBackup}
                className="flex-1 bg-[#004990] text-white py-2 px-4 rounded-lg font-semibold hover:bg-[#0066CC] transition-all duration-200"
              >
                Créer la sauvegarde
              </button>
              <button
                onClick={() => setShowBackupModal(false)}
                className="flex-1 bg-gray-200 text-gray-700 py-2 px-4 rounded-lg font-semibold hover:bg-gray-300 transition-all duration-200"
              >
                Annuler
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Maintenance Mode Modal */}
      {showMaintenanceModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full mx-4">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">
              {maintenanceMode ? "Désactiver" : "Activer"} le Mode Maintenance
            </h2>
            <p className="text-gray-600 mb-6">
              {maintenanceMode 
                ? "Le mode maintenance sera désactivé et tous les utilisateurs pourront accéder au système."
                : "Le mode maintenance sera activé. Seuls les administrateurs pourront accéder au système pendant la maintenance."
              }
            </p>
            <div className="flex gap-4">
              <button
                onClick={toggleMaintenanceMode}
                className={`flex-1 py-2 px-4 rounded-lg font-semibold transition-all duration-200 ${
                  maintenanceMode 
                    ? "bg-green-600 text-white hover:bg-green-700" 
                    : "bg-orange-600 text-white hover:bg-orange-700"
                }`}
              >
                {maintenanceMode ? "Désactiver" : "Activer"}
              </button>
              <button
                onClick={() => setShowMaintenanceModal(false)}
                className="flex-1 bg-gray-200 text-gray-700 py-2 px-4 rounded-lg font-semibold hover:bg-gray-300 transition-all duration-200"
              >
                Annuler
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Logs Modal */}
      {showLogsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Journaux Système Complets</h2>
              <button
                onClick={() => setShowLogsModal(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            <div className="space-y-2">
              {logs.map((log) => (
                <div key={log.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getLogLevelColor(log.level)}`}>
                      {log.level}
                    </span>
                    <span className="text-sm text-gray-900">{log.message}</span>
                  </div>
                  <span className="text-xs text-gray-500">{log.timestamp}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default System; 