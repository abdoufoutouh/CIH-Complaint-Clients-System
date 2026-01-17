import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Download,
  Eye,
  AlertTriangle,
  RefreshCw,
  Inbox,
  MessageSquare,
  XCircle
} from 'lucide-react';
import MessageReplyModal from '../components/MessageReplyModal.jsx';
import MessagesThread from '../components/MessagesThread.jsx';
import { fetchAllClientReclamations, fetchClientResponses, getUserIdFromToken } from '../../../services/reclamationsClient.js';

const ClientInbox = () => {
  const navigate = useNavigate();
  
  // Inbox messages (dynamic: includes refusal messages derived from refused complaints)
  const [inboxMessages, setInboxMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Response detail modal
  const [isResponseModalOpen, setIsResponseModalOpen] = useState(false);
  const [responseDetail, setResponseDetail] = useState(null);
  
  // Messaging feature states (client)
  const [isReplyOpen, setIsReplyOpen] = useState(false);
  const [replyReclamationId, setReplyReclamationId] = useState(null);
  const [openThreadFor, setOpenThreadFor] = useState(null);

  // Fetch inbox data
  const fetchInboxData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      const clientId = getUserIdFromToken();
      if (!clientId) {
        throw new Error('Client ID not found');
      }

      // Build dynamic inbox messages from refused complaints + responses
      const allRes = await fetchAllClientReclamations({ clientId, page: 1, size: 200 });
      const allComplaints = allRes.data || [];
      console.log('All complaints:', allComplaints);
      const refused = allComplaints.filter(c => (c.etat || '').toUpperCase() === 'REFUSER');
      
      // Create refusal messages for refused complaints
      const refusalMessages = refused.map((c) => ({
        id: `refusal-${c.id}`,
        from: 'Agent CIH',
        subject: 'Réponse à votre réclamation',
        message: `Votre réclamation "${c.titre || 'sans titre'}" a été refusée.`,
        date: c.date || new Date().toISOString(),
        isRead: false,
        type: 'refusal',
        complaintId: c.id,
        status: 'REFUSER'
      }));

      // Fetch unread responses from the server
      console.log('Fetching responses for client:', clientId);
      const responses = await fetchClientResponses(clientId, false);
      console.log('Raw responses from API:', responses);
      
      // Map responses to inbox message format
      const responseMessages = responses.map((r) => {
        const complaint = allComplaints.find(c => c.id === r.reclamationId);
        const status = complaint?.etat?.toUpperCase() || 'RESOLUE';
        const isEnCours = status === 'EN_COURS';
        
        console.log('Processing response:', { 
          response: r, 
          complaint, 
          status, 
          isEnCours 
        });
        
        return {
          id: `response-${r.id || r.reclamationId}-${new Date().getTime()}`,
          from: 'Agent CIH',
          subject: isEnCours 
            ? (r.subject || 'Mise à jour de votre réclamation')
            : (r.subject || 'Réponse à votre réclamation'),
          message: r.description || (isEnCours 
            ? 'Votre réclamation est en cours de traitement.'
            : 'Vous avez reçu une réponse à votre réclamation.'),
          date: r.updatedAt || new Date().toISOString(),
          isRead: r.isRead || false,
          type: 'response',
          complaintId: r.reclamationId,
          reclamationId: r.reclamationId,
          status: status,
          attachment: r.attachmentUrl ? {
            url: r.attachmentUrl,
            name: r.attachmentFileName || 'piece_jointe.pdf'
          } : null
        };
      });

      // Combine and sort by date (newest first)
      const combined = [...refusalMessages, ...responseMessages].sort((a, b) => 
        new Date(b.date) - new Date(a.date)
      );

      console.log('Final combined inbox messages:', combined);
      setInboxMessages(combined);
      
    } catch (err) {
      console.error('Error fetching inbox data:', err);
      setError('Erreur lors du chargement des données. Veuillez réessayer.');
    } finally {
      setLoading(false);
    }
  }, []);

  // Load data on component mount
  useEffect(() => {
    fetchInboxData();
  }, [fetchInboxData]);

  // Inbox: response detail handlers
  const openResponseDetail = (msg) => {
    setResponseDetail(msg);
    setIsResponseModalOpen(true);
  };
  
  const closeResponseDetail = () => {
    setIsResponseModalOpen(false);
    setResponseDetail(null);
  };
  
  const markResponseAsSeen = async () => {
    if (!responseDetail) {
      console.log('No responseDetail, returning');
      return;
    }
    
    try {
      const clientId = getUserIdFromToken();
      if (!clientId) {
        console.error('Client ID not found');
        return;
      }

      const reclamationId = responseDetail.reclamationId ?? responseDetail.complaintId;
      if (reclamationId == null) {
        console.error('Missing reclamationId on responseDetail:', responseDetail);
        alert("Identifiant de réclamation manquant pour marquer comme vu.");
        return;
      }

      // Call backend API to mark response as read
      const response = await fetch(`http://localhost:8080/api/clients/${clientId}/reclamations/${reclamationId}/response/read`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('jwt_token')}`
        }
      });

      if (!response.ok) {
        if (response.status === 404) {
          console.warn('Mark as read returned 404 (response not found). Treating as already handled.', {
            clientId,
            reclamationId,
            responseDetail
          });
          // Refresh anyway and close modal
          await fetchInboxData();
          closeResponseDetail();
          alert("La réponse est introuvable ou déjà marquée comme lue.");
          return;
        }
        throw new Error('Failed to mark response as read');
      }
      
      // Refresh the inbox data to get the latest state from the server
      await fetchInboxData();
      
      // Close the response detail modal
      closeResponseDetail();
      
    } catch (error) {
      console.error('Error marking response as read:', error);
      // Show error message to user
      alert('Une erreur est survenue lors du marquage de la réponse comme lue. Veuillez réessayer.');
    }
  };
  
  const handleDownloadAttachment = (url) => {
    if (!url) return;
    window.open(url, '_blank');
  };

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
    <div className="space-y-6">
      {/* Breadcrumb */}
      <nav className="flex" aria-label="Breadcrumb">
        <ol className="inline-flex items-center space-x-1 md:space-x-3">
          <li className="inline-flex items-center">
            <button
              onClick={() => navigate('/client/dashboard')}
              className="inline-flex items-center text-sm font-medium text-gray-700 hover:text-[#004990]"
            >
              Dashboard
            </button>
          </li>
          <li>
            <div className="flex items-center">
              <svg className="w-6 h-6 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd"></path>
              </svg>
              <span className="ml-1 text-sm font-medium text-gray-500 md:ml-2">Boîte de Réception</span>
            </div>
          </li>
        </ol>
      </nav>

      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Boîte de Réception</h1>
          <p className="text-gray-600 mt-2">Messages et réponses de vos réclamations</p>
        </div>
        <div className="flex items-center gap-2">
          <Inbox className="w-6 h-6 text-[#004990]" />
          <span className="text-sm text-gray-600">
            {inboxMessages.filter(m => !m.isRead).length} message(s) non lu(s)
          </span>
        </div>
      </div>

      {/* Messages List */}
      <div className="space-y-4">
        {loading ? (
          <LoadingSpinner />
        ) : error ? (
          <ErrorMessage message={error} onRetry={fetchInboxData} />
        ) : inboxMessages.length > 0 ? (
          inboxMessages.map((message) => (
            <div
              key={message.id}
              className={`bg-white rounded-xl p-6 shadow-sm border border-gray-100 ${
                message.type === 'response'
                  ? message.complaintStatus === 'EN_COURS'
                    ? 'border-l-4 border-l-blue-500'
                    : 'border-l-4 border-l-green-500'
                  : message.isUnread
                    ? 'border-l-4 border-l-red-500'
                    : ''
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <h4 className="text-lg font-semibold text-gray-900">{message.subject}</h4>
                    {message.type === 'response' ? (
                      message.complaintStatus === 'EN_COURS' ? (
                        <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs font-medium rounded-full">
                          En cours
                        </span>
                      ) : (
                        <span className="px-2 py-1 bg-green-100 text-green-800 text-xs font-medium rounded-full">
                          Réponse
                        </span>
                      )
                    ) : (
                      message.isUnread && (
                        <span className="px-2 py-1 bg-red-100 text-red-800 text-xs font-medium rounded-full">
                          Refus
                        </span>
                      )
                    )}
                  </div>
                  <p className="text-sm text-gray-600 mb-2">De: {message.from}</p>
                  <p className="text-gray-900 mb-3">{message.message}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-500">
                      {new Date(message.date).toLocaleDateString('fr-FR')}
                    </span>
                    <div className="flex items-center space-x-2">
                      {message.attachment && (
                        <button
                          onClick={() => handleDownloadAttachment(message.attachment.url)}
                          className={`p-1 ${
                            message.type === 'response' 
                              ? message.complaintStatus === 'EN_COURS'
                                ? 'text-blue-600 hover:text-blue-700'
                                : 'text-green-600 hover:text-green-700'
                              : 'text-red-600 hover:text-red-700'
                          }`}
                          title={message.attachment.name || 'Télécharger la pièce jointe'}
                        >
                          <Download className="w-4 h-4" />
                        </button>
                      )}
                      {message.type === 'response' && (
                        <button
                          onClick={() => openResponseDetail(message)}
                          className={`p-1 ${
                            message.complaintStatus === 'EN_COURS'
                              ? 'text-blue-600 hover:text-blue-700'
                              : 'text-green-600 hover:text-green-700'
                          }`}
                          title="Voir la réponse"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                      )}
                      {/* Reply action for EN_COURS or ACCEPTER */}
                      {message.type === 'response' && (message.status === 'EN_COURS' || message.status === 'ACCEPTER') && (
                        <button
                          onClick={() => { setReplyReclamationId(message.reclamationId || message.complaintId); setIsReplyOpen(true); }}
                          className="px-2 py-1 text-xs rounded-lg bg-[#004990] text-white hover:bg-[#0066CC]"
                          title="Répondre"
                        >
                          Répondre
                        </button>
                      )}
                      {/* Voir tout -> open thread */}
                      {message.type === 'response' && (
                        <button
                          onClick={() => setOpenThreadFor(prev => (prev === (message.reclamationId || message.complaintId) ? null : (message.reclamationId || message.complaintId)))}
                          className="px-2 py-1 text-xs rounded-lg border border-gray-200 text-gray-700 hover:bg-gray-50"
                          title="Voir toute la conversation"
                        >
                          Voir tout
                        </button>
                      )}
                    </div>
                  </div>
                  {/* Thread viewer */}
                  {openThreadFor === (message.reclamationId || message.complaintId) && (
                    <div className="mt-3 border-t pt-3">
                      <MessagesThread
                        reclamationId={message.reclamationId || message.complaintId}
                        role={'CLIENT'}
                        actorId={getUserIdFromToken()}
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-20">
            <div className="w-20 h-20 mx-auto mb-6 bg-gray-50 rounded-full flex items-center justify-center">
              <Inbox className="w-10 h-10 text-gray-300" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-3">
              Aucun message
            </h3>
            <p className="text-gray-500 max-w-sm mx-auto leading-relaxed">
              Vous n'avez pas encore de messages. Les réponses à vos réclamations apparaîtront ici.
            </p>
          </div>
        )}
      </div>

      {/* Modal de détail de réponse (Boîte de Réception) */}
      {isResponseModalOpen && responseDetail && (
        <div 
          className="fixed inset-0 z-[9999] flex items-center justify-center p-4"
          style={{
            backgroundColor: 'rgba(0, 0, 0, 0.4)',
            backdropFilter: 'blur(8px)',
            WebkitBackdropFilter: 'blur(8px)'
          }}
          onClick={closeResponseDetail}
        >
          {/* Modal */}
          <div className="relative z-10 w-full max-w-2xl">
            <div className={`w-full max-h-[90vh] flex flex-col bg-white/95 backdrop-blur-md shadow-2xl border overflow-hidden rounded-2xl ${
              responseDetail.complaintStatus === 'EN_COURS' 
                ? 'border-blue-200/60' 
                : 'border-green-200/60'
            }`}>
              {/* Header */}
              <div className={`flex items-center justify-between px-6 py-4 text-white ${
                responseDetail.complaintStatus === 'EN_COURS'
                  ? 'bg-gradient-to-r from-blue-600 to-blue-500'
                  : 'bg-gradient-to-r from-green-600 to-green-500'
              }`}>
                <h3 className="text-lg font-semibold">Détail de la Réponse</h3>
                <button onClick={closeResponseDetail} className="text-white/90 hover:text-white" aria-label="Fermer">
                  <XCircle className="w-6 h-6" />
                </button>
              </div>
              {/* Body */}
              <div className="px-6 py-5 space-y-4 overflow-y-auto max-h-[calc(90vh-120px)]">
                <div>
                  <p className="text-sm text-gray-500">Sujet</p>
                  <p className="text-lg font-semibold text-gray-900">{responseDetail.subject}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Titre de la réclamation</p>
                  <p className="text-gray-900">{responseDetail.reclamationTitle || 'Sans titre'}</p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-500">Réclamation</p>
                    <p className="text-gray-900">#{responseDetail.reclamationId ?? responseDetail.complaintId}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Date</p>
                    <p className="text-gray-900">{new Date(responseDetail.date).toLocaleString('fr-FR')}</p>
                  </div>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Message</p>
                  <div className={`mt-1 p-4 rounded-lg border text-gray-900 ${
                    responseDetail.complaintStatus === 'EN_COURS'
                      ? 'bg-blue-50 border-blue-100'
                      : 'bg-green-50 border-green-100'
                  }`}>
                    {responseDetail.message}
                  </div>
                </div>
                {responseDetail.attachment && responseDetail.attachment.url && (
                  <div className="flex items-center justify-between p-3 rounded-lg bg-gray-50 border border-gray-200">
                    <div>
                      <p className="text-sm text-gray-600">Pièce jointe</p>
                      <p className="text-gray-900 text-sm font-medium">{responseDetail.attachment.name || 'document'}</p>
                    </div>
                    <button
                      onClick={() => handleDownloadAttachment(responseDetail.attachment.url)}
                      className={`inline-flex items-center gap-2 px-3 py-2 rounded-lg text-white text-sm ${
                        responseDetail.complaintStatus === 'EN_COURS'
                          ? 'bg-blue-600 hover:bg-blue-700'
                          : 'bg-green-600 hover:bg-green-700'
                      }`}
                    >
                      <Download className="w-4 h-4" /> Télécharger
                    </button>
                  </div>
                )}
                <div className="flex items-center justify-end pt-2">
                  {responseDetail.complaintStatus !== 'EN_COURS' && (
                    <button
                      onClick={markResponseAsSeen}
                      className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-white text-sm font-medium shadow-sm ${
                        'bg-green-600 hover:bg-green-700'
                      }`}
                    >
                      Marquer comme vu
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Reply Modal (client) */}
      <MessageReplyModal
        isOpen={isReplyOpen}
        onClose={() => setIsReplyOpen(false)}
        reclamationId={replyReclamationId}
        role={'CLIENT'}
        actorId={getUserIdFromToken()}
        onSent={() => {
          alert('Message envoyé.');
        }}
      />
    </div>
  );
};

export default ClientInbox;