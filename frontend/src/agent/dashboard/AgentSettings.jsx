import React, { useState, useEffect } from 'react';
import Sidebar from '../../components/layout/Sidebar';
import TopNavbar from '../../components/layout/TopNavbar';
import ChangePasswordModal from '../complaints/ChangePasswordModal';
import {
    User,
    Shield,
    Info,
    Edit3,
    CheckCircle,
    AlertCircle,
    Clock,
    Bell,
    Save,
    Mail,
    Smartphone,
    LifeBuoy,
    FileText
} from 'lucide-react';

// Simple SettingsCard with clean design
const SettingsCard = ({ title, icon: Icon, children, className = "" }) => (
    <div className={`bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden ${className}`}>
        <div className="px-6 py-4 border-b border-gray-100 bg-gray-50">
            <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-blue-100">
                    <Icon className="w-5 h-5 text-blue-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-800">{title}</h3>
            </div>
        </div>
        <div className="p-6">
            {children}
        </div>
    </div>
);

// Simple Toggle Switch
const ToggleSwitch = ({ label, enabled, onChange, description = "" }) => (
    <div className="flex items-center justify-between py-3">
        <div className="flex-1">
            <span className="text-sm font-medium text-gray-700">{label}</span>
            {description && (
                <p className="text-xs text-gray-500 mt-1">{description}</p>
            )}
        </div>
        <button
            onClick={onChange}
            className={`relative inline-flex items-center h-6 rounded-full w-11 transition-colors ${
                enabled ? 'bg-blue-600' : 'bg-gray-300'
            }`}
        >
            <span className={`inline-block w-4 h-4 transform bg-white rounded-full transition-transform ${
                enabled ? 'translate-x-6' : 'translate-x-1'
            }`} />
        </button>
    </div>
);

function AgentSettings() {
    const [agent, setAgent] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [isUpdating, setIsUpdating] = useState(false);
    const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
    const [successMessage, setSuccessMessage] = useState('');
    const [saveLoading, setSaveLoading] = useState(false);

    // Notification preferences
    const [notifications, setNotifications] = useState({
        email: true,
        sms: false,
        push: true,
        inApp: true
    });

    // Resolve authenticated user id from localStorage or from JWT claim as fallback
    const getUserIdFromToken = () => {
        try {
            const token = localStorage.getItem('jwt_token');
            if (!token) return null;
            const parts = token.split('.');
            if (parts.length !== 3) return null;
            const payloadJson = JSON.parse(atob(parts[1]));
            return payloadJson.userId || payloadJson.user_id || payloadJson.userID || null;
        } catch (e) {
            return null;
        }
    };
    const userId = localStorage.getItem('user_id') || getUserIdFromToken();

    useEffect(() => {
        if (!userId) {
            setError("Session invalide: utilisateur non identifié.");
            setLoading(false);
            return;
        }
        fetchAgentProfile();
    }, [userId]);

    // Set page title
    useEffect(() => {
        document.title = "Agent | Paramètres - CIH";
    }, []);

    const fetchAgentProfile = async () => {
        setLoading(true);
        setError(null);

        try {
            const token = localStorage.getItem('jwt_token');
            const response = await fetch(`http://localhost:8080/api/agents/${userId}`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (!response.ok) {
                throw new Error('Failed to fetch agent profile');
            }

            const data = await response.json();
            setAgent(data);
        } catch (err) {
            setError('Impossible de charger les informations de l\'agent.');
            console.error('Error fetching agent profile:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleAvailabilityChange = async () => {
        setIsUpdating(true);
        try {
            const token = localStorage.getItem('jwt_token');
            const response = await fetch(`http://localhost:8080/api/agents/${userId}/toggle-disponibilite`, {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (!response.ok) {
                throw new Error('Erreur lors du changement de disponibilité');
            }

            const updatedAgent = await response.json();
            setAgent(updatedAgent);
            setSuccessMessage('Disponibilité mise à jour avec succès');
            setTimeout(() => setSuccessMessage(''), 3000);
        } catch (err) {
            setError('Erreur lors de la mise à jour de la disponibilité.');
            setTimeout(() => setError(null), 5000);
        } finally {
            setIsUpdating(false);
        }
    };

    const handleSaveNotifications = async () => {
        setSaveLoading(true);
        try {
            const token = localStorage.getItem('jwt_token');
            const response = await fetch(`http://localhost:8080/api/agents/${userId}/notifications`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(notifications)
            });

            if (!response.ok) {
                throw new Error('Erreur lors de la sauvegarde des notifications');
            }

            setSuccessMessage('Préférences de notification enregistrées');
            setTimeout(() => setSuccessMessage(''), 3000);
        } catch (err) {
            setError('Erreur lors de la sauvegarde des notifications.');
            setTimeout(() => setError(null), 5000);
        } finally {
            setSaveLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex h-screen w-full bg-gray-50 overflow-hidden">
                <Sidebar />
                <div className="flex-1 flex flex-col">
                    <TopNavbar />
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
            <Sidebar />
            <div className="flex-1 flex flex-col">
                <TopNavbar />
                <main className="flex-1 overflow-y-auto p-6 space-y-6">
                    {/* Header */}
                    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                        <h1 className="text-2xl font-bold text-gray-800 mb-2">Paramètres du Compte</h1>
                        <p className="text-gray-600">Gérez vos informations et paramètres de sécurité.</p>
                    </div>

                    {/* Success/Error Messages */}
                    {successMessage && (
                        <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex items-center gap-3">
                            <CheckCircle className="w-5 h-5 text-green-600" />
                            <span className="text-green-800">{successMessage}</span>
                        </div>
                    )}

                    {error && (
                        <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-center gap-3">
                            <AlertCircle className="w-5 h-5 text-red-600" />
                            <span className="text-red-800">{error}</span>
                        </div>
                    )}

                    {agent && (
                        <div className="space-y-6">
                            {/* Profile Information */}
                            <SettingsCard title="Informations du Profil" icon={User}>
                                <div className="space-y-6">
                                    {/* Profile Header */}
                                    <div className="flex items-center gap-4">
                                        <div className="relative">
                                            {agent.profile_image_url ? (
                                                <img
                                                    src={agent.profile_image_url}
                                                    alt={`Photo de profil de ${agent.prenom}`}
                                                    className="w-16 h-16 rounded-full object-cover border-2 border-gray-200"
                                                />
                                            ) : (
                                                <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 text-xl font-bold border-2 border-gray-200">
                                                    {agent.prenom ? agent.prenom.charAt(0).toUpperCase() : 'A'}
                                                </div>
                                            )}
                                            {/* Availability dot */}
                                            <div className="absolute -bottom-1 -right-1">
                                                {agent.disponibilite === 'DISPONIBLE' ? (
                                                    <span className="w-4 h-4 rounded-full bg-green-500 border-2 border-white"></span>
                                                ) : (
                                                    <span className="w-4 h-4 rounded-full bg-red-500 border-2 border-white"></span>
                                                )}
                                            </div>
                                        </div>
                                        <div className="flex-1">
                                            <h2 className="text-xl font-semibold text-gray-800">
                                                {agent.prenom} {agent.nom}
                                            </h2>
                                            <p className="text-gray-600 text-sm">{agent.role}</p>
                                            <div className="flex items-center gap-3 mt-2">
                                                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                                    agent.disponibilite === 'DISPONIBLE' 
                                                        ? 'bg-green-100 text-green-700' 
                                                        : 'bg-red-100 text-red-700'
                                                }`}>
                                                    {agent.disponibilite === 'DISPONIBLE' ? 'Disponible' : 'Indisponible'}
                                                </span>
                                                <button
                                                    onClick={handleAvailabilityChange}
                                                    disabled={isUpdating}
                                                    className="px-3 py-1 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md transition-colors disabled:opacity-50"
                                                >
                                                    {isUpdating ? 'Modification...' : 'Changer'}
                                                </button>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Profile Details - Read Only */}
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Nom</label>
                                            <p className="text-gray-900 bg-gray-50 px-3 py-2 rounded-md border border-gray-200">{agent.nom}</p>
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Prénom</label>
                                            <p className="text-gray-900 bg-gray-50 px-3 py-2 rounded-md border border-gray-200">{agent.prenom}</p>
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                                            <p className="text-gray-900 bg-gray-50 px-3 py-2 rounded-md border border-gray-200">{agent.email}</p>
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Téléphone</label>
                                            <p className="text-gray-900 bg-gray-50 px-3 py-2 rounded-md border border-gray-200">{agent.telephone}</p>
                                        </div>
                                        <div className="md:col-span-2">
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Adresse</label>
                                            <p className="text-gray-900 bg-gray-50 px-3 py-2 rounded-md border border-gray-200">{agent.adresse}</p>
                                        </div>
                                    </div>
                                    
                                    {/* Information Notice */}
                                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                                        <div className="flex items-start gap-3">
                                            <Info className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
                                            <div>
                                                <p className="text-sm font-medium text-blue-800 mb-1">Informations en lecture seule</p>
                                                <p className="text-sm text-blue-700">
                                                    Vos informations personnelles sont gérées par l'administration. Pour toute modification, veuillez contacter votre administrateur.
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </SettingsCard>

                            {/* Security Settings */}
                            <SettingsCard title="Sécurité" icon={Shield}>
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                                        <div>
                                            <h4 className="font-medium text-gray-800">Mot de passe</h4>
                                            <p className="text-sm text-gray-600">Modifiez votre mot de passe pour sécuriser votre compte</p>
                                        </div>
                                        <button
                                            onClick={() => setIsPasswordModalOpen(true)}
                                            className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md transition-colors flex items-center gap-2"
                                        >
                                            <Edit3 className="w-4 h-4" />
                                            Modifier
                                        </button>
                                    </div>

                                    <div className="bg-gray-50 rounded-lg p-4">
                                        <div className="flex items-center gap-3">
                                            <Clock className="w-5 h-5 text-gray-400" />
                                            <div>
                                                <p className="text-sm font-medium text-gray-700">Dernière connexion</p>
                                                <p className="text-sm text-gray-600">{new Date().toLocaleString('fr-FR')}</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </SettingsCard>

                            {/* Notification Preferences */}
                            <SettingsCard title="Préférences de Notification" icon={Bell}>
                                <div className="space-y-4">
                                    <p className="text-sm text-gray-600 mb-4">
                                        Choisissez comment vous souhaitez être averti des nouvelles réclamations et mises à jour.
                                    </p>

                                    <div className="space-y-2">
                                        <ToggleSwitch
                                            label="Notifications par email"
                                            enabled={notifications.email}
                                            onChange={() => setNotifications(prev => ({ ...prev, email: !prev.email }))}
                                            description="Recevez des notifications par email pour les nouvelles réclamations"
                                        />
                                        <ToggleSwitch
                                            label="Notifications SMS"
                                            enabled={notifications.sms}
                                            onChange={() => setNotifications(prev => ({ ...prev, sms: !prev.sms }))}
                                            description="Recevez des alertes SMS pour les réclamations urgentes"
                                        />
                                        <ToggleSwitch
                                            label="Notifications Push"
                                            enabled={notifications.push}
                                            onChange={() => setNotifications(prev => ({ ...prev, push: !prev.push }))}
                                            description="Recevez des notifications push dans votre navigateur"
                                        />
                                        <ToggleSwitch
                                            label="Notifications dans l'application"
                                            enabled={notifications.inApp}
                                            onChange={() => setNotifications(prev => ({ ...prev, inApp: !prev.inApp }))}
                                            description="Affichez les notifications directement dans l'application"
                                        />
                                    </div>

                                    <div className="flex justify-end pt-4 border-t border-gray-200">
                                        <button
                                            onClick={handleSaveNotifications}
                                            disabled={saveLoading}
                                            className="px-4 py-2 rounded-md font-medium disabled:opacity-50 flex items-center gap-2 text-white bg-blue-600 hover:bg-blue-700 transition-colors"
                                        >
                                            {saveLoading ? (
                                                <>
                                                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                                    Enregistrement...
                                                </>
                                            ) : (
                                                <>
                                                    <Save className="w-4 h-4" />
                                                    Enregistrer les préférences
                                                </>
                                            )}
                                        </button>
                                    </div>
                                </div>
                            </SettingsCard>

                            {/* About & Support */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <SettingsCard title="À propos de l'application" icon={Info}>
                                    <div className="space-y-4">
                                        <div className="space-y-3">
                                            <div className="flex justify-between">
                                                <span className="text-sm text-gray-600">Version</span>
                                                <span className="text-sm font-bold">2.1.0</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-sm text-gray-600">Dernière mise à jour</span>
                                                <span className="text-sm font-medium">15 Jan 2024</span>
                                            </div>
                                        </div>

                                        <div className="space-y-2 pt-4 border-t border-gray-200">
                                            <div className="flex items-center gap-2 text-sm text-gray-600">
                                                <Shield className="w-4 h-4 text-blue-500" />
                                                <span>Cette application est sécurisée et conforme aux normes CIH Bank.</span>
                                            </div>
                                            <div className="flex items-center gap-2 text-sm text-gray-600">
                                                <Clock className="w-4 h-4 text-blue-500" />
                                                <span>Dernière mise à jour : Août 2025</span>
                                            </div>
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
                                                    <p className="text-sm font-medium text-gray-700">Email</p>
                                                    <p className="text-sm text-gray-600">support@cihbank.ma</p>
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                                                <Smartphone className="w-5 h-5 text-gray-400" />
                                                <div>
                                                    <p className="text-sm font-medium text-gray-700">Téléphone</p>
                                                    <p className="text-sm text-gray-600">+212 5 22 54 54 54</p>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="space-y-2 pt-2 border-t border-gray-200">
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
                                        </div>
                                    </div>
                                </SettingsCard>
                            </div>
                        </div>
                    )}
                </main>
            </div>

            {/* Change Password Modal */}
            {agent && (
                <ChangePasswordModal
                    isOpen={isPasswordModalOpen}
                    onClose={() => setIsPasswordModalOpen(false)}
                    agentId={agent.id}
                />
            )}
        </div>
    );
}

export default AgentSettings;

