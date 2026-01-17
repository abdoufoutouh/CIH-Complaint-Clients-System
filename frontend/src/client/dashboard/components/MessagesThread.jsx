import React, { useEffect, useState } from 'react';
import { fetchReclamationMessages } from '../../../services/messageService.js';
import { Paperclip, Download } from 'lucide-react';
import reclamationFileService from '../../../services/reclamationFileService.js';
import MessageReplyModal from './MessageReplyModal.jsx';

const MessagesThread = ({ reclamationId, role, actorId }) => {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [openReply, setOpenReply] = useState(false);

  const load = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await fetchReclamationMessages(reclamationId, role, actorId);
      setMessages(Array.isArray(data) ? data : []);
    } catch (e) {
      setError('Erreur lors du chargement de la conversation.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (reclamationId) load();
  }, [reclamationId]);

  const handleSent = () => {
    // Refresh after a successful send
    load();
  };

  const openDownload = async (fileKey, fileName) => {
    if (!fileKey) return;
    try {
      await reclamationFileService.downloadFile(fileKey, fileName || 'piece_jointe');
    } catch (e) {
      console.error('Download error', e);
    }
  };

  if (loading) return <div className="text-sm text-gray-500">Chargement de la conversation…</div>;
  if (error) return <div className="text-sm text-red-600">{error}</div>;

  return (
    <div className="relative">
      <div className="flex items-center mb-3">
        <h4 className="text-sm font-semibold text-gray-900">Conversation</h4>
      </div>
      <div className="space-y-3">
        {messages.map((m) => {
          const rawSender = (m.senderType || m.sender_role || m.role || m.sender || '').toString().toUpperCase();
          const isClient = rawSender.includes('CLIENT');
          const subject = m.subject || '';
          const body = m.body || '';
          return (
            <div key={m.id} className={`flex ${isClient ? 'justify-start' : 'justify-end'}`}>
              <div className={`max-w-[80%] rounded-2xl p-3 border ${isClient ? 'bg-white border-gray-200' : 'bg-blue-50 border-blue-100'}`}>
                <div className="flex items-center justify-between mb-1">
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${isClient ? 'bg-gray-100 text-gray-700' : 'bg-blue-100 text-blue-700'}`}>
                    {isClient ? 'Client' : 'Agent'}
                  </span>
                  <span className="text-[10px] text-gray-400">{new Date(m.createdAt).toLocaleString('fr-FR')}</span>
                </div>
                {subject && <div className="text-sm font-semibold text-gray-900">{subject}</div>}
                {body && <div className="text-sm text-gray-800 whitespace-pre-wrap">{body}</div>}
                <div className="mt-2 flex items-center justify-between">
                  <span className="text-xs text-gray-500">
                    {new Date(m.createdAt).toLocaleString('fr-FR')}
                  </span>
                  {m.attachmentUrl && (
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center text-xs text-gray-600 truncate max-w-[220px]" title={m.attachmentFileName || 'pièce jointe'}>
                        <Paperclip className="w-3 h-3 mr-1" /> {m.attachmentFileName || 'pièce jointe'}
                      </span>
                      <button
                        type="button"
                        onClick={() => openDownload(m.attachmentUrl, m.attachmentFileName)}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md border border-gray-200 text-xs text-gray-700 hover:bg-gray-50"
                        title="Télécharger"
                      >
                        <Download className="w-3 h-3" /> Télécharger
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <MessageReplyModal
        isOpen={openReply}
        onClose={() => setOpenReply(false)}
        reclamationId={reclamationId}
        role={role}
        actorId={actorId}
        onSent={handleSent}
      />
    </div>
  );
};

export default MessagesThread;


