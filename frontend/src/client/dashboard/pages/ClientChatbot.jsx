import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Bot, MessageSquare, HelpCircle } from 'lucide-react';

const ClientChatbot = () => {
  const navigate = useNavigate();

  return (
    <div className="space-y-6">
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
              <span className="ml-1 text-sm font-medium text-gray-500 md:ml-2">Assistant IA</span>
            </div>
          </li>
        </ol>
      </nav>

      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Assistant IA CIH Bank</h1>
          <p className="text-gray-600 mt-2">Votre assistant virtuel disponible 24h/24 et 7j/7</p>
        </div>
        <div className="flex items-center gap-2">
          <Bot className="w-6 h-6 text-[#004990]" />
          <span className="text-sm text-gray-600">En ligne</span>
        </div>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Chat Interface */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-3 bg-gradient-to-br from-[#004990] to-[#0066CC] rounded-full">
              <Bot className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Chat avec l'Assistant</h3>
              <p className="text-sm text-gray-600">Posez vos questions en temps réel</p>
            </div>
          </div>
          
          {/* Chat Messages Area */}
          <div className="h-96 bg-gray-50 rounded-lg p-4 mb-4 overflow-y-auto">
            <div className="space-y-4">
              {/* Welcome Message */}
              <div className="flex items-start gap-3">
                <div className="p-2 bg-[#004990] rounded-full">
                  <Bot className="w-4 h-4 text-white" />
                </div>
                <div className="bg-white rounded-lg p-3 shadow-sm max-w-xs">
                  <p className="text-sm text-gray-900">
                    Bonjour ! Je suis votre assistant virtuel CIH Bank. Comment puis-je vous aider aujourd'hui ?
                  </p>
                </div>
              </div>
            </div>
          </div>
          
          {/* Chat Input */}
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Tapez votre message..."
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#004990] focus:border-transparent"
            />
            <button className="bg-[#004990] text-white px-4 py-2 rounded-lg hover:bg-[#0066CC] transition-colors">
              <MessageSquare className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Quick Actions & Help */}
        <div className="space-y-6">
          {/* Quick Actions */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Actions Rapides</h3>
            <div className="space-y-3">
              <button className="w-full text-left p-3 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors">
                <div className="font-medium text-gray-900">Comment créer une réclamation ?</div>
                <div className="text-sm text-gray-600">Guide étape par étape</div>
              </button>
              <button className="w-full text-left p-3 bg-green-50 rounded-lg hover:bg-green-100 transition-colors">
                <div className="font-medium text-gray-900">Suivre mes réclamations</div>
                <div className="text-sm text-gray-600">Vérifier le statut</div>
              </button>
              <button className="w-full text-left p-3 bg-purple-50 rounded-lg hover:bg-purple-100 transition-colors">
                <div className="font-medium text-gray-900">Informations sur les délais</div>
                <div className="text-sm text-gray-600">Temps de traitement</div>
              </button>
              <button className="w-full text-left p-3 bg-orange-50 rounded-lg hover:bg-orange-100 transition-colors">
                <div className="font-medium text-gray-900">Contact support</div>
                <div className="text-sm text-gray-600">Parler à un agent</div>
              </button>
            </div>
          </div>

          {/* FAQ Section */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <HelpCircle className="w-5 h-5 text-[#004990]" />
              Questions Fréquentes
            </h3>
            <div className="space-y-3">
              <div className="border-b border-gray-100 pb-3">
                <h4 className="font-medium text-gray-900">Quels sont les délais de traitement ?</h4>
                <p className="text-sm text-gray-600 mt-1">
                  Les réclamations sont traitées dans un délai de 5 à 10 jours ouvrés.
                </p>
              </div>
              <div className="border-b border-gray-100 pb-3">
                <h4 className="font-medium text-gray-900">Comment puis-je joindre des documents ?</h4>
                <p className="text-sm text-gray-600 mt-1">
                  Vous pouvez joindre des fichiers lors de la création de votre réclamation.
                </p>
              </div>
              <div className="border-b border-gray-100 pb-3">
                <h4 className="font-medium text-gray-900">Puis-je modifier ma réclamation ?</h4>
                <p className="text-sm text-gray-600 mt-1">
                  Une fois soumise, vous ne pouvez plus modifier votre réclamation.
                </p>
              </div>
              <div>
                <h4 className="font-medium text-gray-900">Comment contacter le support ?</h4>
                <p className="text-sm text-gray-600 mt-1">
                  Vous pouvez nous contacter via ce chat ou par téléphone au 05 22 22 22 22.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Fonctionnalités de l'Assistant</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center">
            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <MessageSquare className="w-6 h-6 text-blue-600" />
            </div>
            <h4 className="font-medium text-gray-900 mb-2">Chat en Temps Réel</h4>
            <p className="text-sm text-gray-600">
              Posez vos questions et recevez des réponses instantanées
            </p>
          </div>
          <div className="text-center">
            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <HelpCircle className="w-6 h-6 text-green-600" />
            </div>
            <h4 className="font-medium text-gray-900 mb-2">Support 24/7</h4>
            <p className="text-sm text-gray-600">
              Disponible à tout moment pour vous accompagner
            </p>
          </div>
          <div className="text-center">
            <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <Bot className="w-6 h-6 text-purple-600" />
            </div>
            <h4 className="font-medium text-gray-900 mb-2">IA Avancée</h4>
            <p className="text-sm text-gray-600">
              Technologie d'intelligence artificielle de pointe
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ClientChatbot;