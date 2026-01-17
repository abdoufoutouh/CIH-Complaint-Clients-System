import React from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  HelpCircle, 
  MessageSquare, 
  Inbox, 
  History, 
  FileText, 
  Phone, 
  Mail, 
  Clock,
  CheckCircle,
  AlertCircle,
  Info
} from 'lucide-react';

const ClientHelp = () => {
  const navigate = useNavigate();

  const helpSections = [
    {
      icon: <FileText className="w-6 h-6" />,
      title: "Comment créer une réclamation ?",
      description: "Guide complet pour soumettre une nouvelle réclamation",
      steps: [
        "Cliquez sur 'Ajouter Réclamation' dans la barre latérale",
        "Remplissez le formulaire avec vos informations personnelles",
        "Sélectionnez la catégorie appropriée pour votre réclamation",
        "Décrivez votre problème de manière détaillée",
        "Joignez des documents si nécessaire",
        "Soumettez votre demande"
      ]
    },
    {
      icon: <Inbox className="w-6 h-6" />,
      title: "Suivre vos réclamations",
      description: "Comment consulter l'état de vos réclamations",
      steps: [
        "Accédez à l'onglet 'Mes Réclamations Actives'",
        "Consultez le tableau pour voir le statut de chaque réclamation",
        "Cliquez sur l'icône 'Voir' pour plus de détails",
        "Recevez des notifications dans votre boîte de réception"
      ]
    },
    {
      icon: <MessageSquare className="w-6 h-6" />,
      title: "Boîte de réception",
      description: "Gérer vos messages et réponses",
      steps: [
        "Consultez vos messages dans la boîte de réception",
        "Lisez les réponses des agents CIH",
        "Téléchargez les pièces jointes si disponibles",
        "Répondez aux messages si nécessaire"
      ]
    },
    {
      icon: <History className="w-6 h-6" />,
      title: "Historique des réclamations",
      description: "Consulter vos réclamations passées",
      steps: [
        "Accédez à l'onglet 'Historique'",
        "Consultez vos réclamations résolues et refusées",
        "Vérifiez les statistiques de vos réclamations",
        "Téléchargez les documents de résolution"
      ]
    }
  ];

  const faqItems = [
    {
      question: "Quels sont les délais de traitement des réclamations ?",
      answer: "Les réclamations sont traitées dans un délai de 5 à 10 jours ouvrés, selon leur complexité et la catégorie."
    },
    {
      question: "Comment puis-je joindre des documents à ma réclamation ?",
      answer: "Lors de la création de votre réclamation, vous pouvez joindre des fichiers PDF, images ou documents Word dans la section 'Pièces jointes'."
    },
    {
      question: "Puis-je modifier ma réclamation après l'avoir soumise ?",
      answer: "Non, une fois soumise, vous ne pouvez plus modifier votre réclamation. Vous pouvez cependant ajouter des informations via la messagerie."
    },
    {
      question: "Comment puis-je contacter le support client ?",
      answer: "Vous pouvez utiliser l'assistant IA disponible 24h/24, ou nous contacter par téléphone au 05 22 22 22 22 du lundi au vendredi de 8h à 18h."
    },
    {
      question: "Que faire si ma réclamation est refusée ?",
      answer: "Si votre réclamation est refusée, vous recevrez une explication détaillée. Vous pouvez soumettre une nouvelle réclamation avec des informations supplémentaires."
    },
    {
      question: "Comment puis-je récupérer mes documents de réclamation ?",
      answer: "Tous vos documents sont disponibles dans l'historique de vos réclamations. Vous pouvez les télécharger à tout moment."
    }
  ];

  const contactInfo = [
    {
      icon: <Phone className="w-5 h-5" />,
      title: "Téléphone",
      value: "05 22 22 22 22",
      description: "Lundi - Vendredi, 8h - 18h"
    },
    {
      icon: <Mail className="w-5 h-5" />,
      title: "Email",
      value: "support@cihbank.ma",
      description: "Réponse sous 24h"
    },
    {
      icon: <Clock className="w-5 h-5" />,
      title: "Horaires",
      value: "8h - 18h",
      description: "Du lundi au vendredi"
    }
  ];

  return (
    <div className="space-y-8">
      {/* Breadcrumb */}
      <nav className="flex" aria-label="Breadcrumb">
        <ol className="inline-flex items-center space-x-1 md:space-x-3">
          <li className="inline-flex items-center">
            <button
              onClick={() => navigate('/client/dashboard')}
              className="inline-flex items-center text-sm font-medium text-gray-700 hover:text-[#004990]"
            >
              Dashboard
            </button>
          </li>
          <li>
            <div className="flex items-center">
              <svg className="w-6 h-6 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd"></path>
              </svg>
              <span className="ml-1 text-sm font-medium text-gray-500 md:ml-2">Centre d'Aide</span>
            </div>
          </li>
        </ol>
      </nav>

      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Centre d'Aide CIH Bank</h1>
          <p className="text-gray-600 mt-2">Trouvez rapidement les réponses à vos questions</p>
        </div>
        <div className="flex items-center gap-2">
          <HelpCircle className="w-6 h-6 text-[#004990]" />
          <span className="text-sm text-gray-600">Support</span>
        </div>
      </div>

      {/* Quick Help Sections */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {helpSections.map((section, index) => (
          <div key={index} className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-[#004990] rounded-lg text-white">
                {section.icon}
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">{section.title}</h3>
                <p className="text-sm text-gray-600">{section.description}</p>
              </div>
            </div>
            <div className="space-y-2">
              {section.steps.map((step, stepIndex) => (
                <div key={stepIndex} className="flex items-start gap-3">
                  <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-xs font-medium text-blue-600">{stepIndex + 1}</span>
                  </div>
                  <p className="text-sm text-gray-700">{step}</p>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* FAQ Section */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
          <HelpCircle className="w-6 h-6 text-[#004990]" />
          Questions Fréquentes
        </h2>
        <div className="space-y-4">
          {faqItems.map((item, index) => (
            <div key={index} className="border border-gray-200 rounded-lg p-4">
              <h3 className="font-semibold text-gray-900 mb-2 flex items-start gap-2">
                <Info className="w-5 h-5 text-blue-500 mt-0.5 flex-shrink-0" />
                {item.question}
              </h3>
              <p className="text-gray-700 ml-7">{item.answer}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Contact Information */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Nous Contacter</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {contactInfo.map((contact, index) => (
            <div key={index} className="text-center p-4 bg-gray-50 rounded-lg">
              <div className="w-12 h-12 bg-[#004990] rounded-full flex items-center justify-center mx-auto mb-3 text-white">
                {contact.icon}
              </div>
              <h3 className="font-semibold text-gray-900 mb-1">{contact.title}</h3>
              <p className="text-lg font-bold text-[#004990] mb-1">{contact.value}</p>
              <p className="text-sm text-gray-600">{contact.description}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Tips Section */}
      <div className="bg-gradient-to-r from-[#004990] to-[#0066CC] rounded-xl p-6 text-white">
        <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
          <CheckCircle className="w-6 h-6" />
          Conseils pour une Réclamation Efficace
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <h3 className="font-semibold">✅ À Faire</h3>
            <ul className="space-y-1 text-sm">
              <li>• Décrivez clairement votre problème</li>
              <li>• Joignez tous les documents pertinents</li>
              <li>• Vérifiez régulièrement votre boîte de réception</li>
              <li>• Répondez rapidement aux demandes d'informations</li>
            </ul>
          </div>
          <div className="space-y-2">
            <h3 className="font-semibold">❌ À Éviter</h3>
            <ul className="space-y-1 text-sm">
              <li>• Soumettre des informations incomplètes</li>
              <li>• Créer plusieurs réclamations pour le même problème</li>
              <li>• Utiliser un langage inapproprié</li>
              <li>• Ignorer les messages de suivi</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Emergency Contact */}
      <div className="bg-red-50 border border-red-200 rounded-xl p-6">
        <div className="flex items-center gap-3 mb-3">
          <AlertCircle className="w-6 h-6 text-red-600" />
          <h3 className="text-lg font-semibold text-red-900">Urgence</h3>
        </div>
        <p className="text-red-800 mb-3">
          Pour les situations urgentes nécessitant une intervention immédiate, contactez-nous directement par téléphone.
        </p>
        <div className="flex items-center gap-4">
          <a 
            href="tel:0522222222" 
            className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors flex items-center gap-2"
          >
            <Phone className="w-4 h-4" />
            Appeler maintenant
          </a>
          <span className="text-sm text-red-700">05 22 22 22 22</span>
        </div>
      </div>
    </div>
  );
};

export default ClientHelp;