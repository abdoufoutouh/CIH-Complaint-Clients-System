import React from 'react';
import { FiX, FiUser, FiMail, FiPhone, FiFileText, FiCalendar, FiFlag, FiTag, FiAlertCircle, FiClock, FiCheckCircle } from 'react-icons/fi';
import cihLogo from '../../assets/cih_logo.png';

const ClientComplaintDetailsModal = ({ isOpen, onClose, complaintData }) => {
  if (!isOpen || !complaintData) return null;

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const options = { 
      year: 'numeric', 
      month: '2-digit', 
      day: '2-digit'
    };
    return new Date(dateString).toLocaleDateString('fr-FR', options);
  };

  // Status Badge component
  const StatusBadge = ({ status }) => {
    const getStatusConfig = (status) => {
      switch (status?.toUpperCase()) {
        case 'RESOLUE':
          return { 
            bg: 'bg-gradient-to-r from-green-100 to-emerald-100', 
            text: 'text-green-800', 
            border: 'border-green-200',
            icon: <FiCheckCircle className="w-3 h-3 mr-1" />,
            label: 'Résolue',
            dot: 'bg-green-500'
          };
        case 'REFUSER':
          return { 
            bg: 'bg-gradient-to-r from-red-100 to-pink-100', 
            text: 'text-red-800', 
            border: 'border-red-200',
            icon: <FiAlertCircle className="w-3 h-3 mr-1" />,
            label: 'Refusée',
            dot: 'bg-red-500'
          };
        case 'EN_COURS':
          return { 
            bg: 'bg-gradient-to-r from-blue-100 to-indigo-100', 
            text: 'text-blue-800', 
            border: 'border-blue-200',
            icon: <FiClock className="w-3 h-3 mr-1" />,
            label: 'En cours',
            dot: 'bg-blue-500'
          };
        case 'EN_ATTENTE':
          return { 
            bg: 'bg-gradient-to-r from-yellow-100 to-amber-100', 
            text: 'text-yellow-800', 
            border: 'border-yellow-200',
            icon: <FiClock className="w-3 h-3 mr-1" />,
            label: 'En attente',
            dot: 'bg-yellow-500'
          };
        default:
          return { 
            bg: 'bg-gradient-to-r from-gray-100 to-slate-100', 
            text: 'text-gray-800', 
            border: 'border-gray-200',
            icon: <FiAlertCircle className="w-3 h-3 mr-1" />,
            label: status || 'Non défini',
            dot: 'bg-gray-500'
          };
      }
    };

    const config = getStatusConfig(status);
    return (
      <div className={`inline-flex items-center px-3 py-1.5 rounded-full text-xs font-semibold border ${config.bg} ${config.text} ${config.border} shadow-sm`}>
        <div className={`w-2 h-2 rounded-full ${config.dot} mr-2`}></div>
        {config.icon}
        {config.label}
      </div>
    );
  };

  // Priority Badge component
  const PriorityBadge = ({ priority }) => {
    const getPriorityConfig = (priority) => {
      switch (priority?.toUpperCase()) {
        case 'HAUTE':
          return { 
            bg: 'bg-gradient-to-r from-red-100 to-pink-100', 
            text: 'text-red-800', 
            border: 'border-red-200',
            icon: <FiFlag className="w-3 h-3 mr-1" />,
            label: 'Haute',
            dot: 'bg-red-500'
          };
        case 'NORMALE':
          return { 
            bg: 'bg-gradient-to-r from-blue-100 to-indigo-100', 
            text: 'text-blue-800', 
            border: 'border-blue-200',
            icon: <FiFlag className="w-3 h-3 mr-1" />,
            label: 'Normale',
            dot: 'bg-blue-500'
          };
        case 'BASSE':
          return { 
            bg: 'bg-gradient-to-r from-green-100 to-emerald-100', 
            text: 'text-green-800', 
            border: 'border-green-200',
            icon: <FiFlag className="w-3 h-3 mr-1" />,
            label: 'Basse',
            dot: 'bg-green-500'
          };
        default:
          return { 
            bg: 'bg-gradient-to-r from-gray-100 to-slate-100', 
            text: 'text-gray-800', 
            border: 'border-gray-200',
            icon: <FiFlag className="w-3 h-3 mr-1" />,
            label: priority || 'Non définie',
            dot: 'bg-gray-500'
          };
      }
    };

    const config = getPriorityConfig(priority);
    return (
      <div className={`inline-flex items-center px-3 py-1.5 rounded-full text-xs font-semibold border ${config.bg} ${config.text} ${config.border} shadow-sm`}>
        <div className={`w-2 h-2 rounded-full ${config.dot} mr-2`}></div>
        {config.icon}
        {config.label}
      </div>
    );
  };

  return (
    <div 
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4"
      style={{
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        backdropFilter: 'blur(8px)',
        WebkitBackdropFilter: 'blur(8px)'
      }}
    >
      <div className="bg-white shadow-2xl max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden rounded-xl">
        {/* Header */}
        <div className="bg-white border-b border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-gray-900">Détails de la réclamation</h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <FiX className="w-5 h-5 text-gray-500" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
          {/* Title */}
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-3">
              {complaintData.titre || complaintData.title || 'Sans titre'}
            </h3>
            
            {/* Status and Priority Badges */}
            <div className="flex items-center gap-3 mb-4">
              <StatusBadge status={complaintData.etat || complaintData.status} />
              <PriorityBadge priority={complaintData.priorite} />
            </div>
          </div>

          {/* Description */}
          {complaintData.description && (
            <div className="mb-6">
              <h4 className="text-sm font-medium text-gray-700 mb-2">Description</h4>
              <p className="text-gray-900 bg-gray-50 rounded-lg p-4">
                {complaintData.description}
              </p>
            </div>
          )}

          {/* Details Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Category */}
            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-2">Catégorie</h4>
              <p className="text-gray-900">
                {complaintData.categorie || 'Non spécifiée'}
              </p>
            </div>

            {/* Date */}
            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-2">Date de création</h4>
              <p className="text-gray-900">
                {formatDate(complaintData.date || complaintData.dateResolution || complaintData.closedDate)}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ClientComplaintDetailsModal;
