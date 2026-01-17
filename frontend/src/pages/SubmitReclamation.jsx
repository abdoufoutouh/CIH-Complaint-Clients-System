import { useEffect, useMemo, useState, useRef } from "react";
import { fetchCategories, submitReclamationMultipart } from "../services/reclamationService";

const MAX_FILE_MB = 10;
const ACCEPTED_TYPES = [
  "image/jpeg",
  "image/png",
  "application/pdf",
  "image/jpg",
];

const MAX_TITLE = 100;
const MAX_DESCRIPTION = 1000;

// Priority is now auto-assigned on backend based on category

const formatBytes = (bytes) => {
  if (!bytes && bytes !== 0) return "";
  const units = ["B", "KB", "MB", "GB"];
  let i = 0;
  let num = bytes;
  while (num >= 1024 && i < units.length - 1) {
    num /= 1024;
    i++;
  }
  return `${num.toFixed(1)} ${units[i]}`;
};

export function ReclamationForm({ onSuccess, onCancel, compact = false }) {
  const [titre, setTitre] = useState("");
  const [description, setDescription] = useState("");
  const [categorie, setCategorie] = useState("");
  // removed priorite state: auto-assigned by backend
  const [lien, setLien] = useState("");
  const [file, setFile] = useState(null);

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [toast, setToast] = useState(null);
  const [isDragging, setIsDragging] = useState(false);

  const fileInputRef = useRef(null);

  const clientId = useMemo(() => Number(localStorage.getItem("user_id")), []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const data = await fetchCategories();
        if (active) setCategories(data || []);
      } catch (e) {
        setToast({ type: "error", message: "Erreur lors du chargement des catégories" });
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const validate = () => {
    const next = {};
    if (!titre.trim()) next.titre = "Titre est requis";
    if (!description.trim()) next.description = "Description est requise";
    if (!categorie) next.categorie = "Catégorie est requise";
    // priority removed from validation
    if (file) {
      const sizeMb = file.size / (1024 * 1024);
      if (sizeMb > MAX_FILE_MB) next.file = `Fichier dépasse ${MAX_FILE_MB}MB`;
      if (!ACCEPTED_TYPES.includes(file.type)) next.file = "Type de fichier non supporté";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const onFileChange = (e) => {
    const f = e.target.files?.[0];
    setFile(f || null);
    if (f) {
      const sizeMb = f.size / (1024 * 1024);
      if (sizeMb > MAX_FILE_MB || !ACCEPTED_TYPES.includes(f.type)) {
        validate();
      }
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const f = e.dataTransfer.files?.[0];
    if (!f) return;
    setFile(f);
    const sizeMb = f.size / (1024 * 1024);
    if (sizeMb > MAX_FILE_MB || !ACCEPTED_TYPES.includes(f.type)) {
      validate();
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const openFileDialog = () => fileInputRef.current?.click();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    setToast(null);
    try {
      const payload = {
        titre: titre.trim(),
        description: description.trim(),
        categorie,
        clientId,
        lien: lien.trim() || null,
      };
      console.log("File to upload:", file);
      console.log("File size:", file?.size);
      console.log("File type:", file?.type);
      await submitReclamationMultipart(clientId, payload, file);
      setToast({ type: "success", message: "Réclamation soumise avec succès" });
      setTitre("");
      setDescription("");
      setCategorie("");
      // no priority to reset
      setLien("");
      setFile(null);
      setErrors({});
      if (onSuccess) onSuccess();
    } catch (err) {
      let msg = "Échec de la soumission";
      const status = err?.response?.status;
      const data = err?.response?.data;
      if (status === 429 && data?.error === "DAILY_LIMIT_EXCEEDED") {
        const limit = data?.limit ?? 3;
        let timeStr = "plus tard";
        try {
          if (data?.resetAt) {
            const d = new Date(data.resetAt);
            timeStr = d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
          }
        } catch {}
        msg = `Vous avez dépassé la limite quotidienne de ${limit} réclamations. Réessayez après ${timeStr}.`;
      } else if (data?.error) {
        msg = data.error;
      } else if (data?.message) {
        msg = data.message;
      }
      setToast({ type: "error", message: msg });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`${compact ? "p-0" : ""}`}>
      <div className="relative">
        <div className="absolute -inset-0.5 rounded-2xl bg-gradient-to-r from-[#004990] via-[#0066CC] to-[#4A90E2] opacity-70 blur-sm"></div>
        <div className="relative rounded-2xl bg-white/90 backdrop-blur-md border border-white/40 shadow-xl transition-all duration-300 hover:shadow-2xl">
          {/* Decorative header shapes */}
          <div className="pointer-events-none absolute -top-6 right-0 h-40 w-40 rounded-full bg-gradient-to-br from-[#004990]/20 to-[#0066CC]/10 blur-2xl" />
          <div className="pointer-events-none absolute -top-10 -left-6 h-24 w-24 rounded-full bg-orange-400/10 blur-2xl" />
          <div className="px-6 pt-5 pb-4 border-b border-white/40 bg-gradient-to-r from-white/70 to-white/60">
            <div className="flex items-center gap-3">
              <div className="w-2.5 h-2.5 rounded-full bg-orange-500 animate-pulse shadow-[0_0_0_3px_rgba(255,106,0,0.15)]" />
              <h1 className="text-xl font-semibold text-[#0f172a]">Soumettre une réclamation</h1>
              <span className="ml-auto text-[11px] px-2 py-0.5 rounded-full bg-gradient-to-r from-orange-500 to-orange-400 text-white shadow-sm">CIH Premium</span>
            </div>
            <p className="text-xs text-gray-600 mt-2">Veuillez remplir les champs requis. Les informations précises accélèrent le traitement.</p>
            {/* Stepper */}
            <div className="mt-3 flex items-center gap-2 text-[11px]">
              <span className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 bg-blue-50 text-[#004990] ring-1 ring-blue-200 shadow-sm">1. Informations</span>
              <span className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 bg-orange-50 text-orange-700 ring-1 ring-orange-200">2. Détails</span>
              <span className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 bg-gray-50 text-gray-600 ring-1 ring-gray-200">3. Validation</span>
            </div>
          </div>

          {toast && (
            <div
              className={`mx-6 mt-4 rounded-lg p-3 text-sm ${
                toast.type === "success"
                  ? "bg-green-50/80 text-green-700 border border-green-200"
                  : "bg-red-50/80 text-red-700 border border-red-200"
              }`}
            >
              {toast.message}
            </div>
          )}

          <form className="mt-4 px-6 pb-6 space-y-5" onSubmit={handleSubmit}>
            {/* Section header */}
            <div className="flex items-center gap-3 text-[#0f172a]">
              <span className="h-8 w-1.5 rounded-full bg-gradient-to-b from-[#004990] to-[#0066CC] shadow-[0_0_0_1px_rgba(0,73,144,0.15)]" />
              <div className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-[#e6f0ff] to-[#f4f8ff] text-[#004990] shadow-sm">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
                  <path d="M19.5 22.5h-15A1.5 1.5 0 013 21V3a1.5 1.5 0 011.5-1.5h9.879c.398 0 .78.158 1.06.439l3.622 3.622c.28.28.439.662.439 1.06V21a1.5 1.5 0 01-1.5 1.5zM15 2.939V6h3.061L15 2.939z" />
                </svg>
              </div>
              <div>
                <h2 className="text-lg font-semibold leading-tight">Détails de la Réclamation</h2>
                <p className="text-xs text-gray-600 -mt-0.5">Informations complètes</p>
              </div>
            </div>

            {/* Titre */}
            <div className="group rounded-xl border border-slate-200/70 bg-white/90 shadow-sm p-3.5 transition-colors hover:border-[#0066CC]/30 hover:shadow-md focus-within:ring-2 focus-within:ring-[#0066CC]/20">
              <label className="block text-[13px] font-medium text-[#0f172a]">Titre de la réclamation</label>
              <div className="relative mt-1">
                <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-[#004990]/70">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4"><path d="M3 5.25A2.25 2.25 0 015.25 3h13.5A2.25 2.25 0 0121 5.25v13.5A2.25 2.25 0 0118.75 21H5.25A2.25 2.25 0 013 18.75V5.25zM6 7.5h12v1.5H6V7.5z"/></svg>
                </span>
                <input
                  type="text"
                  value={titre}
                  onChange={(e) => setTitre(e.target.value)}
                  maxLength={MAX_TITLE}
                  className={`block w-full rounded-lg border pl-9 pr-3.5 py-2.5 text-gray-900 shadow-sm focus:outline-none focus:ring-2 focus:ring-[#0066CC] focus:border-[#0066CC] text-sm bg-white/70 ${
                    errors.titre ? 'border-red-300' : 'border-transparent'
                  }`}
                  placeholder="Sujet de votre réclamation"
                />
              </div>
              <div className="mt-1 flex items-center justify-between">
                {errors.titre ? (
                  <p className="text-xs text-red-600">{errors.titre}</p>
                ) : (
                  <p className="text-xs text-gray-500">Exemple: Problème d'accès à l'application mobile</p>
                )}
                <span className={`text-[11px] ${titre.length > MAX_TITLE - 10 ? 'text-orange-600' : 'text-gray-500'}`}>{titre.length}/{MAX_TITLE}</span>
              </div>
            </div>

            {/* Description */}
            <div className="group rounded-xl border border-slate-200/70 bg-white/90 shadow-sm p-3.5 transition-colors hover:border-[#0066CC]/30 hover:shadow-md focus-within:ring-2 focus-within:ring-[#0066CC]/20">
              <label className="block text-[13px] font-medium text-[#0f172a]">Description</label>
              <div className="relative mt-1">
                <span className="pointer-events-none absolute left-3 top-3 text-[#004990]/70">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 24 24" className="w-4 h-4"><path d="M5 6.75A.75.75 0 015.75 6h12.5a.75.75 0 010 1.5H5.75A.75.75 0 015 6.75zM5 10.25a.75.75 0 01.75-.75h12.5a.75.75 0 010 1.5H5.75a.75.75 0 01-.75-.75zM5.75 12.75A.75.75 0 005 13.5v3.75c0 .414.336.75.75.75h6.5a.75.75 0 000-1.5H6.5V13.5a.75.75 0 00-.75-.75z"/></svg>
                </span>
                <textarea
                  rows={5}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  maxLength={MAX_DESCRIPTION}
                  className={`block w-full rounded-lg border pl-9 pr-3.5 py-2.5 text-gray-900 shadow-sm focus:outline-none focus:ring-2 focus:ring-[#0066CC] focus:border-[#0066CC] text-sm bg-white/70 ${
                    errors.description ? 'border-red-300' : 'border-transparent'
                  }`}
                  placeholder="Décrivez votre problème"
                />
              </div>
              <div className="mt-1 flex items-center justify-between">
                {errors.description ? (
                  <p className="text-xs text-red-600">{errors.description}</p>
                ) : (
                  <p className="text-xs text-gray-500">Soyez précis pour un traitement plus rapide.</p>
                )}
                <span className={`text-[11px] ${description.length > MAX_DESCRIPTION - 50 ? 'text-orange-600' : 'text-gray-500'}`}>{description.length}/{MAX_DESCRIPTION}</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Catégorie */}
              <div className="group rounded-xl border border-slate-200/70 bg-white/90 shadow-sm p-3.5 transition-colors hover:border-[#0066CC]/30 hover:shadow-md focus-within:ring-2 focus-within:ring-[#0066CC]/20">
                <label className="block text-[13px] font-medium text-[#0f172a]">Catégorie</label>
                <select
                  value={categorie}
                  onChange={(e) => setCategorie(e.target.value)}
                  className={`mt-1 block w-full rounded-lg border px-3.5 py-2.5 text-gray-900 shadow-sm focus:outline-none focus:ring-2 focus:ring-[#0066CC] focus:border-[#0066CC] text-sm bg-white/70 ${
                    errors.categorie ? 'border-red-300' : 'border-transparent'
                  }`}
                >
                  <option value="">Sélectionner une catégorie</option>
                  {categories.map((c) => (
                    <option key={c.value} value={c.value}>
                      {c.label}
                    </option>
                  ))}
                </select>
                {errors.categorie && (
                  <p className="mt-1 text-xs text-red-600">{errors.categorie}</p>
                )}
              </div>

              {/* Priority selection removed: assigned automatically server-side */}
            </div>

            {/* Lien */}
            <div className="group rounded-xl border border-slate-200/70 bg-white/90 shadow-sm p-3.5 transition-colors hover:border-[#0066CC]/30 hover:shadow-md focus-within:ring-2 focus-within:ring-[#0066CC]/20">
              <label className="block text-[13px] font-medium text-[#0f172a]">Lien (optionnel)</label>
              <input
                type="url"
                value={lien}
                onChange={(e) => setLien(e.target.value)}
                className="mt-1 block w-full rounded-lg border border-transparent pl-9 pr-3.5 py-2.5 text-gray-900 shadow-sm focus:outline-none focus:ring-2 focus:ring-[#0066CC] focus:border-[#0066CC] text-sm bg-white/70"
                placeholder="https://exemple.com"
              />
              <span className="pointer-events-none absolute -mt-9 ml-3 inline-flex items-center text-[#004990]/70">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4"><path d="M13.06 7.94a1.5 1.5 0 012.12 0l.88.88a3.5 3.5 0 010 4.95l-2.83 2.83a3.5 3.5 0 01-4.95 0l-.88-.88a1.5 1.5 0 112.12-2.12l.88.88a.5.5 0 00.71 0l2.83-2.83a.5.5 0 000-.71l-.88-.88a1.5 1.5 0 010-2.12z"/></svg>
              </span>
            </div>

            {/* Pièce jointe - drag & drop */}
            <div className="group rounded-xl border border-slate-200/70 bg-white/90 shadow-sm p-3.5 transition-colors hover:border-[#0066CC]/30 hover:shadow-md">
              <label className="block text-[13px] font-medium text-[#0f172a] mb-2">Pièce jointe (optionnel)</label>
              <div
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onClick={openFileDialog}
                className={`rounded-lg border-2 border-dashed p-4 text-sm cursor-pointer transition-colors ${
                  isDragging ? 'border-[#0066CC] bg-blue-50/50' : 'border-slate-200 hover:border-[#0066CC]/50'
                }`}
              >
                {!file ? (
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3 text-gray-600">
                      <svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 24 24" className="w-5 h-5 text-[#004990]"><path d="M12 16a4 4 0 004-4V7a4 4 0 10-8 0v5a2 2 0 104 0V8h2v4a4 4 0 11-8 0V7a6 6 0 1112 0v5a6 6 0 11-12 0V9h2v3a4 4 0 004 4z"/></svg>
                      <span>Glissez-déposez un fichier ici ou cliquez pour sélectionner</span>
                    </div>
                    <span className="text-xs text-gray-500">Max {MAX_FILE_MB}MB • JPEG, PNG, PDF</span>
                  </div>
                ) : (
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-md bg-gradient-to-br from-[#e6f0ff] to-[#f4f8ff] flex items-center justify-center text-[#004990] shadow-inner">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4"><path d="M14.25 2.25H6.75A1.5 1.5 0 005.25 3.75v16.5a1.5 1.5 0 001.5 1.5h10.5a1.5 1.5 0 001.5-1.5V7.5l-4.5-5.25zM15 8.25H9V9h6v-.75z"/></svg>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-800">{file.name}</p>
                        <p className="text-xs text-gray-500">{formatBytes(file.size)}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); setFile(null); setErrors(v=>({ ...v, file: undefined })); }}
                      className="text-xs px-3 py-1.5 rounded-md border text-gray-700 hover:bg-gray-50"
                    >
                      Supprimer
                    </button>
                  </div>
                )}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept={ACCEPTED_TYPES.join(",")}
                  onChange={onFileChange}
                  className="hidden"
                />
              </div>
              {errors.file && <p className="mt-2 text-xs text-red-600">{errors.file}</p>}
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200/70">
              <button
                type="button"
                onClick={() => {
                  setTitre("");
                  setDescription("");
                  setCategorie("");
                  // no priority to reset
                  setLien("");
                  setFile(null);
                  setErrors({});
                  if (onCancel) onCancel();
                }}
                className="inline-flex items-center rounded-lg border border-[#004990]/30 bg-white/90 px-4 py-2.5 text-sm font-medium text-[#004990] hover:bg-white hover:shadow-md focus:outline-none focus:ring-2 focus:ring-[#004990]/40"
                disabled={loading}
              >
                Annuler
              </button>

              <button
                type="submit"
                disabled={loading}
                className="relative inline-flex items-center rounded-lg bg-gradient-to-r from-[#004990] to-[#0066CC] px-5 py-2.5 text-sm font-semibold text-white shadow-md hover:shadow-xl hover:from-[#004b8a] hover:to-[#0060c0] focus:outline-none focus:ring-2 focus:ring-orange-400/50 disabled:opacity-60"
              >
                <span className="absolute -inset-px rounded-lg bg-gradient-to-r from-orange-400/0 via-orange-400/0 to-orange-400/0 group-hover:via-orange-400/20 transition-colors" aria-hidden="true"></span>
                {loading ? (
                  <span className="flex items-center gap-2">
                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"></path>
                    </svg>
                    Envoi...
                  </span>
                ) : (
                  "Soumettre"
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default function SubmitReclamation() {
  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-slate-50 via-blue-50/30 to-orange-50/20 flex items-start justify-center py-10 px-4">
      <div className="w-full max-w-3xl">
        <ReclamationForm />
      </div>
    </div>
  );
}
