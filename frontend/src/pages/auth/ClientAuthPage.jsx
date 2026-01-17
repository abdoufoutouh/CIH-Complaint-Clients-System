import React, { useState, useEffect } from 'react';
import AuthLayout from '../../components/layout/AuthLayout.jsx';
import LoginForm from '../../components/feautures/auth/components/LoginForm.jsx';
import apiClient from '../../services/apiClient';

function SignupForm({ onSuccess }) {
  const [form, setForm] = useState({ nom: '', prenom: '', email: '', password: '', telephone: '', adresse: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const onChange = (e) => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await apiClient.post('/auth/signup', form);
      if (res?.status === 200) {
        onSuccess?.();
      } else {
        setError('Inscription échouée');
      }
    } catch (err) {
      const msg = err?.response?.data || err?.message || 'Erreur réseau';
      setError(typeof msg === 'string' ? msg : 'Inscription échouée');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={submit} className="w-full space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="mb-2 block text-xs font-medium text-white/80">Prénom *</label>
          <input name="prenom" required value={form.prenom} onChange={onChange} className="w-full rounded-lg border bg-white/10 py-2 px-3 text-sm text-white border-white/10"/>
        </div>
        <div>
          <label className="mb-2 block text-xs font-medium text-white/80">Nom *</label>
          <input name="nom" required value={form.nom} onChange={onChange} className="w-full rounded-lg border bg-white/10 py-2 px-3 text-sm text-white border-white/10"/>
        </div>
      </div>
      <div>
        <label className="mb-2 block text-xs font-medium text-white/80">Email *</label>
        <input type="email" name="email" required value={form.email} onChange={onChange} className="w-full rounded-lg border bg-white/10 py-2 px-3 text-sm text-white border-white/10"/>
      </div>
      <div>
        <label className="mb-2 block text-xs font-medium text-white/80">Mot de passe *</label>
        <input type="password" name="password" required minLength={6} value={form.password} onChange={onChange} className="w-full rounded-lg border bg-white/10 py-2 px-3 text-sm text-white border-white/10"/>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="mb-2 block text-xs font-medium text-white/80">Téléphone</label>
          <input name="telephone" value={form.telephone} onChange={onChange} className="w-full rounded-lg border bg-white/10 py-2 px-3 text-sm text-white border-white/10"/>
        </div>
        <div>
          <label className="mb-2 block text-xs font-medium text-white/80">Adresse</label>
          <input name="adresse" value={form.adresse} onChange={onChange} className="w-full rounded-lg border bg-white/10 py-2 px-3 text-sm text-white border-white/10"/>
        </div>
      </div>
      {error && <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-2 text-xs text-red-200">{error}</div>}
      <button type="submit" disabled={submitting} className="group relative w-full overflow-hidden rounded-lg bg-[#0e5bb5] py-2 text-sm font-semibold text-white transition hover:bg-[#0b4b95] disabled:opacity-70">Créer mon compte</button>
    </form>
  );
}

export default function ClientAuthPage() {
  const [tab, setTab] = useState('login');
  useEffect(() => { document.title = 'Connexion / Inscription - CIH'; }, []);
  return (
    <AuthLayout>
      <div className="w-full">
        <div className="mb-5 flex w-full rounded-lg bg:white/10 p-1 text-white/80">
          <button onClick={() => setTab('login')} className={`flex-1 rounded-md py-2 text-sm ${tab==='login' ? 'bg-white/20' : ''}`}>Se connecter</button>
          <button onClick={() => setTab('signup')} className={`flex-1 rounded-md py-2 text-sm ${tab==='signup' ? 'bg-white/20' : ''}`}>S'inscrire</button>
        </div>
        {tab === 'login' ? (
          <LoginForm />
        ) : (
          <SignupForm onSuccess={() => setTab('login')} />
        )}
      </div>
    </AuthLayout>
  );
}

