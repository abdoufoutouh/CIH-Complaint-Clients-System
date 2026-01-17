import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, ArrowRight } from 'lucide-react';
import cihBankImg from '../assets/cih_bank.png';

export default function StaffLogin() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [emailError, setEmailError] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);
    
    try {
      const response = await fetch('http://localhost:8080/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: email,
          password: password
        }),
      });

      if (!response.ok) {
        const errorData = await response.text();
        setError(`Erreur ${response.status}: ${errorData}`);
        setIsSubmitting(false);
        return;
      }

      const data = await response.json();
      
      // Only allow admin and agent login
      if (data.role !== 'ROLE_ADMIN' && data.role !== 'ROLE_AGENT') {
        setError('Accès non autorisé. Cette page est réservée au personnel CIH.');
        setIsSubmitting(false);
        return;
      }

      localStorage.setItem('jwt_token', data.token);
      localStorage.setItem('user_nom', data.nom);
      localStorage.setItem('user_prenom', data.prenom);
      localStorage.setItem('user_role', data.role);
      if (data.userId) {
        localStorage.setItem('user_id', String(data.userId));
      }
      localStorage.setItem('user_message', data.message);
      localStorage.setItem('user_profile_image_url', data.profile_image_url);
      
      // Redirect based on role
      if (data.role === 'ROLE_ADMIN') {
        navigate('/admin/dashboard');
      } else if (data.role === 'ROLE_AGENT') {
        navigate('/agent/dashboard');
      }
      
      setIsSubmitting(false);
    } catch (err) {
      console.error('Erreur détaillée:', err);
      setError('Erreur de connexion: ' + err.message);
      setIsSubmitting(false);
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-[#0b1220] via-[#0a0f1a] to-[#0b1220]">
      {/* Ambient decorative blobs */}
      <div className="pointer-events-none absolute -top-32 -left-16 h-80 w-80 rounded-full bg-[#0e5bb5]/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -right-16 h-96 w-96 rounded-full bg-[#ff6a3d]/20 blur-3xl" />

      <div className="relative flex min-h-screen w-full items-stretch">
        {/* Left image panel only - flush to the left, half screen */}
        <div className="relative hidden w-1/2 overflow-hidden md:block">
          <img
            src={cihBankImg}
            alt="CIH Bank"
            className="absolute inset-0 h-full w-full object-contain object-bottom"
          />
        </div>

        {/* Right auth card - takes the other half */}
        <div className="flex w-full items-center justify-center p-6 md:w-1/2">
          <div className="relative w-full max-w-md rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl shadow-[0_10px_60px_-10px_rgba(0,0,0,0.6)]">
            <div className="absolute -top-10 right-6 hidden h-24 w-24 rounded-full bg-[#0e5bb5]/20 blur-2xl md:block" />
            <div className="absolute -bottom-10 left-6 hidden h-24 w-24 rounded-full bg-[#ff6a3d]/20 blur-2xl md:block" />
            
            <div className="flex w-full flex-col items-center">
              <div className="mb-5 w-full text-center">
                <h1 className="text-2xl font-semibold tracking-tight text-white">Connexion Personnel</h1>
                <p className="text-xs text-white/70">Accédez à votre espace sécurisé</p>
              </div>

              <form className="w-full space-y-4" onSubmit={handleLogin}>
                <div>
                  <label className="mb-2 block text-xs font-medium text-white/80">Adresse e-mail</label>
                  <div className="group relative">
                    <div className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-white/60">
                      <Mail size={16} />
                    </div>
                    <input
                      type="email"
                      value={email}
                      onChange={e => {
                        setEmail(e.target.value);
                        setEmailError('');
                      }}
                      placeholder="votre.email@example.com"
                      aria-invalid={emailError ? 'true' : 'false'}
                      className={`w-full rounded-lg border bg-white/10 py-2 pl-9 pr-3 text-sm text-white placeholder-white/40 outline-none transition focus:bg-white/15 focus:ring-2 focus:ring-[#0e5bb5]/30 ${emailError ? 'border-red-400 focus:border-red-400' : 'border-white/10 focus:border-[#0e5bb5]'}`}
                      required
                    />
                  </div>
                  {emailError && (
                    <p className="mt-1 text-[11px] text-red-300">{emailError}</p>
                  )}
                </div>

                <div>
                  <label className="mb-2 block text-xs font-medium text-white/80">Mot de passe</label>
                  <div className="relative">
                    <div className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-white/60">
                      <Lock size={16} />
                    </div>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full rounded-lg border border-white/10 bg-white/10 py-2 pl-9 pr-10 text-sm text-white placeholder-white/40 outline-none transition focus:border-[#0e5bb5] focus:bg-white/15 focus:ring-2 focus:ring-[#0e5bb5]/30"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(v => !v)}
                      className="absolute inset-y-0 right-2 flex items-center rounded px-2 text-white/60 hover:text-white/90"
                      aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-2 text-xs text-white/80">
                    <input type="checkbox" className="accent-[#0e5bb5]" />
                    Se souvenir de moi
                  </label>
                  <button
                    type="button"
                    className="text-xs font-medium text-[#7db2ff] hover:text-white"
                    onClick={() => navigate('/forgot-password')}
                  >
                    Mot de passe oublié ?
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="group relative w-full overflow-hidden rounded-lg bg-[#0e5bb5] py-2 text-sm font-semibold text-white transition hover:bg-[#0b4b95] disabled:opacity-70"
                >
                  <span className="relative z-10 inline-flex items-center gap-2">
                    Se connecter
                    <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" />
                  </span>
                  <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-white/0 via-white/30 to-white/0 opacity-40 transition group-hover:translate-x-0" />
                </button>

                {error && (
                  <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-2 text-xs text-red-200">
                    {error}
                  </div>
                )}
                
                <div className="mt-6 text-center">
                  <button
                    type="button"
                    onClick={() => navigate('/login')}
                    className="text-white/40 hover:text-white/50 text-xs transition-colors"
                  >
                    Accès client CIH
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
} 
