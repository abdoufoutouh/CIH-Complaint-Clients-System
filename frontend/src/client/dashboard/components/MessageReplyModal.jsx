import React, { useRef, useState } from 'react';
import { XCircle, Upload } from 'lucide-react';
import { sendReclamationMessageMultipart, sendReclamationMessage, uploadMessageAttachment } from '../../../services/messageService.js';

const initialState = {
  subject: '',
  body: '',
  file: null,
  attachmentFileName: ''
};

const validate = (values) => {
  const errors = {};
  const subject = values.subject?.trim() || '';
  const body = values.body?.trim() || '';
  if (subject.length < 1 || subject.length > 150) {
    errors.subject = 'Le sujet doit contenir entre 1 et 150 caractères';
  }
  if (body.length < 1 || body.length > 4000) {
    errors.body = 'Le message doit contenir entre 1 et 4000 caractères';
  }
  return errors;
};

const MessageReplyModal = ({ isOpen, onClose, reclamationId, role, actorId, onSent }) => {
  const [values, setValues] = useState(initialState);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setValues((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError('');
    const vErrors = validate(values);
    setErrors(vErrors);
    if (Object.keys(vErrors).length > 0) return;

    setSubmitting(true);
    try {
      const payload = { subject: values.subject.trim(), body: values.body.trim() };
      let created;
      if (values.file) {
        try {
          // Preferred path: upload file first to MinIO, get key, then send JSON payload with reference
          const fileKey = await uploadMessageAttachment(values.file);
          const payloadWithFile = { ...payload, attachmentUrl: fileKey, attachmentFileName: values.attachmentFileName };
          created = await sendReclamationMessage(reclamationId, payloadWithFile, role, actorId);
        } catch (uploadErr) {
          // Fallback to sending multipart directly to the message endpoint
          try {
            created = await sendReclamationMessageMultipart(
              reclamationId,
              payload,
              values.file,
              role,
              actorId
            );
          } catch (_) {
            // Final fallback: send JSON without attachment so user is not blocked
            created = await sendReclamationMessage(reclamationId, payload, role, actorId);
          }
        }
      } else {
        created = await sendReclamationMessage(reclamationId, payload, role, actorId);
      }
      setSubmitting(false);
      setValues(initialState);
      onClose?.();
      onSent?.(created);
    } catch (err) {
      setSubmitting(false);
      setApiError("Impossible d'envoyer le message. Veuillez réessayer.");
    }
  };

  return (
    <div className="fixed inset-0 z-50">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative z-10 flex min-h-full items-center justify-center p-4">
        <div className="w-full max-w-xl rounded-2xl bg-white/90 backdrop-blur-md shadow-2xl border border-white/40 overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 bg-gradient-to-r from-[#004990] to-[#0066CC] text-white">
            <h3 className="text-lg font-semibold">Nouveau Message</h3>
            <button onClick={onClose} className="text-white/80 hover:text-white" aria-label="Fermer">
              <XCircle className="w-6 h-6" />
            </button>
          </div>
          <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Sujet</label>
              <input
                name="subject"
                value={values.subject}
                onChange={handleChange}
                placeholder="Sujet du message"
                className={`w-full h-11 px-3 rounded-xl border ${errors.subject ? 'border-red-300' : 'border-gray-300'} bg-white focus:ring-2 focus:ring-[#004990] focus:border-transparent shadow-sm`}
              />
              {errors.subject && <p className="mt-1 text-xs text-red-600">{errors.subject}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Message</label>
              <textarea
                name="body"
                value={values.body}
                onChange={handleChange}
                placeholder="Votre message..."
                rows={5}
                className={`w-full px-3 py-2 rounded-xl border ${errors.body ? 'border-red-300' : 'border-gray-300'} bg-white focus:ring-2 focus:ring-[#004990] focus:border-transparent shadow-sm`}
              />
              {errors.body && <p className="mt-1 text-xs text-red-600">{errors.body}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Pièce jointe</label>
              <div
                className={`relative rounded-xl border-2 border-dashed ${isDragging ? 'border-[#0066CC] bg-blue-50/40' : 'border-gray-300 bg-white'} transition-colors`}
                onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                  const file = e.dataTransfer.files?.[0] || null;
                  setValues((prev) => ({ ...prev, file, attachmentFileName: file?.name || '' }));
                }}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*,application/pdf,.doc,.docx,.xls,.xlsx"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0] || null;
                    setValues((prev) => ({ ...prev, file, attachmentFileName: file?.name || '' }));
                  }}
                />
                <div className="flex items-center justify-between p-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#004990]/10 text-[#004990]">
                      <Upload className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-sm font-medium text-gray-800">Glissez-déposez un fichier ici</div>
                      <div className="text-xs text-gray-500">ou</div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="px-3 py-1.5 rounded-lg bg-[#004990] text-white text-xs hover:bg-[#0066CC]"
                  >
                    Choisir un fichier
                  </button>
                </div>
              </div>
              {values.attachmentFileName && (
                <div className="mt-2 inline-flex items-center gap-2 rounded-full bg-gray-100 px-3 py-1 text-xs text-gray-700">
                  <span className="truncate max-w-[240px]" title={values.attachmentFileName}>{values.attachmentFileName}</span>
                  <button
                    type="button"
                    className="text-gray-500 hover:text-gray-700"
                    onClick={() => setValues((prev) => ({ ...prev, file: null, attachmentFileName: '' }))}
                  >
                    ×
                  </button>
                </div>
              )}
            </div>
            {apiError && (
              <div className="text-sm text-red-600">{apiError}</div>
            )}
            <div className="flex items-center justify-end gap-3 pt-2">
              <button type="button" onClick={onClose} className="px-4 py-2 rounded-lg border border-gray-200 text-gray-700 hover:bg-gray-50">
                Annuler
              </button>
              <button
                type="submit"
                disabled={submitting}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-white text-sm font-medium shadow-sm ${submitting ? 'bg-[#004990]/70' : 'bg-[#004990] hover:bg-[#0066CC]'}`}
              >
                {submitting ? 'Envoi...' : 'Envoyer'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default MessageReplyModal;


