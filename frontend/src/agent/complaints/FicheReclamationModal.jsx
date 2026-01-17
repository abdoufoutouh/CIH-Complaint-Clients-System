import React, { useEffect, useState, useMemo } from 'react';
import { FiX, FiUser, FiMail, FiPhone, FiCreditCard, FiFileText, FiCalendar, FiFlag, FiTag, FiAlertCircle, FiCopy, FiExternalLink, FiClock, FiCheckCircle, FiInfo, FiDownload } from 'react-icons/fi';
import cihLogo from '../../assets/cih_logo.png';
import { refuseReclamation, acceptReclamation, downloadFile } from '../../services/reclamationService';

const FicheReclamationModal = ({ isOpen, onClose, complaintData, isClientView = false, onAfterRefusal, onAfterAccept, showResponseInsteadOfDescription = false }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [completeData, setCompleteData] = useState(null);
  const [showFullDescription, setShowFullDescription] = useState(false);
  const [isRefuseOpen, setIsRefuseOpen] = useState(false);
  const [refuseMessage, setRefuseMessage] = useState('Votre réclamation a été refusée. Motif : non conforme à nos critères de traitement.');
  const [refuseSubmitting, setRefuseSubmitting] = useState(false);
  const [acceptSubmitting, setAcceptSubmitting] = useState(false);
  const [downloading, setDownloading] = useState(false);

  // Reset error when modal opens with new data
  useEffect(() => {
    if (isOpen) {
      setError(null);
    }
  }, [isOpen, complaintData]);

  // Validate complaint data
  useEffect(() => {
    if (isOpen && !complaintData) {
      setError('Données de réclamation manquantes');
    }
  }, [isOpen, complaintData]);

  // Fetch complete complaint data with client info when modal opens
  useEffect(() => {
    if (isOpen && complaintData && complaintData.clientId && complaintData.id && !isClientView) {
      fetchCompleteComplaintData();
    }
  }, [isOpen, complaintData, isClientView]);

  const fetchCompleteComplaintData = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const token = localStorage.getItem('jwt_token');
      
      if (!token) {
        throw new Error('Token d\'authentification manquant');
      }

      const apiUrl = `http://localhost:8080/api/agents/${complaintData.clientId}/reclamations/${complaintData.id}`;
      
      const response = await fetch(apiUrl, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Erreur ${response.status}: ${response.statusText}`);
      }
      
      const data = await response.json();
      setCompleteData(data);
      
    } catch (err) {
      setError(`Impossible de charger les détails complets: ${err.message}`);
      // Fallback to basic data
      setCompleteData(complaintData);
    } finally {
      setLoading(false);
    }
  };

  // Reset when modal closes
  useEffect(() => {
    if (!isOpen) {
      setCompleteData(null);
      setError(null);
    }
  }, [isOpen]);

  // Use complete data if available, otherwise fallback to basic data
  const displayData = completeData || complaintData;

  const canRefuse = useMemo(() => {
    if (isClientView) return false;
    const status = (displayData?.etat || '').toString().toUpperCase();
    // Only allow refusal while the complaint is still pending
    return status === 'EN_ATTENTE';
  }, [isClientView, displayData]);

  const canAccept = useMemo(() => {
    if (isClientView) return false;
    const status = (displayData?.etat || '').toString().toUpperCase();
    return status === 'EN_ATTENTE';
  }, [isClientView, displayData]);

  // Status Badge component matching image 2 style
  const StatusBadge = ({ status }) => {
    const getStatusConfig = (status) => {
      switch (status?.toUpperCase()) {
        case 'RESOLUE':
          return { 
            bg: 'bg-green-100', 
            text: 'text-green-800', 
            label: 'Résolue',
            dot: 'bg-green-500'
          };
        case 'EN_COURS':
          return { 
            bg: 'bg-yellow-100', 
            text: 'text-yellow-800', 
            label: 'En cours',
            dot: 'bg-yellow-500'
          };
        case 'EN_ATTENTE':
        default:
          return { 
            bg: 'bg-blue-100', 
            text: 'text-blue-800', 
            label: 'En attente',
            dot: 'bg-blue-500'
          };
      }
    };

    const config = getStatusConfig(status);
    return (
      <div className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${config.bg} ${config.text}`}>
        <div className={`w-1.5 h-1.5 rounded-full ${config.dot} mr-1.5`}></div>
        {config.label}
      </div>
    );
  };

  // Priority Badge component matching image 2 style
  const PriorityBadge = ({ priority }) => {
    const getPriorityConfig = (priority) => {
      switch (priority?.toUpperCase()) {
        case 'HAUTE':
          return { 
            bg: 'bg-red-100', 
            text: 'text-red-800', 
            label: 'Haute',
            dot: 'bg-red-500'
          };
        case 'MOYENNE':
          return { 
            bg: 'bg-yellow-100', 
            text: 'text-yellow-800', 
            label: 'Moyenne',
            dot: 'bg-yellow-500'
          };
        case 'BASSE':
        default:
          return { 
            bg: 'bg-green-100', 
            text: 'text-green-800', 
            label: 'Basse',
            dot: 'bg-green-500'
          };
      }
    };

    const config = getPriorityConfig(priority);
    return (
      <div className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${config.bg} ${config.text}`}>
        <div className={`w-1.5 h-1.5 rounded-full ${config.dot} mr-1.5`}></div>
        {config.label}
      </div>
    );
  };

  // Client Avatar Component matching image 1 style
  const ClientAvatar = ({ name }) => {
    const getInitials = (name) => {
      if (!name) return 'PM';
      const parts = name.split(' ');
      return parts.map(part => part.charAt(0)).join('').toUpperCase().slice(0, 2);
    };

    return (
      <div className="relative">
        <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold text-xs">
          {getInitials(name)}
        </div>
        <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
      </div>
    );
  };

  // Handle click outside modal
  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  // Handle escape key
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  const handleDownload = async (fileName) => {
    try {
      setDownloading(true);
      const downloadUrl = await downloadFile(fileName);
      window.open(downloadUrl, '_blank');
    } catch (err) {
      setError('Erreur lors du téléchargement: ' + (err?.message || 'Erreur inconnue'));
    } finally {
      setDownloading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Refusal Modal */}
      {isRefuseOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4" style={{ backgroundColor: 'rgba(0,0,0,0.35)' }}>
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg overflow-hidden">
            <div className="px-5 py-3 bg-red-600 text-white flex items-center justify-between">
              <h3 className="text-base font-semibold">Refuser la réclamation #{displayData?.id}</h3>
              <button onClick={() => setIsRefuseOpen(false)} className="text-white/90 hover:text-white">
                <FiX className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-3">
              <div className="text-xs text-gray-700">
                Confirmez le motif de refus à envoyer au client. Vous pouvez personnaliser le message.
              </div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Message de refus</label>
              <textarea
                className="w-full min-h-[100px] border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-red-600 focus:border-transparent text-sm"
                value={refuseMessage}
                onChange={(e) => setRefuseMessage(e.target.value)}
                placeholder="Saisissez le message de refus..."
              />
              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-3 text-xs">{error}</div>
              )}
              <div className="flex justify-end gap-2 pt-2">
                <button
                  onClick={() => setIsRefuseOpen(false)}
                  className="px-3 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 text-sm"
                  disabled={refuseSubmitting}
                >
                  Annuler
                </button>
                <button
                  onClick={async () => {
                    try {
                      setRefuseSubmitting(true);
                      setError(null);
                      const resp = await refuseReclamation(displayData.id, refuseMessage?.trim() || 'Réclamation refusée.');
                      // Merge response into current data
                      const updated = { ...(displayData || {}), etat: resp?.etat || 'REFUSER', refusalMessage: resp?.refusalMessage, refusedAt: resp?.refusedAt };
                      setCompleteData(updated);
                      setIsRefuseOpen(false);
                      // Notify parent if provided
                      if (typeof onAfterRefusal === 'function') {
                        onAfterRefusal(updated);
                      }
                    } catch (e) {
                      setError(e?.response?.data?.message || e?.message || 'Erreur lors du refus');
                    } finally {
                      setRefuseSubmitting(false);
                    }
                  }}
                  className={`px-4 py-2 rounded-lg text-white font-semibold text-sm ${refuseSubmitting ? 'bg-red-400 cursor-not-allowed' : 'bg-red-600 hover:bg-red-700'}`}
                  disabled={refuseSubmitting}
                >
                  {refuseSubmitting ? 'Envoi...' : 'Confirmer le refus'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* Modal Backdrop - Full page blur with centered smaller modal */}
      <div 
        className="fixed inset-0 z-[9999] flex items-center justify-center p-4"
        style={{ 
          backgroundColor: 'rgba(0, 51, 102, 0.15)',
          backdropFilter: 'blur(8px)',
          WebkitBackdropFilter: 'blur(8px)'
        }}
        onClick={handleBackdropClick}
      >
        {/* Modal Container - Smaller, centered */}
        <div 
          className="bg-white shadow-2xl max-w-4xl w-full max-h-[85vh] flex flex-col overflow-hidden rounded-2xl"
          style={{
            background: 'linear-gradient(135deg, #FAFBFD 0%, #F5F9FC 100%)',
            boxShadow: '0 25px 50px -12px rgba(0, 51, 102, 0.25), 0 0 0 1px rgba(0, 51, 102, 0.05)'
          }}
        >
          {/* Header matching image 1 style */}
          <div 
            className="px-5 py-3 flex items-center justify-between relative overflow-hidden"
            style={{
              background: 'linear-gradient(135deg, #003366 0%, #004B87 50%, #0066CC 100%)',
            }}
          >
            {/* Decorative elements */}
            <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-orange-400 to-orange-500 opacity-10 rounded-full -translate-y-12 translate-x-12"></div>
            <div className="absolute bottom-0 left-0 w-16 h-16 bg-gradient-to-tr from-orange-300 to-orange-400 opacity-10 rounded-full translate-y-8 -translate-x-8"></div>
            
            <div className="flex items-center space-x-2 relative z-10">
              <div className="relative">
                <img src={cihLogo} alt="CIH Logo" className="w-8 h-8 rounded-lg shadow-lg" />
                <div className="absolute -top-1 -right-1 w-2 h-2 bg-gradient-to-br from-orange-400 to-orange-500 rounded-full animate-pulse"></div>
              </div>
              <div>
                <h2 className="text-lg font-bold text-white flex items-center">
                  Fiche Détaillée de Réclamation
                  <span className="ml-1.5 w-1.5 h-1.5 bg-orange-400 rounded-full animate-pulse"></span>
                </h2>
                <p className="text-blue-100 text-xs mt-0.5 flex items-center">
                  CIH Bank - Gestion des réclamations
                  <span className="ml-1.5 px-1.5 py-0.5 bg-orange-400 bg-opacity-20 text-orange-200 text-xs rounded-full font-medium">Premium</span>
                </p>
              </div>
            </div>
            
            <button
              onClick={onClose}
              className="relative z-10 text-white hover:text-orange-300 transition-all duration-300 p-1.5 rounded-lg hover:bg-orange-400 hover:bg-opacity-20"
            >
              <FiX className="w-5 h-5" />
            </button>
          </div>

          {/* Modal Content */}
          <div className="p-4 overflow-y-auto max-h-[calc(85vh-140px)]">
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
                <div className="flex items-start">
                  <FiAlertCircle className="w-5 h-5 text-red-500 mr-2 mt-0.5 flex-shrink-0" />
                  <div className="flex-1">
                    <span className="text-red-700 font-medium">Erreur de chargement</span>
                    <p className="text-red-600 mt-1">{error}</p>
                  </div>
                </div>
              </div>
            )}

            {displayData && (
              <div className={`grid grid-cols-1 ${isClientView ? 'xl:grid-cols-1' : 'xl:grid-cols-2'} gap-4`}>
                {/* Client Information Card - Left Column (only for agents) */}
                {!isClientView && (
                  <div className="xl:col-span-1">
                    <div className="bg-white rounded-xl p-4 shadow-lg border-l-4 border-blue-600">
                      <div className="flex items-center space-x-3 mb-4">
                        <ClientAvatar name={`${displayData.prenomClient} ${displayData.nomClient}`} />
                        <div>
                          <h3 className="text-lg font-bold text-gray-900 flex items-center">
                            <FiUser className="mr-2 text-blue-600" />
                            Informations Client
                          </h3>
                          <p className="text-gray-600 text-xs">Profil détaillé</p>
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        {/* Client Name */}
                        <div className="bg-white rounded-lg p-2.5 shadow-sm border border-gray-100">
                          <div className="flex items-center">
                            <div className="p-1.5 bg-blue-50 rounded-lg">
                              <FiUser className="w-3.5 h-3.5 text-blue-600" />
                            </div>
                            <div className="ml-2.5">
                              <span className="text-xs text-gray-600 font-medium">Nom complet</span>
                              <p className="font-bold text-gray-900 text-base">
                                {displayData.prenomClient || 'Prénom'} {displayData.nomClient || 'Nom'}
                              </p>
                            </div>
                          </div>
                        </div>

                        {/* Client Email */}
                        {displayData.emailClient && (
                          <div className="bg-white rounded-lg p-2.5 shadow-sm border border-gray-100">
                            <div className="flex items-center">
                              <div className="p-1.5 bg-green-50 rounded-lg">
                                <FiMail className="w-3.5 h-3.5 text-green-600" />
                              </div>
                              <div className="ml-2.5">
                                <span className="text-xs text-gray-600 font-medium">Email</span>
                                <p className="font-semibold text-gray-900 text-sm">{displayData.emailClient}</p>
                              </div>
                            </div>
                          </div>
                        )}

                        {/* Client Phone */}
                        {displayData.telephoneClient && (
                          <div className="bg-white rounded-lg p-2.5 shadow-sm border border-gray-100">
                            <div className="flex items-center">
                              <div className="p-1.5 bg-purple-50 rounded-lg">
                                <FiPhone className="w-3.5 h-3.5 text-purple-600" />
                              </div>
                              <div className="ml-2.5">
                                <span className="text-xs text-gray-600 font-medium">Téléphone</span>
                                <p className="font-semibold text-gray-900 text-sm">{displayData.telephoneClient}</p>
                              </div>
                            </div>
                          </div>
                        )}

                        {/* Client CIN */}
                        {displayData.cinClient && (
                          <div className="bg-white rounded-lg p-2.5 shadow-sm border border-gray-100">
                            <div className="flex items-center">
                              <div className="p-1.5 bg-orange-50 rounded-lg">
                                <FiCreditCard className="w-3.5 h-3.5 text-orange-600" />
                              </div>
                              <div className="ml-2.5">
                                <span className="text-xs text-gray-600 font-medium">CIN</span>
                                <p className="font-semibold text-gray-900 text-sm">{displayData.cinClient}</p>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* Complaint Details Card - Right Column (or full width for clients) */}
                <div className={isClientView ? "xl:col-span-1" : "xl:col-span-1"}>
                  <div className="bg-white rounded-xl p-4 shadow-lg">
                    <div className="flex items-center space-x-3 mb-4">
                      <div className="p-2.5 bg-blue-600 rounded-lg shadow-lg">
                        <FiFileText className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <h3 className="text-lg font-bold text-gray-900">Détails de la Réclamation</h3>
                        <p className="text-gray-600 text-xs">Informations complètes</p>
                      </div>
                    </div>

                    <div className="space-y-3">
                      {/* Title */}
                      <div className="bg-white rounded-lg p-3 shadow-sm border border-gray-100">
                        <div className="flex items-center mb-2">
                          <FiTag className="w-4 h-4 text-blue-600 mr-2" />
                          <span className="text-xs text-gray-600 font-medium">Titre de la réclamation</span>
                        </div>
                        <h4 className="text-lg font-bold text-gray-900">
                          {displayData.titre || displayData.tire || 'Sans titre'}
                        </h4>
                      </div>

                      {/* Status and Priority */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        <div className="bg-white rounded-lg p-3 shadow-sm border border-gray-100">
                          <div className="flex items-center mb-2">
                            <FiInfo className="w-3.5 h-3.5 text-blue-600 mr-2" />
                            <span className="text-xs text-gray-600 font-medium">État actuel</span>
                          </div>
                          <StatusBadge status={displayData.etat} />
                        </div>
                        <div className="bg-white rounded-lg p-3 shadow-sm border border-gray-100">
                          <div className="flex items-center mb-2">
                            <FiFlag className="w-3.5 h-3.5 text-blue-600 mr-2" />
                            <span className="text-xs text-gray-600 font-medium">Niveau de priorité</span>
                          </div>
                          <PriorityBadge priority={displayData.priorite} />
                        </div>
                      </div>

                      {/* Category and Date */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        <div className="bg-white rounded-lg p-3 shadow-sm border border-gray-100">
                          <div className="flex items-center mb-2">
                            <FiTag className="w-3.5 h-3.5 text-blue-600 mr-2" />
                            <span className="text-xs text-gray-600 font-medium">Catégorie</span>
                          </div>
                          <p className="font-semibold text-gray-900 text-sm">
                            {displayData.categorie?.replace(/([A-Z])/g, ' $1').trim() || 'Non spécifiée'}
                          </p>
                        </div>

                        {displayData.dateCreation && (
                          <div className="bg-white rounded-lg p-3 shadow-sm border border-gray-100">
                            <div className="flex items-center mb-2">
                              <FiCalendar className="w-3.5 h-3.5 text-blue-600 mr-2" />
                              <span className="text-xs text-gray-600 font-medium">Date de création</span>
                            </div>
                            <p className="font-semibold text-gray-900 text-sm">
                              {new Date(displayData.dateCreation).toLocaleDateString('fr-FR', {
                                year: 'numeric',
                                month: 'long',
                                day: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Description or Response Section - Full Width */}
                <div className={isClientView ? "xl:col-span-1" : "xl:col-span-2"}>
                  <div className="bg-white rounded-xl p-4 md:p-5 shadow-lg">
                    {showResponseInsteadOfDescription && (displayData?.etat || '').toUpperCase() === 'REFUSER' ? (
                      <>
                        <div className="flex items-center space-x-3 mb-4">
                          <div className="p-2.5 bg-red-600 rounded-lg shadow-lg">
                            <FiX className="w-4 h-4 text-white" />
                          </div>
                          <h3 className="text-lg font-bold text-gray-900">Réponse envoyée au client</h3>
                        </div>
                        <div className="bg-red-50 rounded-lg p-3 border border-red-200">
                          <p className="text-red-800 leading-relaxed whitespace-pre-line text-sm">{displayData?.refusalMessage || 'Réclamation refusée.'}</p>
                          {displayData?.refusedAt && (
                            <div className="text-xs text-red-700 mt-2">Refusée le {new Date(displayData.refusedAt).toLocaleString('fr-FR')}</div>
                          )}
                        </div>
                      </>
                    ) : showResponseInsteadOfDescription && (displayData?.etat || '').toUpperCase() === 'RESOLUE' ? (
                      <>
                        <div className="flex items-center space-x-3 mb-4">
                          <div className="p-3 bg-green-600 rounded-xl shadow-lg">
                            <FiCheckCircle className="w-5 h-5 text-white" />
                          </div>
                          <h3 className="text-xl md:text-2xl font-extrabold text-gray-900 tracking-tight">Réponse envoyée au client</h3>
                        </div>
                        <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl p-5 md:p-6 border-2 border-green-300 shadow-md">
                          {displayData?.reponse ? (
                            <>
                              <div className="mb-4">
                                <div className="text-sm md:text-base font-semibold text-green-700 mb-1">Sujet de la réponse</div>
                                <p className="text-green-900 font-semibold text-base md:text-lg">{displayData.reponse.subject || 'Sans sujet'}</p>
                              </div>
                              <div>
                                <div className="text-sm md:text-base font-semibold text-green-700 mb-1">Détails de la réponse</div>
                                <p className="text-green-900 leading-relaxed whitespace-pre-line text-base md:text-lg">
                                  {displayData.reponse.description || 'Aucun détail disponible.'}
                                </p>
                              </div>
                              {displayData.reponse.updatedAt && (
                                <div className="text-xs md:text-sm text-green-800 mt-3 font-medium">Réponse envoyée le {new Date(displayData.reponse.updatedAt).toLocaleString('fr-FR')}</div>
                              )}
                            </>
                          ) : (
                            <>
                              <div className="text-center py-6 md:py-8">
                                <div className="text-orange-600 mb-3">
                                  <svg className="w-10 h-10 md:w-12 md:h-12 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                                  </svg>
                                </div>
                                <p className="text-green-900 font-semibold text-lg md:text-xl mb-1">Réclamation résolue</p>
                                <p className="text-green-800 text-sm md:text-base">Aucune réponse trouvée dans la base de données</p>
                                <p className="text-xs md:text-sm text-green-700 mt-2">Vérifiez que la réponse a bien été enregistrée</p>
                              </div>
                            </>
                          )}
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="flex items-center space-x-3 mb-4">
                          <div className="p-2.5 bg-blue-600 rounded-lg shadow-lg">
                            <FiFileText className="w-4 h-4 text-white" />
                          </div>
                          <h3 className="text-lg font-bold text-gray-900">Description complète</h3>
                        </div>
                        <div className="prose max-w-none">
                          <div className="bg-gray-50 rounded-lg p-3 border border-gray-200">
                            <p className="text-gray-700 leading-relaxed text-justify text-sm">
                              {displayData.description ? (
                                showFullDescription || displayData.description.length <= 400
                                  ? displayData.description
                                  : `${displayData.description.substring(0, 400)}...`
                              ) : (
                                'Aucune description disponible.'
                              )}
                            </p>
                          </div>
                        </div>
                        {(displayData.lien || displayData.pieceJointe) && (
                          <div className="mt-3 pt-3 border-t border-gray-200">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                              {displayData.lien && (
                                <div className="bg-blue-50 rounded-lg p-3 border border-blue-200">
                                  <div className="flex items-center mb-2">
                                    <FiExternalLink className="w-3.5 h-3.5 text-blue-600 mr-2" />
                                    <span className="text-xs text-gray-600 font-medium">Lien associé</span>
                                  </div>
                                  <a 
                                    href={displayData.lien} 
                                    target="_blank" 
                                    rel="noopener noreferrer"
                                    className="text-blue-600 hover:text-blue-800 font-semibold hover:underline break-all transition-colors text-sm"
                                  >
                                    {displayData.lien}
                                  </a>
                                </div>
                              )}
                              {displayData.pieceJointe && (
                                <div className="bg-green-50 rounded-lg p-3 border border-green-200">
                                  <div className="flex items-center justify-between mb-2">
                                    <div className="flex items-center">
                                      <FiFileText className="w-3.5 h-3.5 text-green-600 mr-2" />
                                      <span className="text-xs text-gray-600 font-medium">Pièce jointe</span>
                                    </div>
                                    <button
                                      onClick={() => handleDownload(displayData.pieceJointe)}
                                      disabled={downloading}
                                      className={`px-2 py-1 rounded text-xs font-medium transition-colors ${
                                        downloading 
                                          ? 'bg-gray-300 text-gray-500 cursor-not-allowed' 
                                          : 'bg-green-600 text-white hover:bg-green-700'
                                      }`}
                                    >
                                      <FiDownload className="w-3 h-3 inline mr-1" />
                                      {downloading ? 'Téléchargement...' : 'Télécharger'}
                                    </button>
                                  </div>
                                  <span className="text-green-800 font-semibold text-sm">{displayData.pieceJointe}</span>
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="px-5 py-4 border-t border-gray-200 bg-gray-50">
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
              <div className="text-sm text-gray-500 font-medium">
                Réclamation #{displayData?.id || 'N/A'}
              </div>
              <div className="flex items-center gap-3">
                {!isClientView && canAccept && (
                  <button
                    onClick={async () => {
                      try {
                        setAcceptSubmitting(true);
                        setError(null);
                        const resp = await acceptReclamation(displayData.id);
                        const updated = { ...(displayData || {}), etat: resp?.etat || 'EN_COURS', acceptedAt: resp?.acceptedAt };
                        setCompleteData(updated);
                        if (typeof onAfterAccept === 'function') {
                          onAfterAccept(updated);
                        }
                      } catch (e) {
                        setError(e?.response?.data?.message || e?.message || 'Erreur lors de l\'acceptation');
                      } finally {
                        setAcceptSubmitting(false);
                      }
                    }}
                    className={`px-6 py-3 ${acceptSubmitting ? 'bg-green-400 cursor-not-allowed' : 'bg-green-600 hover:bg-green-700'} text-white font-semibold rounded-lg transition-all duration-300 shadow-lg hover:shadow-xl text-base min-w-[110px]`}
                    disabled={acceptSubmitting}
                  >
                    {acceptSubmitting ? 'Acceptation...' : 'Accepter'}
                  </button>
                )}
                {!isClientView && canRefuse && (
                  <button
                    onClick={() => setIsRefuseOpen(true)}
                    className="px-6 py-3 bg-red-600 text-white font-semibold rounded-lg hover:bg-red-700 transition-all duration-300 shadow-lg hover:shadow-xl text-base min-w-[100px]"
                  >
                    Refuser
                  </button>
                )}
                <button
                  onClick={onClose}
                  className="px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-all duration-300 shadow-lg hover:shadow-xl flex items-center space-x-2 text-base min-w-[100px]"
                >
                  <FiX className="w-4 h-4" />
                  <span>Fermer</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default FicheReclamationModal;
