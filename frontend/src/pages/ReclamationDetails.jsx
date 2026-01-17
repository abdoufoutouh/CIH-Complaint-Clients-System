import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { FiArrowLeft, FiFile, FiLink, FiUser, FiPhone, FiMapPin } from 'react-icons/fi';

const ReclamationDetails = () => {
  const { clientId, reclamationId } = useParams();
  const navigate = useNavigate();
  const [reclamation, setReclamation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Set page title
  useEffect(() => {
    document.title = `Réclamation #${reclamationId || ''} - CIH`;
  }, [reclamationId]);

  useEffect(() => {
    const fetchReclamationDetails = async () => {
      try {
        setLoading(true);
        // Using the correct API endpoint
        const response = await axios.get(`/api/agents/${clientId}/reclamations/${reclamationId}`);
        setReclamation(response.data);
      } catch (err) {
        setError('Erreur lors du chargement de la réclamation');
        console.error('Error fetching reclamation details:', err);
      } finally {
        setLoading(false);
      }
    };

    if (clientId && reclamationId) {
      fetchReclamationDetails();
    }
  }, [clientId, reclamationId]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Chargement de la réclamation...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-4xl mx-auto p-6 bg-gray-50 min-h-screen">
        <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-lg">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-red-500" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <p className="text-sm text-red-700">{error}</p>
            </div>
          </div>
        </div>
        <button
          onClick={() => navigate(-1)}
          className="mt-6 flex items-center text-blue-600 hover:text-blue-800 font-medium"
        >
          <FiArrowLeft className="mr-2" /> Retour
        </button>
      </div>
    );
  }

  if (!reclamation) {
    return (
      <div className="max-w-4xl mx-auto p-6 bg-gray-50 min-h-screen">
        <div className="bg-yellow-50 border-l-4 border-yellow-500 p-4 rounded-lg">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-yellow-500" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <p className="text-sm text-yellow-700">Aucune donnée de réclamation trouvée.</p>
            </div>
          </div>
        </div>
        <button
          onClick={() => navigate(-1)}
          className="mt-6 flex items-center text-blue-600 hover:text-blue-800 font-medium"
        >
          <FiArrowLeft className="mr-2" /> Retour
        </button>
      </div>
    );
  }

  // Format category name
  const formatCategory = (category) => {
    if (!category) return 'Non spécifiée';
    return category
      .replace(/([A-Z])/g, ' $1')
      .replace(/^./, str => str.toUpperCase())
      .trim();
  };

  // Format status
  const formatStatus = (status) => {
    const statusMap = {
      'NOUVELLE': 'Nouvelle',
      'EN_COURS': 'En cours',
      'RESOLUE': 'Résolue',
      'FERMEE': 'Fermée'
    };
    return statusMap[status] || status || 'Non spécifié';
  };

  // Format priority
  const formatPriority = (priority) => {
    const priorityMap = {
      'BASSE': 'Basse priorité',
      'MOYENNE': 'Moyenne priorité',
      'HAUTE': 'Haute priorité'
    };
    return priorityMap[priority] || priority || 'Non spécifiée';
  };

  // Get status badge class
  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'RESOLUE':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'EN_COURS':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'NOUVELLE':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'FERMEE':
        return 'bg-gray-100 text-gray-800 border-gray-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  // Get priority badge class
  const getPriorityBadgeClass = (priority) => {
    switch (priority) {
      case 'HAUTE':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'MOYENNE':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'BASSE':
        return 'bg-green-100 text-green-800 border-green-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
          <div className="flex items-center">
            <button
              onClick={() => navigate(-1)}
              className="mr-4 p-2 rounded-lg hover:bg-gray-100 transition-colors duration-200"
              aria-label="Retour"
            >
              <FiArrowLeft className="h-5 w-5 text-gray-600" />
            </button>
            <div>
              <h1 className="text-2xl font-bold text-gray-900 flex items-center">
                <span className="mr-3 text-blue-600">📄</span> Fiche de Réclamation
              </h1>
              <p className="text-sm text-gray-500 mt-1">Détails complets de la réclamation</p>
            </div>
          </div>
          <div className="bg-white px-4 py-2 rounded-lg shadow-sm border border-gray-200">
            <span className="text-sm font-medium text-gray-500">ID: </span>
            <span className="text-sm font-bold text-gray-900">{reclamation.id}</span>
          </div>
        </div>

        {/* Main Content */}
        <div className="space-y-6">
          {/* Client Identity Card */}
          <div className="bg-gradient-to-r from-blue-50 to-cyan-50 rounded-xl shadow-sm p-6 border border-blue-100">
            <div className="flex items-center mb-6">
              <div className="p-3 rounded-full bg-blue-600 text-white">
                <FiUser className="h-6 w-6" />
              </div>
              <div className="ml-4">
                <h2 className="text-lg font-bold text-gray-900">Carte Identité Client</h2>
                <p className="text-sm text-gray-600">Informations personnelles du client</p>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="flex items-start">
                <div className="flex-shrink-0 p-3 bg-blue-100 rounded-lg mr-4">
                  <FiUser className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Nom</p>
                  <p className="mt-1 text-sm font-medium text-gray-900">{reclamation.clientNom || 'Non spécifié'}</p>
                </div>
              </div>
              
              <div className="flex items-start">
                <div className="flex-shrink-0 p-3 bg-blue-100 rounded-lg mr-4">
                  <FiUser className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Prénom</p>
                  <p className="mt-1 text-sm font-medium text-gray-900">{reclamation.clientPrenom || 'Non spécifié'}</p>
                </div>
              </div>
              
              <div className="flex items-start">
                <div className="flex-shrink-0 p-3 bg-blue-100 rounded-lg mr-4">
                  <FiMapPin className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Adresse</p>
                  <p className="mt-1 text-sm font-medium text-gray-900">Toulouse</p>
                </div>
              </div>
              
              <div className="flex items-start">
                <div className="flex-shrink-0 p-3 bg-blue-100 rounded-lg mr-4">
                  <FiPhone className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Téléphone</p>
                  <p className="mt-1 text-sm font-medium text-gray-900">06 00 00 00 00</p>
                </div>
              </div>
            </div>
          </div>

          {/* Reclamation Details */}
          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
            <div className="mb-6">
              <h2 className="text-lg font-bold text-orange-500 border-b border-orange-100 pb-2">DÉTAILS DE LA RÉCLAMATION</h2>
              <p className="text-sm text-gray-600 mt-1">Informations détaillées sur la réclamation</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-5">
                <div className="flex">
                  <div className="w-1/3 text-xs font-medium text-gray-500 uppercase tracking-wide">État</div>
                  <div className="w-2/3">
                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border ${getStatusBadgeClass(reclamation.etat)}`}>
                      {formatStatus(reclamation.etat)}
                    </span>
                  </div>
                </div>
                
                <div className="flex">
                  <div className="w-1/3 text-xs font-medium text-gray-500 uppercase tracking-wide">Catégorie</div>
                  <div className="w-2/3 text-sm font-medium text-gray-900">
                    {formatCategory(reclamation.categorie)}
                  </div>
                </div>
                
                <div className="flex">
                  <div className="w-1/3 text-xs font-medium text-gray-500 uppercase tracking-wide">Priorité</div>
                  <div className="w-2/3">
                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border ${getPriorityBadgeClass(reclamation.priorite)}`}>
                      {formatPriority(reclamation.priorite)}
                    </span>
                  </div>
                </div>
                
                <div className="flex">
                  <div className="w-1/3 text-xs font-medium text-gray-500 uppercase tracking-wide">Titre</div>
                  <div className="w-2/3 text-sm font-medium text-gray-900">
                    {reclamation.tire || 'Non spécifié'}
                  </div>
                </div>
              </div>
              
              <div className="space-y-5">
                <div className="flex">
                  <div className="w-1/3 text-xs font-medium text-gray-500 uppercase tracking-wide">Description</div>
                  <div className="w-2/3 text-sm text-gray-700 whitespace-pre-line">
                    {reclamation.description || 'Aucune description fournie'}
                  </div>
                </div>
                
                {(reclamation.pieceJointe || reclamation.lien) && (
                  <div className="flex">
                    <div className="w-1/3 text-xs font-medium text-gray-500 uppercase tracking-wide">Pièces jointes</div>
                    <div className="w-2/3 space-y-3">
                      {reclamation.pieceJointe && (
                        <a
                          href={reclamation.pieceJointe}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center text-sm text-blue-600 hover:text-blue-800 hover:underline font-medium"
                        >
                          <FiFile className="mr-2 h-4 w-4" />
                          <span>Pièce jointe</span>
                        </a>
                      )}
                      {reclamation.lien && (
                        <a
                          href={reclamation.lien}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center text-sm text-blue-600 hover:text-blue-800 hover:underline font-medium"
                        >
                          <FiLink className="mr-2 h-4 w-4" />
                          <span>Lien externe</span>
                        </a>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Back Button */}
        <div className="mt-8 flex justify-center">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 font-medium"
          >
            <FiArrowLeft className="mr-2" /> Retour à la liste
          </button>
        </div>
      </div>
    </div>
  );
};

export default ReclamationDetails;
