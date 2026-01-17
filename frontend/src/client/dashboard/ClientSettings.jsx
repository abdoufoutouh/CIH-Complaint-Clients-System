import React, { useState, useEffect, useRef } from 'react';
import ClientSidebar from './components/ClientSidebar';
import ClientTopNavbar from './components/ClientTopNavbar';
import ChangePasswordModal from '../../agent/complaints/ChangePasswordModal';
// Replaced dedicated uploader with inline clickable avatar (same flow as admin)
import { uploadProfilePhoto, getProfilePhotoUrl } from '../../services/profileService';
import { useClient } from '../../context/ClientContext';
import api from '../../services/api';
import ProfilePhotoEditorModal from '../../components/ProfilePhotoEditorModal';
import { Lock, Info, LifeBuoy, User, Mail, Smartphone, Edit3, Save, X, CheckCircle, AlertCircle, Shield, Clock, Globe, FileText } from 'lucide-react';

const ToggleSwitch = ({ label, enabled, onChange, disabled = false, description = "" }) => (
    <div className="flex items-center justify-between py-3">
        <div className="flex-1">
            <span className={`text-sm font-medium ${disabled ? 'text-gray-400' : 'text-gray-700'}`}>{label}</span>
            {description && (
                <p className="text-xs text-gray-500 mt-1">{description}</p>
            )}
        </div>
        <button
            onClick={onChange}
            disabled={disabled}
            className={`relative inline-flex items-center h-6 rounded-full w-11 transition-colors disabled:cursor-not-allowed ${
                enabled ? 'bg-blue-600' : 'bg-gray-300'
            } ${disabled ? 'opacity-50' : ''}`}
        >
            <span className={`inline-block w-4 h-4 transform bg-white rounded-full transition-transform ${
                enabled ? 'translate-x-6' : 'translate-x-1'
            }`} />
        </button>
    </div>
);

const SettingsCard = ({ title, icon: Icon, children, className = "" }) => (
    <div className={`bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden ${className}`}>
        <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
            <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                    <Icon className="w-5 h-5 text-blue-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
            </div>
        </div>
        <div className="p-6">
            {children}
        </div>
    </div>
);

function ClientSettings() {
    const { client, loading, fetchClientProfile, updateClientProfile } = useClient();
    const fileInputRef = useRef(null);
    const [avatarUploading, setAvatarUploading] = useState(false);
    const [localClient, setLocalClient] = useState({
        nom: 'Client',
        prenom: 'Nom',
        email: 'client@example.com',
        telephone: '+212 6 12 34 56 78',
        adresse: '123 Rue Mohammed V, Casablanca, Maroc',
        role: 'ROLE_CLIENT',
        profile_image_url: null
    });
    const [error, setError] = useState(null);
    const [isEditingProfile, setIsEditingProfile] = useState(false);
    const [editFormData, setEditFormData] = useState({
        nom: 'Client',
        prenom: 'Nom',
        email: 'client@example.com',
        telephone: '+212 6 12 34 56 78',
        adresse: '123 Rue Mohammed V, Casablanca, Maroc'
    });
    const [saveLoading, setSaveLoading] = useState(false);
    const [successMessage, setSuccessMessage] = useState('');
    const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
    const [displayImageUrl, setDisplayImageUrl] = useState(localStorage.getItem('user_profile_image_download_url') || null);
    const [editorOpen, setEditorOpen] = useState(false);

    // Notifications supprimées

    // Get user info from localStorage
    const userId = localStorage.getItem('user_id');
    const validUserId = userId && userId !== 'null' && userId !== 'undefined' ? userId : '1'; // Fallback to 1 for demo
    const isAuthenticated = localStorage.getItem('jwt_token');

    useEffect(() => {
        if (client) {
            setLocalClient(client);
            setEditFormData({
                nom: client.nom || '',
                prenom: client.prenom || '',
                email: client.email || '',
                telephone: client.telephone || '',
                adresse: client.adresse || ''
            });
            // Prefer presigned URL if provided by backend
            if (client.profile_image_download_url) {
                setDisplayImageUrl(client.profile_image_download_url);
                localStorage.setItem('user_profile_image_download_url', client.profile_image_download_url);
            } else if (client.profile_image_url) {
                // If only stored key exists, resolve to presigned URL
                (async () => {
                    try {
                        const presigned = await getProfilePhotoUrl(client.profile_image_url);
                        if (presigned) {
                            setDisplayImageUrl(presigned);
                            localStorage.setItem('user_profile_image_download_url', presigned);
                        }
                    } catch (_) {
                        setDisplayImageUrl(null);
                    }
                })();
            } else {
                setDisplayImageUrl(null);
            }
        }
    }, [client]);

    // Ensure we fetch the profile from DB when landing on the page
    useEffect(() => {
        const clientId = localStorage.getItem('user_id');
        if (!client && clientId) {
            fetchClientProfile(clientId).catch(() => {});
        }
    }, [client, fetchClientProfile]);

    const handleAvatarClick = () => {
        setEditorOpen(true);
    };

    const handleAvatarFileChange = async (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        try {
            setAvatarUploading(true);
            setSuccessMessage('');
            const clientId = localStorage.getItem('user_id');
            const result = await uploadProfilePhoto(clientId, file);
            // Update local state
            setLocalClient(prev => ({
                ...prev,
                profile_image_url: result.fileName || prev.profile_image_url,
                profile_image_download_url: result.downloadUrl || prev.profile_image_download_url
            }));
            if (result.downloadUrl) {
                setDisplayImageUrl(result.downloadUrl);
            }
            // Persist to localStorage for navbar immediate refresh
            localStorage.setItem('user_profile_image_url', result.fileName || '');
            if (result.downloadUrl) {
                localStorage.setItem('user_profile_image_download_url', result.downloadUrl);
            }
            // Persist to backend entity as well to keep profile consistent
            try {
                await api.put(`/api/clients/${clientId}/profile`, { profile_image_url: result.fileName });
            } catch (_) {}
            setSuccessMessage('Photo de profil mise à jour avec succès');
        } catch (err) {
            setError(err?.response?.data?.error || "Erreur lors de l'upload de la photo");
        } finally {
            setAvatarUploading(false);
            if (e.target) e.target.value = '';
        }
    };

    // Set page title
    useEffect(() => {
        document.title = "Client | Paramètres - CIH";
    }, []);

    const handleProfileSave = async () => {
        setSaveLoading(true);
        setError(null);
        try {
            const clientId = localStorage.getItem('user_id');
            if (!clientId) throw new Error('Client ID introuvable');
            const payload = {
                nom: editFormData.nom,
                prenom: editFormData.prenom,
                email: editFormData.email,
                telephone: editFormData.telephone,
                adresse: editFormData.adresse,
                profile_image_url: localClient.profile_image_url || null
            };
            const res = await api.put(`/api/clients/${clientId}/profile`, payload);
            const updated = res.data;
            setLocalClient(updated);
            updateClientProfile(updated);
            // keep localStorage in sync for navbar reuse
            localStorage.setItem('user_nom', updated.nom || '');
            localStorage.setItem('user_prenom', updated.prenom || '');
            localStorage.setItem('user_email', updated.email || '');
            localStorage.setItem('user_profile_image_url', updated.profile_image_url || '');
            setIsEditingProfile(false);
            setSuccessMessage('Profil mis à jour avec succès');
            setTimeout(() => setSuccessMessage(''), 3000);
        } catch (err) {
            setError(err?.response?.data?.error || 'Erreur lors de la mise à jour du profil.');
            setTimeout(() => setError(null), 5000);
        } finally {
            setSaveLoading(false);
        }
    };

    const handleSaveNotifications = async () => {
        setSaveLoading(true);
        try {
            // Simulate API call
            await new Promise(resolve => setTimeout(resolve, 1000));
            setSuccessMessage('Préférences de notification enregistrées');
            setTimeout(() => setSuccessMessage(''), 3000);
        } catch (err) {
            setError('Erreur lors de la sauvegarde des notifications.');
            setTimeout(() => setError(null), 5000);
        } finally {
            setSaveLoading(false);
        }
    };

    const handleInputChange = (field, value) => {
        setEditFormData(prev => ({ ...prev, [field]: value }));
    };

    if (loading) {
        return (
            <div className="flex h-screen w-full bg-gray-50 overflow-hidden">
                <ClientSidebar />
                <div className="flex-1 flex flex-col">
                    <ClientTopNavbar />
                    <main className="flex-1 flex items-center justify-center">
                        <div className="text-center">
                            <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                            <p className="text-gray-600">Chargement des paramètres...</p>
                        </div>
                    </main>
                </div>
            </div>
        );
    }

    return (
        <div className="flex h-screen w-full bg-gray-50 overflow-hidden">
            <ClientSidebar onNewComplaint={() => {}} />
            <div className="flex-1 flex flex-col ml-56">
                <ClientTopNavbar />
                <main className="flex-1 overflow-y-auto p-4 md:p-8 space-y-8">
                    {/* Header */}
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Paramètres du Compte</h1>
                        <p className="mt-2 text-gray-600">
                            Gérez vos informations personnelles, vos préférences et vos paramètres de sécurité.
                        </p>
                    </div>

                    {/* Success/Error Messages */}
                    {successMessage && (
                        <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex items-center gap-3">
                            <CheckCircle className="w-5 h-5 text-green-600" />
                            <span className="text-green-700">{successMessage}</span>
                        </div>
                    )}

                    {error && (
                        <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-center gap-3">
                            <AlertCircle className="w-5 h-5 text-red-600" />
                            <span className="text-red-700">{error}</span>
                        </div>
                    )}

                    <div className="space-y-8">
                        {/* Profile Information */}
                        <SettingsCard title="Informations du Profil" icon={User}>
                            <div className="space-y-6">
                                {/* Profile Header */}
                                <div className="flex items-center gap-6">
                                    {(displayImageUrl || localClient.profile_image_url || localClient.profile_image_download_url) ? (
                                        <img
                                            src={displayImageUrl || localClient.profile_image_download_url || (localClient.profile_image_url)}
                                            alt="Photo de profil"
                                            className="w-20 h-20 rounded-full object-cover cursor-pointer"
                                            onClick={handleAvatarClick}
                                            onError={(e) => {
                                                e.currentTarget.style.display = 'none';
                                                e.currentTarget.nextElementSibling.style.display = 'flex';
                                            }}
                                        />
                                    ) : null}
                                    <div className={`w-20 h-20 bg-gradient-to-r from-[#004990] to-[#0066CC] rounded-full flex items-center justify-center text-white font-semibold text-xl ${(displayImageUrl || localClient.profile_image_url || localClient.profile_image_download_url) ? 'hidden' : ''} cursor-pointer`} onClick={handleAvatarClick}>
                                        {localClient.prenom?.[0]}{localClient.nom?.[0]}
                                    </div>
                                    <input ref={fileInputRef} type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={handleAvatarFileChange} />
                                    <div className="flex-1">
                                        <h2 className="text-2xl font-bold text-gray-900">
                                            {localClient.prenom} {localClient.nom}
                                        </h2>
                                        <p className="text-gray-600">Client CIH Bank</p>
                                    </div>
                                    <button
                                        onClick={() => setIsEditingProfile(!isEditingProfile)}
                                        className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-blue-600 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors"
                                    >
                                        <Edit3 className="w-4 h-4" />
                                        {isEditingProfile ? 'Annuler' : 'Modifier'}
                                    </button>
                                </div>

                                {/* Profile Details */}
                                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                                    {/* Column 1 - Personal Info */}
                                    <div className="space-y-6">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-3">Nom</label>
                                            {isEditingProfile ? (
                                                <input
                                                    type="text"
                                                    value={editFormData.nom}
                                                    onChange={(e) => handleInputChange('nom', e.target.value)}
                                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
                                                />
                                            ) : (
                                                <p className="text-gray-900 font-medium text-lg">{localClient.nom}</p>
                                            )}
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-3">Email</label>
                                            {isEditingProfile ? (
                                                <input
                                                    type="email"
                                                    value={editFormData.email}
                                                    onChange={(e) => handleInputChange('email', e.target.value)}
                                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
                                                />
                                            ) : (
                                                <p className="text-gray-900 font-medium text-lg">{localClient.email}</p>
                                            )}
                                        </div>
                                    </div>

                                    {/* Column 2 - Contact Info */}
                                    <div className="space-y-6">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-3">Prénom</label>
                                            {isEditingProfile ? (
                                                <input
                                                    type="text"
                                                    value={editFormData.prenom}
                                                    onChange={(e) => handleInputChange('prenom', e.target.value)}
                                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
                                                />
                                            ) : (
                                                <p className="text-gray-900 font-medium text-lg">{localClient.prenom}</p>
                                            )}
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-3">Téléphone</label>
                                            {isEditingProfile ? (
                                                <input
                                                    type="tel"
                                                    value={editFormData.telephone}
                                                    onChange={(e) => handleInputChange('telephone', e.target.value)}
                                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
                                                />
                                            ) : (
                                                <p className="text-gray-900 font-medium text-lg">{localClient.telephone}</p>
                                            )}
                                        </div>
                                    </div>

                                    {/* Column 3 - Address */}
                                    <div className="lg:col-span-1">
                                        <label className="block text-sm font-medium text-gray-700 mb-3">Adresse</label>
                                        {isEditingProfile ? (
                                            <textarea
                                                value={editFormData.adresse}
                                                onChange={(e) => handleInputChange('adresse', e.target.value)}
                                                rows={4}
                                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors resize-none"
                                                placeholder="Entrez votre adresse complète..."
                                            />
                                                                                    ) : (
                                                <p className="text-gray-900 font-medium text-lg leading-relaxed">{localClient.adresse}</p>
                                            )}
                                    </div>
                                </div>

                                {/* Save Button */}
                                {isEditingProfile && (
                                    <div className="flex justify-center gap-4 pt-8 border-t border-gray-200">
                                        <button
                                            onClick={() => setIsEditingProfile(false)}
                                            className="px-8 py-3 text-gray-700 bg-gray-100 rounded-xl font-medium hover:bg-gray-200 transition-colors shadow-sm"
                                        >
                                            Annuler
                                        </button>
                                        <button
                                            onClick={handleProfileSave}
                                            disabled={saveLoading}
                                            className="px-8 py-3 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 transition-colors disabled:opacity-50 flex items-center gap-2 shadow-sm"
                                        >
                                            {saveLoading ? (
                                                <>
                                                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                                    Enregistrement...
                                                </>
                                            ) : (
                                                <>
                                                    <Save className="w-5 h-5" />
                                                    Enregistrer les modifications
                                                </>
                                            )}
                                        </button>
                                    </div>
                                )}
                            </div>
                        </SettingsCard>

                        {/* Security Settings */}
                        <SettingsCard title="Sécurité" icon={Shield}>
                            <div className="space-y-4">
                                <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                                    <div>
                                        <h4 className="font-medium text-gray-900">Mot de passe</h4>
                                        <p className="text-sm text-gray-500">Modifiez votre mot de passe pour sécuriser votre compte</p>
                                    </div>
                                    <button 
                                        onClick={() => setIsPasswordModalOpen(true)}
                                        className="px-4 py-2 text-sm font-medium text-blue-600 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors"
                                    >
                                        Modifier
                                    </button>
                                </div>
                                
                                <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg opacity-50">
                                    <div>
                                        <h4 className="font-medium text-gray-900">Authentification à deux facteurs (2FA)</h4>
                                        <p className="text-sm text-gray-500">Ajoutez une couche de sécurité supplémentaire</p>
                                    </div>
                                    <span className="text-sm text-gray-400">Bientôt disponible</span>
                                </div>

                                <div className="bg-gray-50 rounded-lg p-4">
                                    <div className="flex items-center gap-3">
                                        <Clock className="w-5 h-5 text-gray-400" />
                                        <div>
                                            <p className="text-sm font-medium text-gray-900">Dernière connexion</p>
                                            <p className="text-sm text-gray-500">{new Date().toLocaleString('fr-FR')}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </SettingsCard>

                        {/* Notifications supprimées */}

                        {/* About & Support */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <SettingsCard title="À propos de l'application" icon={Info}>
                                <div className="space-y-4">
                                    <div className="space-y-3">
                                        <div className="flex justify-between">
                                            <span className="text-sm text-gray-600">Version</span>
                                            <span className="text-sm font-medium">2.1.0</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-sm text-gray-600">Dernière mise à jour</span>
                                            <span className="text-sm font-medium">15 Jan 2024</span>
                                        </div>
                                    </div>
                                    
                                    <div className="space-y-2 pt-4 border-t border-gray-200">
                                        <a 
                                            href="https://www.cihbank.ma/etre-contacter" 
                                            target="_blank" 
                                            rel="noopener noreferrer"
                                            className="flex items-center gap-2 text-sm text-blue-600 hover:text-blue-700 transition-colors"
                                        >
                                            <FileText className="w-4 h-4" />
                                            Centre d'aide
                                        </a>
                                        <a 
                                            href="https://www.cihnet.co.ma/Ress/dwn/FAQ.pdf" 
                                            target="_blank" 
                                            rel="noopener noreferrer"
                                            className="flex items-center gap-2 text-sm text-blue-600 hover:text-blue-700 transition-colors"
                                        >
                                            <FileText className="w-4 h-4" />
                                            FAQ
                                        </a>
                                        <a 
                                            href="/terms" 
                                            target="_blank"
                                            className="flex items-center gap-2 text-sm text-blue-600 hover:text-blue-700 transition-colors"
                                        >
                                            <FileText className="w-4 h-4" />
                                            Conditions d'utilisation
                                        </a>
                                    </div>
                                </div>
                            </SettingsCard>

                            <SettingsCard title="Contacter le support" icon={LifeBuoy}>
                                <div className="space-y-4">
                                    <p className="text-sm text-gray-600">
                                        Un problème ou une question ? Notre équipe de support est là pour vous aider.
                                    </p>
                                    
                                    <div className="space-y-3">
                                        <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                                            <Mail className="w-5 h-5 text-gray-400" />
                                            <div>
                                                <p className="text-sm font-medium text-gray-900">Email</p>
                                                <p className="text-sm text-gray-500">support@cihbank.ma</p>
                                            </div>
                                        </div>
                                        
                                        <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                                            <Smartphone className="w-5 h-5 text-gray-400" />
                                            <div>
                                                <p className="text-sm font-medium text-gray-900">Téléphone</p>
                                                <p className="text-sm text-gray-500">+212 5 22 54 54 54</p>
                                            </div>
                                        </div>
                                    </div>

                                    <button className="w-full px-4 py-2 bg-gray-900 text-white rounded-lg font-medium hover:bg-gray-800 transition-colors">
                                        Contacter le support
                                    </button>
                                </div>
                            </SettingsCard>
                        </div>
                    </div>
                </main>
                <ProfilePhotoEditorModal
                  isOpen={editorOpen}
                  initialUrl={displayImageUrl || localClient.profile_image_download_url || localClient.profile_image_url}
                  onClose={() => setEditorOpen(false)}
                  onSave={async (file) => {
                    const clientId = localStorage.getItem('user_id');
                    const result = await uploadProfilePhoto(clientId, file);
                    if (result?.downloadUrl) {
                      const busted = result.downloadUrl + `?v=${Date.now()}`;
                      setDisplayImageUrl(busted);
                      localStorage.setItem('user_profile_image_download_url', busted);
                    }
                    if (result?.fileName) {
                      setLocalClient(prev => ({ ...prev, profile_image_url: result.fileName }));
                      localStorage.setItem('user_profile_image_url', result.fileName);
                      try { await api.put(`/api/clients/${clientId}/profile`, { profile_image_url: result.fileName }); } catch(_){}
                    }
                  }}
                />
            </div>
            
            {/* Password Change Modal */}
            <ChangePasswordModal 
                isOpen={isPasswordModalOpen}
                onClose={() => setIsPasswordModalOpen(false)}
                agentId={validUserId}
                userType="client"
            />
        </div>
    );
}

export default ClientSettings; 