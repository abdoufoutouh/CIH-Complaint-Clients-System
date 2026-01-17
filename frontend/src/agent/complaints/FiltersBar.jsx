import React, { useState, useEffect, useCallback } from 'react';
import { FiSearch, FiX } from 'react-icons/fi';

const FiltersBar = ({ onFiltersChange, loading = false, integrated = false }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedEtat, setSelectedEtat] = useState('');
  const [selectedPriorite, setSelectedPriorite] = useState('');
  const [selectedCategorie, setSelectedCategorie] = useState('');
  const [categories, setCategories] = useState([]);
  const [loadingCategories, setLoadingCategories] = useState(false);

  // États possibles (excluant Résolue et Refusée comme demandé)
  const etats = [
    { value: '', label: 'État (Tous)' },
    { value: 'EN_ATTENTE', label: 'En attente' },
    { value: 'EN_COURS', label: 'En cours' }
    // Résolue et Refusée ont été retirées comme demandé
  ];

  // Priorités possibles
  const priorites = [
    { value: '', label: 'Priorité (Toutes)' },
    { value: 'HAUTE', label: 'Haute' },
    { value: 'MOYENNE', label: 'Moyenne' },
    { value: 'BASSE', label: 'Basse' }
  ];

  // Récupérer les catégories existantes depuis les réclamations de l'agent
  useEffect(() => {
    const fetchExistingCategories = async () => {
      setLoadingCategories(true);
      try {
        const token = localStorage.getItem('jwt_token');
        if (!token) {
          setCategories([]);
          return;
        }

        // Extraire l'ID de l'agent depuis le token JWT
        const payload = JSON.parse(atob(token.split('.')[1]));
        let agentId = payload.userId;
        if (agentId && typeof agentId === 'string') {
          agentId = parseInt(agentId, 10);
        }
        if (!agentId || isNaN(agentId)) {
          agentId = 2; // ID temporaire pour test
        }

        // Récupérer les réclamations de l'agent pour extraire les catégories existantes
        const response = await fetch(`http://localhost:8080/api/agents/reclamations/${agentId}`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });
        
        if (response.ok) {
          const reclamations = await response.json();
          
          // Extraire les catégories uniques des réclamations
          const categoriesUniques = [...new Set(reclamations.map(rec => rec.categorie))].filter(Boolean);
          
          // Formater les catégories pour l'affichage
          const categoriesFormatees = categoriesUniques.map(categorie => ({
            value: categorie,
            label: formatCategoryLabel(categorie)
          }));
          
          setCategories(categoriesFormatees);
        } else {
          console.error('Erreur lors de la récupération des réclamations:', response.status, response.statusText);
          setCategories([]);
        }
      } catch (error) {
        console.error('Erreur lors de la récupération des catégories existantes:', error);
        setCategories([]);
      } finally {
        setLoadingCategories(false);
      }
    };

    // Fonction pour formater les labels des catégories
    const formatCategoryLabel = (categoryName) => {
      if (!categoryName) return '';
      
      return categoryName
        .replace('_', ' ')
        .replace('ProblèmedeVirement', 'Problème de Virement')
        .replace('CarteBancaire', 'Carte Bancaire')
        .replace('ErreursurCompte', 'Erreur sur Compte')
        .replace('ProblémeApplicationMobile', 'Problème Application Mobile')
        .replace('Réclamation_Frais_Bancaires', 'Réclamation Frais Bancaires')
        .replace('Crédit_Prêt_Personnel', 'Crédit Prêt Personnel')
        .replace('ChèqueetCarnetdeChèques', 'Chèque et Carnet de Chèques')
        .replace('RetraitDABnonabouti', 'Retrait DAB non abouti')
        .replace('Opposition_ou_Contestation', 'Opposition ou Contestation')
        .replace('Service_Client_Agence', 'Service Client Agence')
        .replace('FraudeouSuspiciondActivitéFrauduleuse', 'Fraude ou Suspicion d\'Activité Frauduleuse')
        .replace('OuverturedeCompte', 'Ouverture de Compte')
        .replace('FermeturedeCompte', 'Fermeture de Compte')
        .replace('DocumentManquant', 'Document Manquant');
    };

    fetchExistingCategories();
  }, []);

  // Debounce pour la recherche textuelle
  const debouncedSearch = useCallback(
    (() => {
      let timeoutId;
      return (value) => {
        clearTimeout(timeoutId);
        timeoutId = setTimeout(() => {
          setSearchTerm(value);
        }, 300);
      };
    })(),
    []
  );

  // Notifier le parent des changements de filtres
  useEffect(() => {
    const filters = {
      search: searchTerm,
      etat: selectedEtat,
      priorite: selectedPriorite,
      categorie: selectedCategorie
    };
    onFiltersChange(filters);
  }, [searchTerm, selectedEtat, selectedPriorite, selectedCategorie, onFiltersChange]);

  // Réinitialiser tous les filtres
  const clearAllFilters = () => {
    setSearchTerm('');
    setSelectedEtat('');
    setSelectedPriorite('');
    setSelectedCategorie('');
  };

  // Vérifier s'il y a des filtres actifs
  const hasActiveFilters = searchTerm || selectedEtat || selectedPriorite || selectedCategorie;

  // Styles conditionnels selon le mode
  const containerClass = integrated 
    ? "" 
    : "relative group";
    
  const wrapperClass = integrated
    ? ""
    : "absolute -inset-0.5 bg-gradient-to-r from-[#004990]/30 via-[#FF6A00]/30 to-[#004990]/30 rounded-2xl blur opacity-20 group-hover:opacity-40 transition duration-300";
    
  const contentClass = integrated
    ? ""
    : "relative bg-white/90 backdrop-blur-sm rounded-2xl shadow-xl border border-white/30 p-6";
    
  const headerClass = integrated
    ? "flex items-center justify-between mb-4"
    : "flex items-center justify-between mb-4";
    
  const titleColor = integrated ? "text-white" : "text-gray-900";
  const subtitleColor = integrated ? "text-blue-100" : "text-gray-600";
  const activeFilterColor = integrated ? "text-blue-100" : "text-[#004990]";

  return (
    <div className={containerClass}>
      {!integrated && <div className={wrapperClass}></div>}
      <div className={contentClass}>
        {/* Header - Masqué en mode intégré */}
        {!integrated && (
          <div className={headerClass}>
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-gradient-to-br from-[#004990] to-[#0066CC] rounded-lg flex items-center justify-center">
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
                </svg>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Filtres de Recherche</h3>
                <p className="text-sm text-gray-600">Affinez vos résultats</p>
              </div>
            </div>
            {hasActiveFilters && (
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-[#FF6A00] rounded-full animate-pulse"></div>
                <span className="text-sm font-medium text-[#004990]">Filtres actifs</span>
              </div>
            )}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-4 items-end">
          {/* Barre de recherche */}
          <div className="relative col-span-1 md:col-span-2">
            <label className={`block text-sm font-medium mb-2 ${integrated ? 'text-blue-100' : 'text-gray-700'}`}>Recherche</label>
            <input 
              type="text" 
              placeholder="Rechercher une réclamation..." 
              className={`w-full border rounded-xl px-4 py-3 text-sm focus:outline-none transition-all pr-10 ${
                integrated 
                  ? 'border-white/20 bg-white/20 backdrop-blur-sm text-white placeholder-blue-200 focus:ring-2 focus:ring-white/30 focus:border-white/40 focus:bg-white/30 shadow-sm hover:bg-white/25'
                  : 'border-gray-200/60 bg-white/70 backdrop-blur-sm text-gray-900 focus:ring-2 focus:ring-[#004990]/20 focus:border-[#004990] shadow-sm hover:shadow-md'
              }`}
              onChange={(e) => debouncedSearch(e.target.value)}
              defaultValue={searchTerm}
            />
            <FiSearch className={`absolute right-3 top-10 h-4 w-4 ${integrated ? 'text-blue-200' : 'text-gray-400'}`} />
          </div>

          {/* Filtre par état */}
          <div>
            <label className={`block text-sm font-medium mb-2 ${integrated ? 'text-blue-100' : 'text-gray-700'}`}>État</label>
            <select 
              className={`w-full text-sm border rounded-xl px-3 py-3 focus:outline-none transition-all ${
                integrated 
                  ? 'border-white/20 bg-white/20 backdrop-blur-sm text-white focus:ring-2 focus:ring-white/30 focus:border-white/40 focus:bg-white/30 shadow-sm hover:bg-white/25'
                  : 'border-gray-200/60 bg-white/70 backdrop-blur-sm text-gray-900 focus:ring-2 focus:ring-[#004990]/20 focus:border-[#004990] shadow-sm hover:shadow-md'
              }`}
              value={selectedEtat}
              onChange={(e) => setSelectedEtat(e.target.value)}
              style={integrated ? {
                color: 'white',
                backgroundColor: 'rgba(255, 255, 255, 0.2)'
              } : {}}
            >
              {etats.map((etat) => (
                <option 
                  key={etat.value} 
                  value={etat.value}
                  style={{
                    backgroundColor: '#004990',
                    color: 'white',
                    padding: '8px 12px'
                  }}
                >
                  {etat.label}
                </option>
              ))}
            </select>
          </div>

          {/* Filtre par priorité */}
          <div>
            <label className={`block text-sm font-medium mb-2 ${integrated ? 'text-blue-100' : 'text-gray-700'}`}>Priorité</label>
            <select 
              className={`w-full text-sm border rounded-xl px-3 py-3 focus:outline-none transition-all ${
                integrated 
                  ? 'border-white/20 bg-white/20 backdrop-blur-sm text-white focus:ring-2 focus:ring-white/30 focus:border-white/40 focus:bg-white/30 shadow-sm hover:bg-white/25'
                  : 'border-gray-200/60 bg-white/70 backdrop-blur-sm text-gray-900 focus:ring-2 focus:ring-[#004990]/20 focus:border-[#004990] shadow-sm hover:shadow-md'
              }`}
              value={selectedPriorite}
              onChange={(e) => setSelectedPriorite(e.target.value)}
              style={integrated ? {
                color: 'white',
                backgroundColor: 'rgba(255, 255, 255, 0.2)'
              } : {}}
            >
              {priorites.map((priorite) => (
                <option 
                  key={priorite.value} 
                  value={priorite.value}
                  style={{
                    backgroundColor: '#004990',
                    color: 'white',
                    padding: '8px 12px'
                  }}
                >
                  {priorite.label}
                </option>
              ))}
            </select>
          </div>

          {/* Filtre par catégorie */}
          <div>
            <label className={`block text-sm font-medium mb-2 ${integrated ? 'text-blue-100' : 'text-gray-700'}`}>Catégorie</label>
            <select 
              className={`w-full text-sm border rounded-xl px-3 py-3 focus:outline-none transition-all disabled:opacity-50 ${
                integrated 
                  ? 'border-white/20 bg-white/20 backdrop-blur-sm text-white focus:ring-2 focus:ring-white/30 focus:border-white/40 focus:bg-white/30 shadow-sm hover:bg-white/25'
                  : 'border-gray-200/60 bg-white/70 backdrop-blur-sm text-gray-900 focus:ring-2 focus:ring-[#004990]/20 focus:border-[#004990] shadow-sm hover:shadow-md'
              }`}
              value={selectedCategorie}
              onChange={(e) => setSelectedCategorie(e.target.value)}
              disabled={loadingCategories || categories.length === 0}
              style={integrated ? {
                color: 'white',
                backgroundColor: 'rgba(255, 255, 255, 0.2)'
              } : {}}
            >
              {loadingCategories ? (
                <option style={{
                  backgroundColor: '#004990',
                  color: 'white',
                  padding: '8px 12px'
                }}>Chargement...</option>
              ) : categories.length === 0 ? (
                <option style={{
                  backgroundColor: '#004990',
                  color: 'white',
                  padding: '8px 12px'
                }}>Aucune catégorie disponible</option>
              ) : (
                [{ value: '', label: 'Catégorie (Toutes)' }, ...categories].map((categorie) => (
                  <option 
                    key={categorie.value} 
                    value={categorie.value}
                    style={{
                      backgroundColor: '#004990',
                      color: 'white',
                      padding: '8px 12px'
                    }}
                  >
                    {categorie.label}
                  </option>
                ))
              )}
            </select>
          </div>
        </div>
        
        {/* Actions */}
        <div className={`flex items-center justify-between mt-6 pt-4 ${
          integrated ? 'border-t border-white/20' : 'border-t border-gray-200/50'
        }`}>
          <div className="flex items-center space-x-4">
            {/* Bouton pour effacer les filtres */}
            {hasActiveFilters && (
              <button
                onClick={clearAllFilters}
                className={`flex items-center gap-2 text-sm px-4 py-2 rounded-xl transition-all duration-200 border ${
                  integrated 
                    ? 'text-blue-100 hover:text-white border-white/30 hover:bg-white/10 hover:border-white/50'
                    : 'text-gray-600 hover:text-[#004990] border-gray-200/60 hover:bg-[#004990]/5 hover:border-[#004990]/20'
                }`}
                title="Effacer tous les filtres"
              >
                <FiX className="h-4 w-4" />
                Effacer les filtres
              </button>
            )}
            
            {/* Indicateur de chargement */}
            {loading && (
              <div className={`flex items-center gap-2 text-sm ${
                integrated ? 'text-blue-100' : 'text-gray-500'
              }`}>
                <div className={`animate-spin rounded-full h-4 w-4 border-2 ${
                  integrated 
                    ? 'border-white/20 border-t-[#FF6A00]'
                    : 'border-[#004990]/20 border-t-[#FF6A00]'
                }`}></div>
                Chargement...
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Affichage des filtres actifs - Masqué en mode intégré */}
      {hasActiveFilters && !integrated && (
        <div className="mt-3 flex flex-wrap gap-2">
          <span className="text-xs text-gray-500">Filtres actifs:</span>
          {searchTerm && (
            <span className="inline-flex items-center gap-1 px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
              Recherche: "{searchTerm}"
              <button onClick={() => setSearchTerm('')} className="hover:text-blue-600">
                <FiX className="h-3 w-3" />
              </button>
            </span>
          )}
          {selectedEtat && (
            <span className="inline-flex items-center gap-1 px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">
              État: {etats.find(e => e.value === selectedEtat)?.label}
              <button onClick={() => setSelectedEtat('')} className="hover:text-green-600">
                <FiX className="h-3 w-3" />
              </button>
            </span>
          )}
          {selectedPriorite && (
            <span className="inline-flex items-center gap-1 px-2 py-1 bg-yellow-100 text-yellow-800 text-xs rounded-full">
              Priorité: {priorites.find(p => p.value === selectedPriorite)?.label}
              <button onClick={() => setSelectedPriorite('')} className="hover:text-yellow-600">
                <FiX className="h-3 w-3" />
              </button>
            </span>
          )}
          {selectedCategorie && (
            <span className="inline-flex items-center gap-1 px-2 py-1 bg-purple-100 text-purple-800 text-xs rounded-full">
              Catégorie: {categories.find(c => c.value === selectedCategorie)?.label}
              <button onClick={() => setSelectedCategorie('')} className="hover:text-purple-600">
                <FiX className="h-3 w-3" />
              </button>
            </span>
          )}
        </div>
      )}
    </div>
  );
};

export default FiltersBar; 