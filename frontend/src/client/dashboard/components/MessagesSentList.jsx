import React, { useEffect, useState } from 'react';
import { Paperclip, ExternalLink } from 'lucide-react';
import { fetchReclamationMessages } from '../../../services/messageService.js';

const truncate = (text, max = 120) => {
  if (!text) return '';
  return text.length > max ? `${text.slice(0, max)}…` : text;
};

const MessagesSentList = ({ reclamationId, role = 'CLIENT' }) => {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    try {
      setLoading(true);
      setError('');
      const actorId = localStorage.getItem('user_id') || localStorage.getItem('client_id') || null;
      const data = await fetchReclamationMessages(reclamationId, 'CLIENT', actorId);
      const clientMessages = data.filter((m) => m?.senderType === 'CLIENT');
      setMessages(clientMessages);
    } catch (e) {
      setError('Impossible de charger les messages envoyés.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (reclamationId) {
      load();
    }
  }, [reclamationId]);

  if (loading) return <div className="text-sm text-gray-500">Chargement des messages…</div>;
  if (error) return <div className="text-sm text-red-600">{error}</div>;
  if (messages.length === 0) return <div className="text-sm text-gray-500">Aucun message envoyé.</div>;

  return (
    <div className="space-y-2">
      {messages.map((m) => (
        <div key={m.id} className="flex items-center justify-between p-2 rounded-lg bg-gray-50 border border-gray-200">
          <div className="min-w-0">
            <div className="text-sm font-semibold text-gray-900 truncate">{m.subject}</div>
            <div className="text-xs text-gray-600 truncate">{truncate(m.body, 140)}</div>
          </div>
          <div className="flex items-center gap-3 ml-4">
            {m.attachmentUrl && (
              <a href={m.attachmentUrl} target="_blank" rel="noreferrer" className="inline-flex items-center text-gray-600 hover:text-gray-800">
                <Paperclip className="w-4 h-4 mr-1" />
                <span className="text-xs truncate max-w-[120px]">{m.attachmentFileName || 'pièce_jointe'}</span>
                <ExternalLink className="w-3 h-3 ml-1" />
              </a>
            )}
            <span className="text-xs text-gray-500 whitespace-nowrap">{new Date(m.createdAt).toLocaleString('fr-FR')}</span>
          </div>
        </div>
      ))}
    </div>
  );
};

export default MessagesSentList;


