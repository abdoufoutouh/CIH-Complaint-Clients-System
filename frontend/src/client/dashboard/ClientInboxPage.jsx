import React, { useState, useEffect } from "react";
import ClientSidebar from "./components/ClientSidebar.jsx";
import ClientTopNavbar from "./components/ClientTopNavbar.jsx";
import MessageItem from "./components/MessageItem.jsx";
import { getClientInbox } from "../../services/messageService.js";

const ClientInboxPage = () => {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Données statiques pour la démonstration (en attendant l'API)
  const staticMessages = [
    {
      id: 1,
      subject: "Nous sommes désolé",
      message: "nous ne sommes vraiment désolé du harcélement on va prendre ce qui est nécessaire la personne, veuiller fournir une fiche détaillée de personne à présenter au plus proche siège de CIH proche de vous",
      from: "Agent CIH",
      date: "2025-08-24",
      isRead: true,
      type: "response",
      attachment: null
    },
    {
      id: 2,
      subject: "réponse sujet de réclamation test 2",
      message: "Description de réponse sujet de réclamation test 2. Nous avons bien reçu votre demande et nous l'étudions actuellement.",
      from: "Agent CIH",
      date: "2025-08-25",
      isRead: false,
      type: "response",
      attachment: {
        url: "#",
        name: "document_reponse.pdf"
      }
    }
  ];

  useEffect(() => {
    // Pour l'instant, on utilise les données statiques
    // Plus tard, on appellera l'API réelle
    setMessages(staticMessages);
    setLoading(false);
    
    // Code pour l'API réelle (commenté pour l'instant)
    /*
    const fetchMessages = async () => {
      try {
        setLoading(true);
        const clientId = getUserIdFromToken();
        if (clientId) {
          const inboxData = await getClientInbox(clientId);
          setMessages(inboxData);
        }
      } catch (err) {
        setError('Erreur lors du chargement des messages');
        console.error('Erreur inbox:', err);
      } finally {
        setLoading(false);
      }
    };
    
    fetchMessages();
    */
  }, []);

  const handleReply = (messageId, replyData) => {
    console.log('Réponse à envoyer:', { messageId, replyData });
    // Ici on appellera plus tard l'API pour envoyer la réponse
  };

  if (loading) {
    return (
      <div className="flex min-h-screen w-full bg-gradient-to-br from-slate-50 via-blue-50/30 to-orange-50/20 relative">
        <ClientSidebar />
        <div className="flex-1 flex flex-col overflow-hidden relative z-10">
          <ClientTopNavbar title="Boîte de Réception" />
          <div className="p-6">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <div className="animate-pulse">
                <div className="h-4 bg-gray-200 rounded w-1/4 mb-4"></div>
                <div className="h-4 bg-gray-200 rounded w-1/2 mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen w-full bg-gradient-to-br from-slate-50 via-blue-50/30 to-orange-50/20 relative">
        <ClientSidebar />
        <div className="flex-1 flex flex-col overflow-hidden relative z-10">
          <ClientTopNavbar title="Boîte de Réception" />
          <div className="p-6">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <div className="text-center text-red-600">
                <p>{error}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen w-full bg-gradient-to-br from-slate-50 via-blue-50/30 to-orange-50/20 relative">
      <ClientSidebar />
      <div className="flex-1 flex flex-col overflow-hidden relative z-10">
        <ClientTopNavbar title="Boîte de Réception" />
        <div className="p-6">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            {messages.length === 0 ? (
              <p className="text-gray-600">Aucun message pour le moment.</p>
            ) : (
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Boîte de Réception</h2>
                <div className="space-y-4">
                  {messages.map((message) => (
                    <MessageItem
                      key={message.id}
                      message={message}
                      onReply={handleReply}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ClientInboxPage;

