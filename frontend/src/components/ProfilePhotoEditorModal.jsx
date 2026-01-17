import React, { useEffect, useRef, useState } from 'react';

// Compact, reusable photo editor modal (crop/zoom/rotate)
// Props:
// - isOpen: boolean
// - initialUrl: string | null (existing URL to load)
// - onClose: () => void
// - onSave: (file: File) => Promise<void>  // caller uploads; modal handles progress/disable
// UI labels in French per requirements

const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

const ProfilePhotoEditorModal = ({ isOpen, initialUrl, onClose, onSave }) => {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const imgRef = useRef(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [hasChanges, setHasChanges] = useState(false);
  const [maskCircle, setMaskCircle] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0); // degrees 0,90,180,270
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [drag, setDrag] = useState(null);
  const [imageUrl, setImageUrl] = useState(initialUrl || null);
  const [naturalSize, setNaturalSize] = useState({ w: 0, h: 0 });

  useEffect(() => {
    setImageUrl(initialUrl || null);
    setZoom(1);
    setRotation(0);
    setOffset({ x: 0, y: 0 });
    setHasChanges(false);
    setError('');
  }, [initialUrl, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') {
        if (hasChanges) {
          if (!window.confirm('Vos modifications seront perdues. Continuer ?')) return;
        }
        onClose();
      }
    };
    document.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [isOpen, hasChanges, onClose]);

  useEffect(() => {
    if (!imageUrl || !canvasRef.current) return;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      imgRef.current = img;
      setNaturalSize({ w: img.naturalWidth, h: img.naturalHeight });
      draw();
    };
    img.onerror = () => setError("Impossible de charger l'image");
    img.src = imageUrl;
  }, [imageUrl]);

  useEffect(() => { draw(); }, [zoom, rotation, offset, maskCircle]);

  const draw = () => {
    const canvas = canvasRef.current;
    const img = imgRef.current;
    if (!canvas || !img) return;
    const ctx = canvas.getContext('2d');
    const size = Math.min(containerRef.current?.clientWidth || 320, 360);
    canvas.width = size;
    canvas.height = size;
    // Fill background (neutral) to avoid transparency / EXIF, etc.
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, size, size);

    ctx.save();
    // Move to center
    ctx.translate(size / 2 + offset.x, size / 2 + offset.y);
    ctx.rotate((rotation * Math.PI) / 180);
    const scale = zoom;
    ctx.scale(scale, scale);

    // Fit image so that min dimension covers the square initially
    const iw = img.naturalWidth;
    const ih = img.naturalHeight;
    const fitScale = Math.max(size / iw, size / ih);
    ctx.drawImage(img, -iw * fitScale / 2, -ih * fitScale / 2, iw * fitScale, ih * fitScale);
    ctx.restore();

    if (maskCircle) {
      ctx.globalCompositeOperation = 'destination-in';
      ctx.beginPath();
      ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
      ctx.closePath();
      ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
    }
  };

  const onMouseDown = (e) => {
    setDrag({ x: e.clientX, y: e.clientY, start: { ...offset } });
  };
  const onMouseMove = (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    const dy = e.clientY - drag.y;
    setOffset({ x: clamp(drag.start.x + dx, -200, 200), y: clamp(drag.start.y + dy, -200, 200) });
    setHasChanges(true);
  };
  const onMouseUp = () => setDrag(null);

  const handleReplace = (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    if (!/image\/(jpeg|png|webp)/.test(file.type)) {
      setError("Format d’image non pris en charge.");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError('Taille du fichier trop grande.');
      return;
    }
    const url = URL.createObjectURL(file);
    setImageUrl(url);
    setHasChanges(true);
  };

  const exportEdited = async () => {
    const canvas = canvasRef.current;
    if (!canvas) throw new Error('Canvas non initialisé');
    // Resize to sensible target (max 1024)
    const target = Math.min(1024, canvas.width);
    const out = document.createElement('canvas');
    out.width = target;
    out.height = target;
    const ctx = out.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, target, target);
    ctx.drawImage(canvas, 0, 0, target, target);

    const blob = await new Promise((resolve) => out.toBlob(resolve, 'image/jpeg', 0.9));
    if (!blob) throw new Error("Échec de l'export");
    const file = new File([blob], 'profile-photo.jpg', { type: 'image/jpeg' });
    return file;
  };

  const handleSave = async () => {
    try {
      setLoading(true);
      setError('');
      const file = await exportEdited();
      await onSave(file);
      onClose();
    } catch (e) {
      setError("Échec de l’enregistrement. Veuillez réessayer.");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onMouseMove={onMouseMove} onMouseUp={onMouseUp}></div>
      <div className="absolute inset-0 flex items-center justify-center p-4">
        <div ref={containerRef} className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-4 sm:p-6 relative">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Photo de profil</h3>
          <div className="flex flex-col gap-4">
            <div className="relative mx-auto" onMouseDown={onMouseDown}>
              <canvas ref={canvasRef} role="img" aria-label="Aperçu de la photo" className={`rounded-xl border border-gray-200 ${maskCircle ? 'rounded-full' : ''}`}></canvas>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button type="button" className="px-3 py-2 text-sm rounded-lg bg-gray-100 text-gray-700 hover:bg-gray-200" onClick={() => { setRotation((r) => (r + 90) % 360); setHasChanges(true); }}>Rotation 90°</button>
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-600">Zoom</span>
                <input type="range" min="0.5" max="3" step="0.01" value={zoom} onChange={(e) => { setZoom(parseFloat(e.target.value)); setHasChanges(true); }} />
              </div>
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input type="checkbox" className="rounded" checked={maskCircle} onChange={(e) => { setMaskCircle(e.target.checked); setHasChanges(true); }} />
                <span className="text-sm text-gray-700">Masque circulaire</span>
              </label>
              <label className="px-3 py-2 text-sm rounded-lg bg-blue-600 text-white hover:bg-blue-700 cursor-pointer">
                Remplacer la photo
                <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={handleReplace} />
              </label>
              {hasChanges && (
                <button type="button" className="px-3 py-2 text-sm rounded-lg bg-gray-100 text-gray-700 hover:bg-gray-200" onClick={() => { setZoom(1); setRotation(0); setOffset({ x: 0, y: 0 }); setMaskCircle(false); setImageUrl(initialUrl || null); setHasChanges(false); }}>Réinitialiser</button>
              )}
            </div>
          </div>
          {error && <div className="mt-3 text-sm text-red-600">{error}</div>}
          <div className="mt-6 flex items-center justify-end gap-3">
            <button type="button" className="px-4 py-2 rounded-lg bg-gray-100 text-gray-700 hover:bg-gray-200" onClick={() => { if (!hasChanges || window.confirm('Vos modifications seront perdues. Continuer ?')) onClose(); }}>Annuler</button>
            <button type="button" disabled={!hasChanges || loading} className={`px-4 py-2 rounded-lg text-white ${(!hasChanges || loading) ? 'bg-[#004990]/60 cursor-not-allowed' : 'bg-[#004990] hover:bg-[#0066CC]'}`} onClick={handleSave}>
              {loading ? 'Enregistrement…' : 'Enregistrer'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePhotoEditorModal;

