import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, ArrowRight, User, Phone, Shield, Building2 } from 'lucide-react';

export default function ClientLogin() {
  const navigate = useNavigate();
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    document.title = isLoginMode ? 'Connexion Client - CIH Bank' : 'Inscription Client - CIH Bank';
  }, [isLoginMode]);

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
      
      // Only allow client login
      if (data.role !== 'ROLE_CLIENT') {
        setError('Accès non autorisé. Cette page est réservée aux clients.');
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
      
      navigate('/client/dashboard');
      setIsSubmitting(false);
    } catch (err) {
      console.error('Erreur détaillée:', err);
      setError('Erreur de connexion: ' + err.message);
      setIsSubmitting(false);
    }
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    if (password !== confirmPassword) {
      setError('Les mots de passe ne correspondent pas');
      setIsSubmitting(false);
      return;
    }

    try {
      const response = await fetch('http://localhost:8080/auth/signup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          nom: lastName,
          prenom: firstName,
          email: email,
          password: password,
          telephone: phone
        }),
      });

      if (!response.ok) {
        const errorData = await response.text();
        setError(`Erreur ${response.status}: ${errorData}`);
        setIsSubmitting(false);
        return;
      }

      const successMessage = await response.text();
      setError('');
      setIsLoginMode(true);
      setEmail('');
      setPassword('');
      setFirstName('');
      setLastName('');
      setPhone('');
      setConfirmPassword('');
      alert(successMessage);
      setIsSubmitting(false);
    } catch (err) {
      console.error('Erreur détaillée:', err);
      setError('Erreur d\'inscription: ' + err.message);
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0B0B0B] relative overflow-hidden font-['Inter']">
      {/* Background Geometric Shapes - More Subtle */}
      <div className="absolute inset-0 overflow-hidden">
        {/* Floating Geometric Elements */}
        <div className="absolute top-32 left-16 w-24 h-24 border border-white/8 rotate-12 opacity-15"></div>
        <div className="absolute top-48 right-24 w-20 h-20 border border-white/8 -rotate-12 opacity-10"></div>
        <div className="absolute bottom-40 left-1/3 w-32 h-32 border border-white/8 rotate-45 opacity-8"></div>
        <div className="absolute top-1/2 right-1/4 w-16 h-16 border border-white/8 -rotate-30 opacity-12"></div>
        
        {/* Diamond Shapes */}
        <div className="absolute top-1/3 left-1/4 w-12 h-12 border border-white/8 rotate-45 opacity-15"></div>
        <div className="absolute bottom-1/3 right-1/3 w-20 h-20 border border-white/8 -rotate-45 opacity-10"></div>
        
        {/* Subtle Gradient Orbs */}
        <div className="absolute top-1/2 left-8 w-48 h-48 bg-gradient-to-r from-[#F7941D]/15 to-[#0073B5]/15 rounded-full blur-3xl"></div>
        <div className="absolute bottom-8 right-8 w-72 h-72 bg-gradient-to-l from-[#0073B5]/10 to-[#F7941D]/10 rounded-full blur-3xl"></div>
      </div>

      <div className="relative z-10 min-h-screen flex">
        {/* Left Section - CIH Bank Image */}
        <div className="hidden lg:flex lg:w-2/5 xl:w-1/2 items-center justify-center p-8">
          <div className="relative w-full h-full flex items-center justify-center">
            {/* CIH Bank Image Container */}
            <div className="relative w-full max-w-lg">
              {/* Main Image */}
              <img 
                src="/src/assets/Loginclient.png" 
                alt="CIH Bank - Client Login"
                className="w-full h-auto object-contain"
              />
            </div>
          </div>
        </div>

        {/* Right Section - Form */}
        <div className="flex-1 flex items-center justify-center p-8 lg:p-16">
          <div className="w-full max-w-md">
            {/* Form Card */}
            <div className="backdrop-blur-xl bg-black/30 border border-white/15 rounded-xl p-8 shadow-2xl">
              {/* Header */}
              <div className="text-center mb-8">
                <h2 className="text-xl font-bold text-white mb-2">
                  {isLoginMode ? 'Connexion Client' : 'Inscription Client'}
                </h2>
                <p className="text-white/60 text-sm">
                  {isLoginMode ? 'Accédez à votre compte sécurisé' : 'Créez votre compte client'}
                </p>
              </div>

              {/* Form */}
              <form className="space-y-5" onSubmit={isLoginMode ? handleLogin : handleSignup}>
                {!isLoginMode && (
                  <>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-white/80 mb-2 uppercase tracking-wide">Prénom</label>
                        <div className="relative">
                          <div className="absolute inset-y-0 left-3 flex items-center text-white/40">
                            <User size={14} />
                          </div>
                          <input
                            type="text"
                            value={firstName}
                            onChange={e => setFirstName(e.target.value)}
                            placeholder="Prénom"
                            className="w-full bg-white/5 border border-white/15 rounded-md py-2.5 pl-9 pr-3 text-white placeholder-white/40 focus:border-[#ff6a3d] focus:bg-white/8 focus:ring-1 focus:ring-[#ff6a3d]/30 transition-all duration-200 text-sm"
                            required={!isLoginMode}
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-white/80 mb-2 uppercase tracking-wide">Nom</label>
                        <div className="relative">
                          <div className="absolute inset-y-0 left-3 flex items-center text-white/40">
                            <User size={14} />
                          </div>
                          <input
                            type="text"
                            value={lastName}
                            onChange={e => setLastName(e.target.value)}
                            placeholder="Nom"
                            className="w-full bg-white/5 border border-white/15 rounded-md py-2.5 pl-9 pr-3 text-white placeholder-white/40 focus:border-[#ff6a3d] focus:bg-white/8 focus:ring-1 focus:ring-[#ff6a3d]/30 transition-all duration-200 text-sm"
                            required={!isLoginMode}
                          />
                        </div>
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-white/80 mb-2 uppercase tracking-wide">Téléphone</label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-3 flex items-center text-white/40">
                          <Phone size={14} />
                        </div>
                        <input
                          type="tel"
                          value={phone}
                          onChange={e => setPhone(e.target.value)}
                          placeholder="Numéro de téléphone"
                          className="w-full bg-white/5 border border-white/15 rounded-md py-2.5 pl-9 pr-3 text-white placeholder-white/40 focus:border-[#ff6a3d] focus:bg-white/8 focus:ring-1 focus:ring-[#ff6a3d]/30 transition-all duration-200 text-sm"
                          required={!isLoginMode}
                        />
                      </div>
                    </div>
                  </>
                )}

                <div>
                  <label className="block text-xs font-semibold text-white/80 mb-2 uppercase tracking-wide">Adresse e-mail</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-3 flex items-center text-white/40">
                      <Mail size={14} />
                    </div>
                    <input
                      type="email"
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      placeholder="votre.email@example.com"
                      className="w-full bg-white/5 border border-white/15 rounded-md py-2.5 pl-9 pr-3 text-white placeholder-white/40 focus:border-[#ff6a3d] focus:bg-white/8 focus:ring-1 focus:ring-[#ff6a3d]/30 transition-all duration-200 text-sm"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-white/80 mb-2 uppercase tracking-wide">Mot de passe</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-3 flex items-center text-white/40">
                      <Lock size={14} />
                    </div>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full bg-white/5 border border-white/15 rounded-md py-2.5 pl-9 pr-10 text-white placeholder-white/40 focus:border-[#ff6a3d] focus:bg-white/8 focus:ring-1 focus:ring-[#ff6a3d]/30 transition-all duration-200 text-sm"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(v => !v)}
                      className="absolute inset-y-0 right-3 flex items-center text-white/40 hover:text-white/60 transition-colors"
                    >
                      {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                    </button>
                  </div>
                </div>

                {!isLoginMode && (
                  <div>
                    <label className="block text-xs font-semibold text-white/80 mb-2 uppercase tracking-wide">Confirmer le mot de passe</label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-3 flex items-center text-white/40">
                        <Lock size={14} />
                      </div>
                      <input
                        type={showConfirmPassword ? 'text' : 'password'}
                        value={confirmPassword}
                        onChange={e => setConfirmPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full bg-white/5 border border-white/15 rounded-md py-2.5 pl-9 pr-10 text-white placeholder-white/40 focus:border-[#ff6a3d] focus:bg-white/8 focus:ring-1 focus:ring-[#ff6a3d]/30 transition-all duration-200 text-sm"
                        required={!isLoginMode}
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword(v => !v)}
                        className="absolute inset-y-0 right-3 flex items-center text-white/40 hover:text-white/60 transition-colors"
                      >
                        {showConfirmPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                      </button>
                    </div>
                  </div>
                )}

                {isLoginMode && (
                  <div className="flex items-center justify-between text-xs">
                    <label className="flex items-center text-white/60 hover:text-white/70 transition-colors cursor-pointer">
                      <input type="checkbox" className="mr-2 accent-[#ff6a3d]" />
                      Se souvenir de moi
                    </label>
                    <button
                      type="button"
                      className="text-[#0e5bb5] hover:text-[#4FC3F7] font-medium transition-colors"
                      onClick={() => navigate('/forgot-password')}
                    >
                      Mot de passe oublié ?
                    </button>
                  </div>
                )}

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-gradient-to-r from-[#ff6a3d] via-[#0e5bb5] to-[#ff6a3d] hover:from-[#0e5bb5] hover:via-[#ff6a3d] hover:to-[#0e5bb5] text-white font-semibold py-2.5 px-4 rounded-md transition-all duration-300 transform hover:scale-[1.02] hover:shadow-xl disabled:opacity-70 disabled:cursor-not-allowed disabled:transform-none text-sm relative overflow-hidden"
                >
                  <span className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 opacity-0 hover:opacity-100 transition-opacity duration-300"></span>
                  <span className="relative flex items-center justify-center">
                    {isSubmitting ? (
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2"></div>
                    ) : (
                      <ArrowRight size={16} className="mr-2" />
                    )}
                    {isLoginMode ? 'Se connecter' : 'Créer un compte'}
                  </span>
                </button>

                {/* Error Message */}
                {error && (
                  <div className="bg-red-500/10 border border-red-500/30 rounded-md p-3 text-red-300 text-xs">
                    {error}
                  </div>
                )}
              </form>

              {/* Toggle Mode */}
              <div className="mt-6 text-center">
                <p className="text-white/60 text-xs">
                  {isLoginMode ? 'Pas encore de compte ?' : 'Déjà un compte ?'}
                  <button
                    type="button"
                    onClick={() => setIsLoginMode(!isLoginMode)}
                    className="ml-2 text-[#0e5bb5] hover:text-[#ff6a3d] font-semibold transition-colors"
                  >
                    {isLoginMode ? 'Créer un compte' : 'Se connecter'}
                  </button>
                </p>
              </div>

             
            </div>
          </div>
        </div>
      </div>
    </div>
  );
} 