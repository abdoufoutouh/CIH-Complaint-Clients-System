import React, { useState, useMemo } from 'react';
import { FiEdit2, FiTrash2, FiEye, FiChevronUp, FiChevronDown, FiChevronLeft, FiChevronRight, FiCheckCircle } from 'react-icons/fi';
import PrepareResponseModal from './PrepareResponseModal.jsx';
import usePrepareResponse from '../../services/usePrepareResponse.js';

const formatDate = (dateString) => {
  if (!dateString) return 'N/A';
  const options = { year: 'numeric', month: 'short', day: 'numeric' };
  return new Date(dateString).toLocaleDateString('fr-FR', options);
};

const ComplaintsTable = ({ data = [], itemsPerPage = 10, onViewReclamation }) => {
  console.log('Complaints data in table:', data); // Ajout du log
  const [sortConfig, setSortConfig] = useState({ key: 'dateCreation', direction: 'desc' });
  const [currentPage, setCurrentPage] = useState(1);
  const [toast, setToast] = useState(null);
  const [activeComplaint, setActiveComplaint] = useState(null);
  const [isPrepareOpen, setIsPrepareOpen] = useState(false);
  const [preparedMap, setPreparedMap] = useState({});

  const { prepare, loading, fieldErrors, setFieldErrors } = usePrepareResponse();

  // Sort data
  const sortedData = useMemo(() => {
    let sortableItems = [...data];
    if (sortConfig.key) {
      sortableItems.sort((a, b) => {
        // Handle nested properties
        const aValue = sortConfig.key.split('.').reduce((obj, key) => obj?.[key], a);
        const bValue = sortConfig.key.split('.').reduce((obj, key) => obj?.[key], b);
        
        if (aValue === undefined || aValue === null) return 1;
        if (bValue === undefined || bValue === null) return -1;
        
        if (aValue < bValue) {
          return sortConfig.direction === 'asc' ? -1 : 1;
        }
        if (aValue > bValue) {
          return sortConfig.direction === 'asc' ? 1 : -1;
        }
        return 0;
      });
    }
    return sortableItems;
  }, [data, sortConfig]);

  // Pagination
  const totalPages = Math.ceil(sortedData.length / itemsPerPage);
  const currentItems = sortedData.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // Request sort
  const requestSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  // Get sort indicator
  const getSortIcon = (key) => {
    if (sortConfig.key !== key) return <span className="ml-1 opacity-30"><FiChevronUp size={16} /></span>;
    if (sortConfig.direction === 'asc') return <FiChevronUp size={16} className="ml-1" />;
    return <FiChevronDown size={16} className="ml-1" />;
  };

  // Status and Priority Badge Components
  const StatusBadge = ({ status }) => {
    if (!status) return <span className="px-3 py-1 text-xs font-medium rounded-full bg-gray-100 text-gray-800">N/A</span>;
    
    // Convertir le statut en minuscules pour la comparaison insensible à la casse
    const statusLower = status.toLowerCase();
    
    let bgColor = 'bg-gray-100';
    let textColor = 'text-gray-800';
    let displayText = status;
    
    // Mapper les valeurs d'état du backend vers des libellés plus lisibles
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
        // Si le statut n'est pas reconnu, on l'affiche tel quel
        displayText = status;
    }
    
    return (
      <span className={`px-3 py-1 text-xs font-medium rounded-full ${bgColor} ${textColor}`}>
        {displayText}
      </span>
    );
  };

  const PriorityBadge = ({ priority }) => {
    console.log('Priority data received:', priority); // Log pour déboguer
    
    if (!priority) {
      console.log('No priority data, showing default');
      return <span className="px-3 py-1 text-xs font-medium rounded-full bg-gray-100 text-gray-800">N/A</span>;
    }
    
    // Nettoyer et normaliser la priorité
    const cleanPriority = String(priority).trim().toLowerCase();
    console.log('Cleaned priority:', cleanPriority);
    
    let bgColor = 'bg-gray-100';
    let textColor = 'text-gray-800';
    let displayText = priority;
    
    // Mapper les valeurs de priorité de manière plus robuste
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
    } else {
      // Si la priorité n'est pas reconnue, on l'affiche telle quelle
      console.warn('Priorité non reconnue:', priority);
    }
    
    return (
      <span 
        className={`px-3 py-1 text-xs font-medium rounded-full ${bgColor} ${textColor} whitespace-nowrap`}
        title={`Priorité: ${priority}`}
      >
        {displayText}
      </span>
    );
  };

  // Handle empty state
  if (data.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8 text-center">
        <p className="text-gray-500">Aucune réclamation trouvée</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden flex flex-col" style={{ maxHeight: 'calc(100vh - 200px)' }}>
      {toast && (
        <div className={`m-3 rounded-lg p-3 text-sm ${toast.type === 'success' ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>{toast.message}</div>
      )}
      <div className="overflow-x-auto flex-1">
        <table className="min-w-full divide-y divide-gray-200 text-sm">
          <thead className="bg-gray-50 sticky top-0 z-10">
            <tr className="text-xs">
              <th 
                scope="col" 
                className="px-2 py-1.5 text-left text-xs font-medium text-gray-700 uppercase tracking-wider cursor-pointer hover:bg-gray-100 whitespace-nowrap"
                onClick={() => requestSort('tire')}
              >
                <div className="flex items-center">
                  Titre
                  {getSortIcon('tire')}
                </div>
              </th>
              <th 
                scope="col" 
                className="px-1.5 py-1.5 text-left text-xs font-medium text-gray-700 uppercase tracking-wider cursor-pointer hover:bg-gray-100 whitespace-nowrap"
                onClick={() => requestSort('categorie')}
              >
                <div className="flex items-center">
                  Catégorie
                  {getSortIcon('categorie')}
                </div>
              </th>
              <th 
                scope="col" 
                className="px-1.5 py-1.5 text-left text-xs font-medium text-gray-700 uppercase tracking-wider cursor-pointer hover:bg-gray-100 whitespace-nowrap"
                onClick={() => requestSort('dateCreation')}
              >
                <div className="flex items-center">
                  Date
                  {getSortIcon('dateCreation')}
                </div>
              </th>
              <th 
                scope="col" 
                className="px-1.5 py-1.5 text-left text-xs font-medium text-gray-700 uppercase tracking-wider cursor-pointer hover:bg-gray-100 whitespace-nowrap"
                onClick={() => requestSort('priorite')}
              >
                <div className="flex items-center">
                  État
                  {getSortIcon('priorite')}
                </div>
              </th>
              <th 
                scope="col" 
                className="px-1.5 py-1.5 text-left text-xs font-medium text-gray-700 uppercase tracking-wider cursor-pointer hover:bg-gray-100 whitespace-nowrap"
                onClick={() => requestSort('etat')}
              >
                <div className="flex items-center">
                  Priorité
                  {getSortIcon('etat')}
                </div>
              </th>
              <th 
                scope="col" 
                className="px-1.5 py-1.5 text-center text-xs font-medium text-gray-700 uppercase tracking-wider whitespace-nowrap"
              >
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {currentItems.map((item, index) => (
              <tr 
                key={item.id} 
                className={`transition-colors duration-200 ${
                  index % 2 === 0 
                    ? 'bg-white hover:bg-blue-50' 
                    : 'bg-slate-50 hover:bg-blue-100/70'
                }`}
              >
                <td className="px-2 py-2 whitespace-nowrap">
                  <div className="text-sm font-medium text-gray-900">{item.tire || 'Sans titre'}</div>
                </td>
                <td className="px-1.5 py-2 whitespace-nowrap">
                  <div className="text-sm text-gray-900">
                    {item.categorie?.replace(/([A-Z])/g, ' $1').trim() || 'Non spécifiée'}
                  </div>
                </td>
                <td className="px-1.5 py-2 whitespace-nowrap">
                  <div className="text-sm text-gray-900">{formatDate(item.dateCreation)}</div>
                </td>
                <td className="px-1.5 py-2 whitespace-nowrap">
                  <StatusBadge status={item.etat} />
                </td>
                <td className="px-1.5 py-2 whitespace-nowrap">
                  <PriorityBadge priority={item.priorite} />
                </td>
                <td className="px-1.5 py-2 whitespace-nowrap text-center text-sm font-medium">
                  <div className="flex items-center justify-center space-x-2">
                    <button
                      onClick={() => onViewReclamation(item)}
                      className="text-blue-600 hover:text-blue-900 p-1.5 rounded-full hover:bg-blue-50 transition-colors duration-200"
                      title="Voir les détails"
                    >
                      <FiEye className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => { setActiveComplaint(item); setIsPrepareOpen(true); setFieldErrors(null); }}
                      className={`p-1.5 rounded-full hover:bg-gray-100 transition-colors duration-200 ${preparedMap[item.id] ? 'text-green-600' : 'text-gray-600 hover:text-gray-900'}`}
                      title={preparedMap[item.id] ? 'Réponse préparée' : 'Préparer une réponse'}
                    >
                      {preparedMap[item.id] ? <FiCheckCircle className="h-4 w-4" /> : <FiEdit2 className="h-4 w-4" />}
                    </button>
                    
                  </div>
                </td>
              </tr>
            ))}
        </tbody>
      </table>
    </div>
      
      {/* Pagination */}
      {totalPages > 1 && (
        <div className="bg-white px-6 py-3 flex items-center justify-between border-t border-gray-200">
          <div className="flex-1 flex justify-between sm:hidden">
            <button
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className={`relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium ${currentPage === 1 ? 'bg-gray-100 text-gray-400 cursor-not-allowed' : 'bg-white text-gray-700 hover:bg-gray-50'}`}
            >
              Précédent
            </button>
            <button
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className={`ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium ${currentPage === totalPages ? 'bg-gray-100 text-gray-400 cursor-not-allowed' : 'bg-white text-gray-700 hover:bg-gray-50'}`}
            >
              Suivant
            </button>
          </div>
          <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
            <div>
              <p className="text-sm text-gray-700">
                Affichage de <span className="font-medium">{(currentPage - 1) * itemsPerPage + 1}</span> à{' '}
                <span className="font-medium">
                  {Math.min(currentPage * itemsPerPage, sortedData.length)}
                </span>{' '}
                sur <span className="font-medium">{sortedData.length}</span> résultats
              </p>
            </div>
            <div>
              <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">
                <button
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className={`relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium ${currentPage === 1 ? 'text-gray-300 cursor-not-allowed' : 'text-gray-500 hover:bg-gray-50'}`}
                >
                  <span className="sr-only">Précédent</span>
                  <FiChevronLeft className="h-5 w-5" aria-hidden="true" />
                </button>
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  // Always show first page, last page, current page, and one page before/after current
                  let pageNum;
                  if (totalPages <= 5) {
                    pageNum = i + 1;
                  } else if (currentPage <= 3) {
                    pageNum = i + 1;
                  } else if (currentPage >= totalPages - 2) {
                    pageNum = totalPages - 4 + i;
                  } else {
                    pageNum = currentPage - 2 + i;
                  }
                  
                  return (
                    <button
                      key={pageNum}
                      onClick={() => setCurrentPage(pageNum)}
                      className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${
                        currentPage === pageNum
                          ? 'z-10 bg-blue-50 border-blue-500 text-blue-600'
                          : 'bg-white border-gray-300 text-gray-500 hover:bg-gray-50'
                      }`}
                    >
                      {pageNum}
                    </button>
                  );
                })}
                <button
                  onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  className={`relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium ${currentPage === totalPages ? 'text-gray-300 cursor-not-allowed' : 'text-gray-500 hover:bg-gray-50'}`}
                >
                  <span className="sr-only">Suivant</span>
                  <FiChevronRight className="h-5 w-5" aria-hidden="true" />
                </button>
              </nav>
            </div>
          </div>
        </div>
      )}
      <PrepareResponseModal
        isOpen={isPrepareOpen}
        onClose={() => setIsPrepareOpen(false)}
        complaint={activeComplaint}
        submitting={loading}
        errors={fieldErrors || {}}
        onSubmit={async (payload) => {
          try {
            const resp = await prepare(activeComplaint.id, payload);
            setPreparedMap(prev => ({ ...prev, [activeComplaint.id]: true }));
            
            // Different success message based on whether it's final or not
            if (payload.isFinal) {
              setToast({ type: 'success', message: 'Réponse finale envoyée et réclamation marquée comme résolue.' });
            } else {
              setToast({ type: 'success', message: 'Response prepared and sent to client.' });
            }
            
            setIsPrepareOpen(false);
          } catch (err) {
            const status = err?.response?.status;
            if (status === 404) setToast({ type: 'error', message: 'Complaint not found for this agent' });
            else if (status === 409) setToast({ type: 'error', message: 'Réclamation déjà résolue - finalisation en double interdite' });
            else if (status === 422) setToast({ type: 'error', message: 'Invalid state' });
            else setToast({ type: 'error', message: 'Unexpected error' });
          }
        }}
      />
    </div>
  );
};

export default ComplaintsTable;