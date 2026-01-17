import React, { useState, useEffect, useRef } from 'react';
import AdminSidebar from '../components/AdminSidebar';
import AdminTopNavbar from '../components/AdminTopNavbar';
import ChangePasswordModal from '../../agent/complaints/ChangePasswordModal';
import api from '../../services/api';
import { resolveProfileImageUrl } from '../../utils/imageUtils';
import { uploadAdminAvatar } from '../../services/profileService';
import {
    Bell,
    Lock,
    Info,
    LifeBuoy,
    User,
    Mail,
    Smartphone,
    Edit3,
    Save,
    X,
    CheckCircle,
    AlertCircle,
    Shield,
    FileText
} from 'lucide-react';

// Local validators (kept simple and clear)
const isValidEmail = (email) => {
    if (!email) return false;
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
};

// Accept +212, 212, or 0 then 5/6/7 and 8 digits
const isValidMoroccanPhone = (phone) => {
    if (!phone) return false;
    const p = String(phone).replace(/\s|-/g, '');
    return /^(\+212|212|0)(5|6|7)\d{8}$/.test(p);
};

const sanitizePhone = (phone) => String(phone).replace(/[^+\d]/g, '');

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

function Settings() {
    const [admin, setAdmin] = useState({
        nom: '',
        prenom: '',
        email: '',
        telephone: '',
        adresse: '',
        role: 'ROLE_ADMIN',
        profile_image_url: null
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [isEditingProfile, setIsEditingProfile] = useState(false);
    const [editFormData, setEditFormData] = useState({
        nom: '',
        prenom: '',
        email: '',
        telephone: '',
        adresse: ''
    });
    const [saveLoading, setSaveLoading] = useState(false);
    const [successMessage, setSuccessMessage] = useState('');
    const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
    const [validationErrors, setValidationErrors] = useState({});
    const [avatarUploading, setAvatarUploading] = useState(false);
    const fileInputRef = useRef(null);

    // Security settings
    const [securitySettings, setSecuritySettings] = useState({
        twoFactor: false,
        loginNotifications: true
    });

    // Notification preferences
    const [notifications, setNotifications] = useState({
        email: true,
        sms: true,
        inApp: true
    });

    const handleAvatarClick = () => {
        if (fileInputRef.current) fileInputRef.current.click();
    };

    const handleAvatarFileChange = async (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        try {
            setAvatarUploading(true);
            setSuccessMessage('');
            const result = await uploadAdminAvatar(file);
            setAdmin(prev => ({
                ...prev,
                profile_image_url: result.fileName || prev.profile_image_url,
                profile_image_download_url: result.downloadUrl || prev.profile_image_download_url
            }));
            localStorage.setItem('user_profile_image_url', result.fileName || '');
            if (result.downloadUrl) {
                localStorage.setItem('user_profile_image_download_url', result.downloadUrl);
            }
            setSuccessMessage('Photo de profil mise à jour avec succès');
        } catch (err) {
            setError(err?.response?.data?.error || "Erreur lors de l'upload de la photo");
        } finally {
            setAvatarUploading(false);
            if (e.target) e.target.value = '';
        }
    };

    // Load admin data from backend
    useEffect(() => {
        const loadAdminData = async () => {
            setLoading(true);
            setError(null);
            try {
                const res = await api.get('/api/admin/profile');
                const adminData = res.data || {};
                setAdmin(adminData);
                setEditFormData({
                    nom: adminData.nom || '',
                    prenom: adminData.prenom || '',
                    email: adminData.email || '',
                    telephone: adminData.telephone || '',
                    adresse: adminData.adresse || ''
                });

                const savedSettings = localStorage.getItem('adminSettings');
                if (savedSettings) {
                    try {
                        const settings = JSON.parse(savedSettings);
                        setSecuritySettings(settings.security || { twoFactor: false, loginNotifications: true });
                        setNotifications(settings.notifications || { email: true, sms: true, inApp: true });
                    } catch (e) {}
                }
            } catch (err) {
                console.error('Error loading admin data:', err);
                setError('Erreur lors du chargement des données');
            } finally {
                setLoading(false);
            }
        };

        loadAdminData();
    }, []);

    // Set page title
    useEffect(() => {
        document.title = "Admin | Paramètres - CIH";
    }, []);

    const handleProfileSave = async () => {
        setSaveLoading(true);
        setError(null);

        const errors = { email: '', telephone: '' };
        if (!isValidEmail(editFormData.email)) {
            errors.email = "Email invalide";
        }
        if (editFormData.telephone && !isValidMoroccanPhone(editFormData.telephone)) {
            errors.telephone = "Téléphone invalide (ex: +2126..., 06..., 2126...)";
        }
        setValidationErrors(errors); // This state was not defined in the original file
        if (errors.email || errors.telephone) {
            setSaveLoading(false);
            return;
        }
        
        try {
            const payload = {
                nom: editFormData.nom,
                prenom: editFormData.prenom,
                email: editFormData.email,
                adresse: editFormData.adresse,
                telephone: editFormData.telephone ? sanitizePhone(editFormData.telephone) : '',
                profile_image_url: admin.profile_image_url
            };
            const res = await api.put('/api/admin/profile', payload);
            const updatedAdmin = res.data;
            setAdmin(updatedAdmin);
            setSuccessMessage('Profil mis à jour avec succès!');
            setIsEditingProfile(false);
            setValidationErrors({});
            
            // Update localStorage with new data so top navbar reflects changes
            localStorage.setItem('user_nom', updatedAdmin.nom || '');
            localStorage.setItem('user_prenom', updatedAdmin.prenom || '');
            localStorage.setItem('user_email', updatedAdmin.email || '');
            localStorage.setItem('user_profile_image_url', updatedAdmin.profile_image_url || '');
            
            // Force a page reload to refresh all components
            window.location.reload();
            
            setTimeout(() => setSuccessMessage(''), 3000);
        } catch (err) {
            console.error('Error updating profile:', err);
            setError('Erreur lors de la mise à jour du profil');
        } finally {
            setSaveLoading(false);
        }
    };

    const handleProfileCancel = () => {
        setEditFormData(admin);
        setIsEditingProfile(false);
        setError(null);
        setValidationErrors({});
    };

    const toggleNotification = (type) => {
        const newValue = !notifications[type];
        
        // Update local state
        setNotifications(prev => ({
            ...prev,
            [type]: newValue
        }));
        
        // Save to localStorage
        const savedSettings = localStorage.getItem('adminSettings') || '{}';
        const settings = JSON.parse(savedSettings);
        settings.notifications = { ...notifications, [type]: newValue };
        localStorage.setItem('adminSettings', JSON.stringify(settings));
    };

    const toggleSecuritySetting = (setting) => {
        const newValue = !securitySettings[setting];
        
        // Update local state
        setSecuritySettings(prev => ({
      ...prev,
            [setting]: newValue
        }));
        
        // Save to localStorage
        const savedSettings = localStorage.getItem('adminSettings') || '{}';
        const settings = JSON.parse(savedSettings);
        settings.security = { ...securitySettings, [setting]: newValue };
        localStorage.setItem('adminSettings', JSON.stringify(settings));
    };

    return (
        <div className="flex h-screen bg-gray-50">
            <AdminSidebar />
            <div className="flex-1 flex flex-col overflow-hidden">
                <AdminTopNavbar />
                
                <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-50 p-6">
                    <div className="max-w-4xl mx-auto">
                        {/* Header */}
                        <div className="mb-8">
                            <h1 className="text-3xl font-bold text-gray-900">Paramètres</h1>
                            <p className="text-gray-600 mt-2">
                                Gérez votre profil et vos préférences
                            </p>
                        </div>

                        {/* Success Message */}
                        {successMessage && (
                            <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
                                <div className="flex items-center gap-2">
                                    <CheckCircle className="w-5 h-5 text-green-600" />
                                    <span className="text-green-800">{successMessage}</span>
                                </div>
                            </div>
                        )}

                        {/* Error Message */}
                        {error && (
                            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
                                <div className="flex items-center gap-2">
                                    <AlertCircle className="w-5 h-5 text-red-600" />
                                    <span className="text-red-800">{error}</span>
                                </div>
                            </div>
                        )}

                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            {/* Profile Settings */}
                            <SettingsCard title="Profil" icon={User}>
                                <div className="space-y-4">
                                    <div className="flex items-center gap-4">
                                        {admin.profile_image_url || admin.profile_image_download_url ? (
                                            <img
                                                src={admin.profile_image_download_url || resolveProfileImageUrl(admin.profile_image_url, 'admin')}
                                                alt={`${admin.prenom || ''} ${admin.nom || ''}`.trim() || 'Admin'}
                                                className="w-16 h-16 rounded-full object-cover cursor-pointer"
                                                onClick={() => fileInputRef.current && fileInputRef.current.click()}
                                                onError={(e) => {
                                                    e.currentTarget.style.display = 'none';
                                                    e.currentTarget.nextElementSibling.style.display = 'flex';
                                                }}
                                            />
                                        ) : null}
                                        <div className={`w-16 h-16 bg-gradient-to-r from-[#004990] to-[#0066CC] rounded-full flex items-center justify-center text-white font-semibold text-lg ${(admin.profile_image_url || admin.profile_image_download_url) ? 'hidden' : ''} cursor-pointer`} onClick={() => fileInputRef.current && fileInputRef.current.click()}>
                                            {admin.prenom?.[0]}{admin.nom?.[0]}
                                        </div>
                                        <input ref={fileInputRef} type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={handleAvatarFileChange} />
        <div>
                                            <h4 className="font-medium text-gray-900">
                                                {admin.prenom} {admin.nom}
                                            </h4>
                                            <p className="text-sm text-gray-600">{admin.email}</p>
                                            <p className="text-xs text-gray-500">{admin.role}</p>
                                        </div>
                                    </div>

                                    {isEditingProfile ? (
                                        <div className="space-y-4">
                                            <div className="grid grid-cols-2 gap-4">
                                                <div>
                                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                                        Prénom
                                                    </label>
                                                    <input
                                                        type="text"
                                                        value={editFormData.prenom}
                                                        onChange={(e) => setEditFormData(prev => ({ ...prev, prenom: e.target.value }))}
                                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#004990] focus:border-transparent"
                                                    />
                                                </div>
                                                <div>
                                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                                        Nom
                                                    </label>
                                                    <input
                                                        type="text"
                                                        value={editFormData.nom}
                                                        onChange={(e) => setEditFormData(prev => ({ ...prev, nom: e.target.value }))}
                                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#004990] focus:border-transparent"
                                                    />
                                                </div>
                                            </div>
      
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                                    Email
                                                </label>
                                                <input
                                                    type="email"
                                                    value={editFormData.email}
                                                    onChange={(e) => {
                                                        setEditFormData(prev => ({ ...prev, email: e.target.value }));
                                                        if (validationErrors.email) {
                                                            setValidationErrors(prev => ({ ...prev, email: '' }));
                                                        }
                                                    }}
                                                    className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#004990] focus:border-transparent ${
                                                        validationErrors.email ? 'border-red-300 focus:ring-red-500' : 'border-gray-300'
                                                    }`}
                                                />
                                                {validationErrors.email && (
                                                    <p className="mt-1 text-sm text-red-600">{validationErrors.email}</p>
                                                )}
                                            </div>

                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                                    Téléphone
                                                </label>
                                                <input
                                                    type="tel"
                                                    value={editFormData.telephone}
                                                    onChange={(e) => {
                                                        setEditFormData(prev => ({ ...prev, telephone: e.target.value }));
                                                        if (validationErrors.telephone) {
                                                            setValidationErrors(prev => ({ ...prev, telephone: '' }));
                                                        }
                                                    }}
                                                    className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-[#004990] focus:border-transparent ${
                                                        validationErrors.telephone ? 'border-red-300 focus:ring-red-500' : 'border-gray-300'
                                                    }`}
                                                />
                                                {validationErrors.telephone && (
                                                    <p className="mt-1 text-sm text-red-600">{validationErrors.telephone}</p>
                                                )}
                                            </div>
            
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                                    Adresse
                                                </label>
                                                <textarea
                                                    value={editFormData.adresse}
                                                    onChange={(e) => setEditFormData(prev => ({ ...prev, adresse: e.target.value }))}
                                                    rows={3}
                                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#004990] focus:border-transparent"
                                                />
                                            </div>
      
                                            <div className="flex gap-3 pt-4">
                                                <button
                                                    onClick={handleProfileSave}
                                                    disabled={saveLoading}
                                                    className="flex-1 bg-[#004990] text-white py-2 px-4 rounded-lg font-medium hover:bg-[#0066CC] transition-colors disabled:opacity-50"
                                                >
                                                    {saveLoading ? 'Enregistrement...' : 'Enregistrer'}
                                                </button>
                                                <button
                                                    onClick={handleProfileCancel}
                                                    className="flex-1 bg-gray-200 text-gray-700 py-2 px-4 rounded-lg font-medium hover:bg-gray-300 transition-colors"
                                                >
                                                    Annuler
                                                </button>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="space-y-3">
                                            <div className="flex items-center gap-3">
                                                <Mail className="w-4 h-4 text-gray-400" />
                                                <span className="text-sm text-gray-600">{admin.email}</span>
                                            </div>
                                            <div className="flex items-center gap-3">
                                                <Smartphone className="w-4 h-4 text-gray-400" />
                                                <span className="text-sm text-gray-600">{admin.telephone}</span>
                                            </div>
                                            <div className="flex items-center gap-3">
                                                <Info className="w-4 h-4 text-gray-400" />
                                                <span className="text-sm text-gray-600">{admin.adresse}</span>
                                            </div>
                                            
                                            <button
                                                onClick={() => setIsEditingProfile(true)}
                                                className="w-full mt-4 bg-gray-100 text-gray-700 py-2 px-4 rounded-lg font-medium hover:bg-gray-200 transition-colors"
                                            >
                                                <Edit3 className="w-4 h-4 inline mr-2" />
                                                Modifier le profil
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </SettingsCard>

                            {/* Security Settings */}
                            <SettingsCard title="Sécurité" icon={Shield}>
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <h4 className="font-medium text-gray-900">Mot de passe</h4>
                                            <p className="text-sm text-gray-600">
                                                Dernière modification: il y a 30 jours
                                            </p>
                                        </div>
                                        <button
                                            onClick={() => setIsPasswordModalOpen(true)}
                                            className="bg-[#004990] text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-[#0066CC] transition-colors"
                                        >
                                            Changer
                                        </button>
                                    </div>
                                    
                                    <div className="pt-4 border-t border-gray-200">
                                        <h4 className="font-medium text-gray-900 mb-3">Sécurité avancée</h4>
                                        <div className="space-y-3">
                                            <ToggleSwitch
                                                label="Authentification à deux facteurs"
                                                enabled={securitySettings.twoFactor}
                                                onChange={() => toggleSecuritySetting('twoFactor')}
                                                description="Ajoutez une couche de sécurité supplémentaire"
                                            />
                                            <ToggleSwitch
                                                label="Notifications de connexion"
                                                enabled={securitySettings.loginNotifications}
                                                onChange={() => toggleSecuritySetting('loginNotifications')}
                                                description="Recevez un email lors de nouvelles connexions"
                                            />
                                        </div>
                                    </div>
                                </div>
                            </SettingsCard>

                            {/* Notification Settings */}
                            <SettingsCard title="Notifications" icon={Bell}>
                                <div className="space-y-4">
                                    <h4 className="font-medium text-gray-900 mb-3">Préférences de notification</h4>
                                    
                                    <ToggleSwitch
                                        label="Notifications par email"
                                        enabled={notifications.email}
                                        onChange={() => toggleNotification('email')}
                                        description="Recevez les notifications par email"
                                    />
                                    
                                    <ToggleSwitch
                                        label="Notifications SMS"
                                        enabled={notifications.sms}
                                        onChange={() => toggleNotification('sms')}
                                        description="Recevez les notifications par SMS"
                                    />
                                    
                                    <ToggleSwitch
                                        label="Notifications dans l'application"
                                        enabled={notifications.inApp}
                                        onChange={() => toggleNotification('inApp')}
                                        description="Affichez les notifications dans l'interface"
                                    />
                                </div>
                            </SettingsCard>

                            {/* About Application */}
                            <SettingsCard title="À propos de l'application" icon={Info}>
                                <div className="space-y-4">
                                    <div className="text-center py-4">
                                        <div className="w-20 h-20 mx-auto mb-4 bg-gradient-to-r from-[#004990] to-[#0066CC] rounded-2xl flex items-center justify-center">
                                            <FileText className="w-10 h-10 text-white" />
                                        </div>
                                        <h4 className="text-xl font-bold text-gray-900 mb-2">CIH Reclamation System</h4>
                                        <p className="text-gray-600 text-sm">Système de gestion des réclamations</p>
                                    </div>

                                    <div className="space-y-3">
                                        <div className="flex items-center justify-between py-2 border-b border-gray-100">
                                            <span className="text-sm font-medium text-gray-700">Version</span>
                                            <span className="text-sm text-gray-600">2.1.0</span>
                                        </div>
                                        <div className="flex items-center justify-between py-2 border-b border-gray-100">
                                            <span className="text-sm font-medium text-gray-700">Dernière mise à jour</span>
                                            <span className="text-sm text-gray-600">15 Janvier 2025</span>
                                        </div>
                                        <div className="flex items-center justify-between py-2 border-b border-gray-100">
                                            <span className="text-sm font-medium text-gray-700">Support</span>
                                            <a className="text-sm text-gray-600 hover:text-blue-600" href="mailto:support@cih.com">support@cih.com</a>
                                        </div>
                                    </div>

                                    <div className="pt-4 border-t border-gray-200">
                                        <h4 className="font-medium text-gray-900 mb-3">Liens utiles</h4>
                                        <div className="space-y-2">
                                            <button className="w-full text-left text-sm text-[#004990] hover:text-[#0066CC] hover:underline transition-colors">
                                                <LifeBuoy className="w-4 h-4 inline mr-2" />
                                                Centre d'aide
                                            </button>
                                            <button className="w-full text-left text-sm text-[#004990] hover:text-[#0066CC] hover:underline transition-colors">
                                                <FileText className="w-4 h-4 inline mr-2" />
                                                Documentation technique
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </SettingsCard>
                        </div>
                    </div>
                </main>
            </div>

            {/* Change Password Modal */}
            {isPasswordModalOpen && (
                <ChangePasswordModal
                    isOpen={isPasswordModalOpen}
                    onClose={() => setIsPasswordModalOpen(false)}
                    userType="admin"
                />
            )}
    </div>
  );
}

export default Settings; 