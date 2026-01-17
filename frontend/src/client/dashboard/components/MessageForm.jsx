import React, { useState } from 'react';
import { FiPaperclip, FiSend } from 'react-icons/fi';
import { sendMessage } from '../../../services/messageService';

const MessageForm = ({ complaintId, onMessageSent, initialSubject = '' }) => {
  const [formData, setFormData] = useState({
    subject: initialSubject,
    content: '',
    attachment: null
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFormData(prev => ({
        ...prev,
        attachment: e.target.files[0]
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.content.trim()) {
      setError('Veuillez saisir un message');
      return;
    }

    setIsSubmitting(true);
    setError(null);
    
    try {
      const formDataToSend = new FormData();
      formDataToSend.append('complaintId', complaintId);
      formDataToSend.append('subject', formData.subject || 'Réponse à votre réclamation');
      formDataToSend.append('content', formData.content);
      if (formData.attachment) {
        formDataToSend.append('file', formData.attachment);
      }

      await sendMessage(formDataToSend);
      setSuccess('Message envoyé avec succès');
      setFormData({
        subject: '',
        content: '',
        attachment: null
      });
      
      if (onMessageSent) {
        onMessageSent();
      }
      
      // Clear success message after 3 seconds
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      setError('Erreur lors de l\'envoi du message. Veuillez réessayer.');
      console.error('Error sending message:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-4 mt-4">
      <h3 className="text-sm font-medium text-gray-700 mb-3">Envoyer une réponse</h3>
      
      <form onSubmit={handleSubmit} className="space-y-3">
        <div>
          <label htmlFor="subject" className="block text-xs font-medium text-gray-600 mb-1">
            Sujet
          </label>
          <input
            type="text"
            id="subject"
            name="subject"
            value={formData.subject}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-200 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
            placeholder="Sujet du message"
          />
        </div>
        
        <div>
          <label htmlFor="content" className="block text-xs font-medium text-gray-600 mb-1">
            Message <span className="text-red-500">*</span>
          </label>
          <textarea
            id="content"
            name="content"
            rows="3"
            value={formData.content}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-200 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
            placeholder="Votre message..."
            required
          />
        </div>
        
        <div className="flex items-center justify-between">
          <div>
            <input
              type="file"
              id="attachment"
              name="attachment"
              onChange={handleFileChange}
              className="hidden"
            />
            <label
              htmlFor="attachment"
              className="inline-flex items-center px-3 py-1.5 border border-gray-300 text-xs font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 cursor-pointer"
            >
              <FiPaperclip className="w-3.5 h-3.5 mr-1.5" />
              {formData.attachment ? formData.attachment.name : 'Joindre un fichier'}
            </label>
            {formData.attachment && (
              <button
                type="button"
                onClick={() => setFormData(prev => ({ ...prev, attachment: null }))}
                className="ml-2 text-xs text-red-600 hover:text-red-800"
              >
                Supprimer
              </button>
            )}
          </div>
          
          <button
            type="submit"
            disabled={isSubmitting}
            className={`inline-flex items-center px-4 py-2 border border-transparent text-xs font-medium rounded-md shadow-sm text-white ${
              isSubmitting 
                ? 'bg-blue-400' 
                : 'bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500'
            }`}
          >
            {isSubmitting ? (
              'Envoi en cours...'
            ) : (
              <>
                <FiSend className="w-3.5 h-3.5 mr-1.5" />
                Envoyer
              </>
            )}
          </button>
        </div>
        
        {error && (
          <div className="text-red-600 text-xs mt-2">
            {error}
          </div>
        )}
        
        {success && (
          <div className="text-green-600 text-xs mt-2">
            {success}
          </div>
        )}
      </form>
    </div>
  );
};

export default MessageForm;
