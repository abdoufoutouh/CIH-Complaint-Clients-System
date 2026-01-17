import React, { useEffect, useMemo, useState } from 'react';
import Sidebar from '../../components/layout/Sidebar.jsx';
import TopNavbar from '../../components/layout/TopNavbar.jsx';
import { fetchReclamationMessages } from '../../services/messageService.js';
import MessagesThread from '../../client/dashboard/components/MessagesThread.jsx';
import MessageReplyModal from '../../client/dashboard/components/MessageReplyModal.jsx';
import axios from 'axios';

const AgentInboxMessages = () => {
  const [reclamations, setReclamations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [openThreadFor, setOpenThreadFor] = useState(null);
  const [replyFor, setReplyFor] = useState(null);

  const agentId = useMemo(() => {
    const token = localStorage.getItem('jwt_token');
    try {
      if (!token) return null;
      const payload = JSON.parse(atob(token.split('.')[1]));
      return payload?.userId || null;
    } catch {
      return null;
    }
  }, []);

  const loadReclamations = async () => {
    try {
      setLoading(true);
      setError('');
      
      const token = localStorage.getItem('jwt_token');
      if (!token || !agentId) {
        setError("Jeton d'authentification manquant ou agent inconnu.");
        return;
      }

      console.log('Chargement des réclamations pour l\'agent:', agentId);

      const response = await axios.get(`http://localhost:8080/api/agents/reclamations/${agentId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      const data = Array.isArray(response.data) ? response.data : [];
      console.log('Réclamations récupérées:', data.length);
      
      // Filtrer seulement les réclamations EN_COURS
      const enCoursReclamations = data.filter(reclamation => reclamation.etat === 'EN_COURS');
      console.log('Réclamations EN_COURS:', enCoursReclamations.length);
      
      setReclamations(enCoursReclamations);
    } catch (err) {
      console.error('Erreur lors du chargement des réclamations:', err);
      setError('Erreur lors du chargement des réclamations.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (agentId) {
      loadReclamations();
    }
  }, [agentId]);

  const handleRefresh = () => {
    loadReclamations();
  };

  const formatDate = (dateString) => {
    try {
      return new Date(dateString).toLocaleString('fr-FR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return 'Date invalide';
    }
  };

  const getClientName = (reclamation) => {
    if (reclamation?.client) {
      const { prenom, nom } = reclamation.client;
      return `${prenom || ''} ${nom || ''}`.trim() || 'Client inconnu';
    }
    return 'Client inconnu';
  };

  return (
    <div className="flex min-h-screen w-full bg-gradient-to-br from-slate-50 via-blue-50/30 to-orange-50/20 relative">
      <div className="absolute inset-0 opacity-[0.02] pointer-events-none">
        <div className="absolute top-1/4 left-1/4 text-[#004990] text-9xl font-bold transform -rotate-12">CIH</div>
        <div className="absolute bottom-1/4 right-1/4 text-[#004990] text-9xl font-bold transform rotate-12">BANK</div>
      </div>
      
      <Sidebar />
      
      <div className="flex-1 flex flex-col overflow-hidden relative z-10">
        <TopNavbar />
        
        <main className="flex-1 overflow-y-auto p-5 md:p-8">
          <div className="bg-white/95 backdrop-blur-sm rounded-2xl shadow-xl border border-white/30 overflow-hidden">
            <div className="px-6 py-4 bg-gradient-to-r from-[#004990] to-[#0066CC] text-white flex justify-between items-center">
              <h1 className="text-lg font-semibold">Boîte de Réception</h1>
              <button
                onClick={handleRefresh}
                className="px-3 py-1.5 rounded-lg bg-white/20 hover:bg-white/30 text-sm transition-colors"
              >
                Actualiser
              </button>
            </div>
            
            <div className="p-6">
              {loading && (
                <div className="flex items-center justify-center py-8">
                  <div className="text-gray-500">Chargement des réclamations...</div>
                </div>
              )}
              
              {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
                  <div className="text-red-600 text-sm">{error}</div>
                </div>
              )}
              
              {!loading && !error && reclamations.length === 0 && (
                <div className="text-center py-8">
                  <div className="text-gray-500 text-sm">Aucune réclamation assignée pour le moment.</div>
                </div>
              )}
              
              {!loading && !error && reclamations.length > 0 && (
                <div className="space-y-4">
                  {reclamations.map((reclamation) => (
                    <div key={reclamation.id} className="bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
                      <div className="p-4">
                        <div className="flex items-start justify-between">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-2">
                              <span className="text-sm font-medium text-gray-900">
                                REC-{reclamation.id}
                              </span>
                              <span className="px-2 py-1 text-xs rounded-full bg-blue-100 text-blue-800">
                                {reclamation.etat || 'EN_COURS'}
                              </span>
                              {reclamation.priorite && (
                                <span className={`px-2 py-1 text-xs rounded-full ${
                                  reclamation.priorite === 'HAUTE' ? 'bg-red-100 text-red-800' :
                                  reclamation.priorite === 'MOYENNE' ? 'bg-yellow-100 text-yellow-800' :
                                  'bg-green-100 text-green-800'
                                }`}>
                                  {reclamation.priorite}
                                </span>
                              )}
                            </div>
                            
                            <div className="text-sm text-gray-600 mb-1">
                              Client: {getClientName(reclamation)}
                            </div>
                            
                            <div className="text-base font-semibold text-gray-900 mb-2">
                              {reclamation.tire || 'Sans titre'}
                            </div>
                            
                            <div className="text-sm text-gray-700 mb-2 line-clamp-2">
                              {reclamation.description || 'Aucune description'}
                            </div>
                            
                            <div className="text-xs text-gray-500">
                              Créée le: {formatDate(reclamation.date)}
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-2 ml-4">
                            <button
                              onClick={() => setReplyFor(reclamation.id)}
                              className="px-3 py-1.5 rounded-lg text-white text-sm bg-[#004990] hover:bg-[#0066CC] transition-colors"
                            >
                              Répondre
                            </button>
                            <button
                              onClick={() => setOpenThreadFor(prev => prev === reclamation.id ? null : reclamation.id)}
                              className="px-3 py-1.5 rounded-lg border border-gray-200 text-gray-700 text-sm hover:bg-gray-50 transition-colors"
                            >
                              {openThreadFor === reclamation.id ? 'Fermer' : 'Voir la conversation'}
                            </button>
                          </div>
                        </div>
                        
                        {openThreadFor === reclamation.id && (
                          <div className="mt-4 pt-4 border-t border-gray-100">
                            <MessagesThread 
                              reclamationId={reclamation.id} 
                              role={'AGENT'} 
                              actorId={agentId} 
                            />
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
      
      <MessageReplyModal
        isOpen={Boolean(replyFor)}
        onClose={() => setReplyFor(null)}
        reclamationId={replyFor || null}
        role={'AGENT'}
        actorId={agentId}
        onSent={() => {
          // Rafraîchir la conversation si elle est ouverte
          if (openThreadFor === replyFor) {
            // Le composant MessagesThread se rafraîchit automatiquement
          }
        }}
      />
    </div>
  );
};

export default AgentInboxMessages;


