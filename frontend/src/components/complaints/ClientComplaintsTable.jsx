import React, { useState, useMemo } from 'react';
import { Eye, ChevronUp, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';

const formatDate = (dateString) => {
  if (!dateString) return 'N/A';
  const options = { year: 'numeric', month: 'short', day: 'numeric' };
  return new Date(dateString).toLocaleDateString('fr-FR', options);
};

const CategoryBadge = ({ value }) => {
  const label = value?.replace(/([A-Z])/g, ' $1').trim() || 'Non spécifiée';
  return (
    <span className="inline-flex items-center px-2.5 py-0.5 text-[11px] font-medium rounded-full bg-blue-50 text-[#004990] border border-blue-200 whitespace-nowrap">
      {label}
    </span>
  );
};

// Skeleton row component for consistent height
const SkeletonRow = () => (
  <tr className="animate-pulse">
    <td className="px-2 py-2 whitespace-nowrap">
      <div className="h-4 bg-gray-200 rounded w-3/4"></div>
    </td>
    <td className="px-1.5 py-2 whitespace-nowrap">
      <div className="h-4 bg-gray-200 rounded w-1/2"></div>
    </td>
    <td className="px-1.5 py-2 whitespace-nowrap">
      <div className="h-4 bg-gray-200 rounded w-1/3"></div>
    </td>
    <td className="px-1.5 py-2 whitespace-nowrap">
      <div className="h-6 bg-gray-200 rounded-full w-20"></div>
    </td>
    <td className="px-1.5 py-2 whitespace-nowrap">
      <div className="h-6 bg-gray-200 rounded-full w-16"></div>
    </td>
    <td className="px-1.5 py-2 whitespace-nowrap text-center">
      <div className="h-6 bg-gray-200 rounded w-6 mx-auto"></div>
    </td>
  </tr>
);

const ClientComplaintsTable = ({ data = [], itemsPerPage = 10, onViewReclamation, isLoading = false }) => {
  const [sortConfig, setSortConfig] = useState({ key: 'date', direction: 'desc' });
  const [currentPage, setCurrentPage] = useState(1);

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
    if (sortConfig.key !== key) return <span className="ml-1 text-white/80 opacity-70"><ChevronUp size={16} /></span>;
    if (sortConfig.direction === 'asc') return <ChevronUp size={16} className="ml-1 text-white" />;
    return <ChevronDown size={16} className="ml-1 text-white" />;
  };

  // Status Badge Component (reused from agent table)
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

  // Priority Badge Component (reused from agent table)
  const PriorityBadge = ({ priority }) => {
    if (!priority) {
      return <span className="px-3 py-1 text-xs font-medium rounded-full bg-gray-100 text-gray-800">N/A</span>;
    }
    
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
      <span 
        className={`px-3 py-1 text-xs font-medium rounded-full ${bgColor} ${textColor} whitespace-nowrap`}
        title={`Priorité: ${priority}`}
      >
        {displayText}
      </span>
    );
  };

  // Generate skeleton rows for consistent height
  const skeletonRows = Array.from({ length: Math.min(5, itemsPerPage) }, (_, index) => (
    <SkeletonRow key={`skeleton-${index}`} />
  ));

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden flex flex-col" style={{ maxHeight: 'calc(100vh - 200px)' }}>
      <div className="overflow-x-auto flex-1">
        <table className="min-w-full divide-y divide-gray-200 text-sm">
          <thead className="sticky top-0 z-10 text-white">
            <tr className="text-xs bg-gradient-to-r from-[#0B2E63] via-[#004990] to-[#F36F21]">
              <th 
                scope="col" 
                className="px-3 py-2 text-left text-[11px] font-semibold uppercase tracking-wider cursor-pointer whitespace-nowrap"
                onClick={() => requestSort('tire')}
              >
                <div className="flex items-center">
                  Titre
                  {getSortIcon('tire')}
                </div>
              </th>
              <th 
                scope="col" 
                className="px-3 py-2 text-left text-[11px] font-semibold uppercase tracking-wider cursor-pointer whitespace-nowrap"
                onClick={() => requestSort('categorie')}
              >
                <div className="flex items-center">
                  Catégorie
                  {getSortIcon('categorie')}
                </div>
              </th>
              <th 
                scope="col" 
                className="px-3 py-2 text-left text-[11px] font-semibold uppercase tracking-wider cursor-pointer whitespace-nowrap"
                onClick={() => requestSort('date')}
              >
                <div className="flex items-center">
                  Date
                  {getSortIcon('date')}
                </div>
              </th>
              <th 
                scope="col" 
                className="px-3 py-2 text-left text-[11px] font-semibold uppercase tracking-wider cursor-pointer whitespace-nowrap"
                onClick={() => requestSort('etat')}
              >
                <div className="flex items-center">
                  État
                  {getSortIcon('etat')}
                </div>
              </th>
              <th 
                scope="col" 
                className="px-3 py-2 text-left text-[11px] font-semibold uppercase tracking-wider cursor-pointer whitespace-nowrap"
                onClick={() => requestSort('priorite')}
              >
                <div className="flex items-center">
                  Priorité
                  {getSortIcon('priorite')}
                </div>
              </th>
              <th 
                scope="col" 
                className="px-3 py-2 text-center text-[11px] font-semibold uppercase tracking-wider whitespace-nowrap"
              >
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {/* Show skeleton rows when loading */}
            {isLoading ? (
              skeletonRows
            ) : currentItems.length > 0 ? (
              currentItems.map((item) => (
                <tr 
                  key={item.id} 
                  className="group transition-colors hover:bg-blue-50/50"
                >
                  <td className="px-3 py-2 whitespace-nowrap">
                    <div className="flex items-center gap-3 max-w-md">
                      <span className="inline-block w-2 h-2 rounded-full bg-gradient-to-r from-[#004990] to-[#F36F21]"></span>
                      <span className="text-sm font-medium text-gray-900 truncate">{item.tire || 'Sans titre'}</span>
                    </div>
                  </td>
                  <td className="px-3 py-2 whitespace-nowrap">
                    <CategoryBadge value={item.categorie} />
                  </td>
                  <td className="px-3 py-2 whitespace-nowrap">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] bg-gray-50 text-gray-700 border border-gray-200">
                      {formatDate(item.date)}
                    </span>
                  </td>
                  <td className="px-3 py-2 whitespace-nowrap">
                    <StatusBadge status={item.etat} />
                  </td>
                  <td className="px-3 py-2 whitespace-nowrap">
                    <PriorityBadge priority={item.priorite} />
                  </td>
                  <td className="px-3 py-2 whitespace-nowrap text-center text-sm font-medium">
                    <button
                      onClick={() => onViewReclamation(item)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[12px] font-medium text-[#004990] border border-[#004990]/20 rounded-lg hover:bg-[#004990]/5 transition-colors"
                      title="Voir les détails"
                    >
                      <Eye className="h-4 w-4" />
                      Voir
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              // Empty state - maintain consistent height with absolute positioning
              <tr>
                <td colSpan="6" className="px-6 py-16 text-center text-gray-500 relative">
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="flex flex-col items-center space-y-2">
                      <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center">
                        <Eye className="w-6 h-6 text-gray-400" />
                      </div>
                      <p className="text-sm font-medium">Aucune réclamation trouvée</p>
                      <p className="text-xs text-gray-400">Essayez de modifier vos critères de recherche</p>
                    </div>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      
      {/* Pagination - Only show if not loading and has data */}
      {!isLoading && totalPages > 1 && (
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
                  <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                </button>
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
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
                  <ChevronRight className="h-5 w-5" aria-hidden="true" />
                </button>
              </nav>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ClientComplaintsTable;

