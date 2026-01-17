import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

// CIH colors
const CIH_RED = '#E41E26';
const CIH_BLUE = '#003D79';

const formatFullDate = (dateString) => {
  if (!dateString) return '';
  try {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric', month: 'long', day: 'numeric'
    });
  } catch {
    return String(dateString);
  }
};

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

const PrepareResponseModal = ({ isOpen, onClose, complaint, onSubmit, submitting = false, errors = {} }) => {
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [file, setFile] = useState(null);
  const [attachmentUrl, setAttachmentUrl] = useState('');
  const [attachmentFileName, setAttachmentFileName] = useState('');
  const [isFinal, setIsFinal] = useState(false);

  const subjectMax = 100;
  const descriptionMax = 2000;

  const initialFocusRef = useRef(null);
  const modalRef = useRef(null);

  // Reset state when complaint changes or modal opens
  useEffect(() => {
    if (isOpen) {
      setSubject('');
      setDescription('');
      setFile(null);
      setAttachmentUrl('');
      setAttachmentFileName('');
      setIsFinal(false);
      setTimeout(() => initialFocusRef.current?.focus(), 0);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, complaint]);

  // ESC to close
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape' && isOpen) onClose();
      if (e.key === 'Tab' && isOpen) {
        // naive focus trap
        const focusable = modalRef.current?.querySelectorAll(
          'button, [href], input, textarea, select, [tabindex]:not([tabindex="-1"])'
        );
        if (!focusable || focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey) {
          if (document.activeElement === first) {
            e.preventDefault();
            last.focus();
          }
        } else if (document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    if (isOpen) document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  const isValid = useMemo(() => {
    return subject.trim().length > 0 && description.trim().length > 0 && subject.length <= subjectMax && description.length <= descriptionMax;
  }, [subject, description]);

  const onFileChange = (e) => {
    const f = e.target.files?.[0];
    setFile(f || null);
    if (f) {
      setAttachmentFileName(f.name);
      const blob = URL.createObjectURL(f);
      setAttachmentUrl(blob);
    } else {
      setAttachmentFileName('');
      setAttachmentUrl('');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isValid || submitting) return;
    await onSubmit?.({
      subject: subject.trim(),
      description: description.trim(),
      attachmentUrl: attachmentUrl || undefined,
      attachmentFileName: attachmentFileName || undefined,
      isFinal: isFinal
    });
  };

  if (!isOpen) return null;

  const title = complaint?.titre || complaint?.tire || 'Sans titre';
  const date = complaint?.dateCreation || complaint?.date;
  const descriptionPreview = complaint?.description || '';

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/30 backdrop-blur-md"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      aria-modal
      role="dialog"
      aria-labelledby="prepare-response-title"
    >
      <div className="relative w-full max-w-md">
        <div className="absolute -inset-0.5 rounded-2xl bg-gradient-to-r from-[#004990] via-[#0066CC] to-[#4A90E2] opacity-70 blur-sm pointer-events-none"></div>
        <div
          ref={modalRef}
          className="relative rounded-2xl bg-white/90 backdrop-blur-md border border-white/40 shadow-xl overflow-hidden"
          style={{ boxShadow: '0 25px 60px rgba(0,61,121,0.25), 0 0 0 1px rgba(0,61,121,0.05)' }}
        >
          {/* Header */}
          <div className="px-5 py-4 flex items-center gap-2 border-b border-white/40 bg-gradient-to-r from-white/70 to-white/60">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full p-1.5 hover:bg-gray-100 text-gray-600"
              aria-label="Fermer"
            >
              <span aria-hidden>←</span>
            </button>
            <h2 id="prepare-response-title" className="text-sm font-semibold text-gray-800">Prepare Response</h2>
            <span className="ml-auto text-[11px] px-2 py-0.5 rounded-full bg-gradient-to-r from-orange-500 to-orange-400 text-white shadow-sm">CIH Premium</span>
          </div>

          <div className="px-5 pb-5 pt-4 space-y-5">
          {/* Complaint Summary */}
          <div className="rounded-xl overflow-hidden shadow-sm border border-gray-100">
            <div
              className="h-32 relative"
              style={{
                background: `
                  radial-gradient(120% 100% at 0% 0%, rgba(0,73,144,0.25) 0%, rgba(0,102,204,0.10) 45%, transparent 65%),
                  linear-gradient(135deg, #004990 0%, #0066CC 55%, #4A90E2 100%)
                `
              }}
            >
              {/* Decorative CIH-themed shapes */}
              <div className="pointer-events-none absolute -top-6 right-0 h-24 w-24 rounded-full bg-orange-400/20 blur-2xl" />
              <div className="pointer-events-none absolute -bottom-8 -left-8 h-28 w-28 rounded-full bg-white/20 blur-2xl" />
              <div className="absolute inset-0 bg-gradient-to-tr from-white/10 to-transparent" />
              <div className="absolute bottom-2 left-3 text-white drop-shadow">
                <div className="text-[10px] opacity-90">{formatFullDate(date)}</div>
                <div className="font-semibold text-sm">{title}</div>
              </div>
            </div>
            <div className="bg-white px-3 pt-2 pb-3">
              <div className="text-[10px] font-semibold text-gray-600 mb-1">Complaint Summary</div>
              <p className="text-xs text-gray-600 line-clamp-3">
                {descriptionPreview}
              </p>
            </div>
          </div>

            {/* Response Details */}
            <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <div className="text-xs font-semibold text-gray-700 mb-1">Response Details</div>
              <label className="block text-xs text-gray-600 mb-1" htmlFor="subject">Subject</label>
              <input
                ref={initialFocusRef}
                id="subject"
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value.slice(0, subjectMax))}
                className="w-full rounded-lg border border-transparent px-3 py-2 text-sm focus:outline-none focus:ring-2"
                style={{ boxShadow: `0 0 0 2px transparent`, outline: 'none', transition: 'box-shadow 120ms ease', borderColor: '#E5E7EB' }}
                onFocus={(e) => { e.target.style.boxShadow = `0 0 0 3px ${CIH_BLUE}33`; }}
                onBlur={(e) => { e.target.style.boxShadow = '0 0 0 2px transparent'; }}
                aria-invalid={Boolean(errors?.subject)}
                aria-describedby="subject-error subject-counter"
              />
              <div id="subject-counter" className="mt-1 flex items-center justify-between">
                <span className="text-[11px] text-gray-500">Max {subjectMax} characters</span>
                <span className="text-[11px] text-gray-500">{clamp(subject.length, 0, subjectMax)}/{subjectMax}</span>
              </div>
              {errors?.subject && (
                <div id="subject-error" className="mt-1 text-[11px] text-red-600">{errors.subject}</div>
              )}
            </div>

            <div>
              <label className="block text-xs text-gray-600 mb-1" htmlFor="description">Description</label>
              <textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value.slice(0, descriptionMax))}
                className="w-full rounded-lg border border-transparent px-3 py-2 text-sm min-h-[110px] focus:outline-none focus:ring-2"
                style={{ boxShadow: `0 0 0 2px transparent`, outline: 'none', transition: 'box-shadow 120ms ease', borderColor: '#E5E7EB' }}
                onFocus={(e) => { e.target.style.boxShadow = `0 0 0 3px ${CIH_BLUE}33`; }}
                onBlur={(e) => { e.target.style.boxShadow = '0 0 0 2px transparent'; }}
                aria-invalid={Boolean(errors?.description)}
                aria-describedby="description-error description-counter"
              />
              <div id="description-counter" className="mt-1 flex items-center justify-between">
                <span className="text-[11px] text-gray-500">Max {descriptionMax} characters</span>
                <span className="text-[11px] text-gray-500">{clamp(description.length, 0, descriptionMax)}/{descriptionMax}</span>
              </div>
              {errors?.description && (
                <div id="description-error" className="mt-1 text-[11px] text-red-600">{errors.description}</div>
              )}
            </div>

            <div>
              <div className="text-xs font-semibold text-gray-700 mb-1">Attachment (Optional)</div>
              <div className="rounded-xl border border-dashed border-gray-300 p-4 text-center">
                <div className="text-xs font-semibold text-gray-700 mb-1">Upload Attachment</div>
                <div className="text-[11px] text-gray-500 mb-2">Supported formats: PDF, Word, Image</div>
                <label className="inline-flex items-center justify-center px-3 py-1.5 rounded-lg text-xs font-medium text-white cursor-pointer"
                  style={{ background: CIH_BLUE }}>
                  <input type="file" className="hidden" onChange={onFileChange} />
                  Choose File
                </label>
                {attachmentFileName && (
                  <div className="mt-2 text-[11px] text-gray-600">{attachmentFileName}</div>
                )}
              </div>
            </div>

            {/* Final Response Checkbox */}
            <div className="flex items-center space-x-3 p-3 rounded-lg border border-orange-200 bg-orange-50">
              <input
                type="checkbox"
                id="isFinal"
                checked={isFinal}
                onChange={(e) => setIsFinal(e.target.checked)}
                className="w-4 h-4 text-orange-600 bg-gray-100 border-gray-300 rounded focus:ring-orange-500 focus:ring-2"
              />
              <label htmlFor="isFinal" className="text-sm font-medium text-orange-800">
                Marquer comme réponse finale
              </label>
              <div className="ml-2">
                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-orange-100 text-orange-800">
                  ⚠️ Attention
                </span>
              </div>
            </div>
            <div className="text-xs text-orange-700 bg-orange-50 p-2 rounded-lg border border-orange-200">
              <strong>Note :</strong> Si cette case est cochée, la réclamation sera automatiquement marquée comme résolue et ne pourra plus être modifiée.
            </div>

            <div className="flex items-center justify-between pt-1">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-lg text-sm font-medium border border-[#004990]/30 text-[#004990] bg-white/90 hover:bg-white hover:shadow-md"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!isValid || submitting}
                className={`px-4 py-2 rounded-lg text-sm font-semibold text-white shadow ${(!isValid || submitting) ? 'opacity-80 cursor-not-allowed' : 'hover:brightness-95'}`}
                style={{ background: CIH_RED }}
                aria-busy={submitting}
              >
                {submitting ? 'Preparing...' : 'Prepare Response'}
              </button>
            </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  , document.body);
};

export default PrepareResponseModal;


