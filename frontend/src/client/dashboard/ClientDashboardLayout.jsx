import React, { useState } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';

import ClientSidebar from './components/ClientSidebar.jsx';
import ClientTopNavbar from './components/ClientTopNavbar.jsx';
import ChatbotAssistant from './components/ChatbotAssistant.jsx';

// Import page components
import ClientOverview from './pages/ClientOverview.jsx';
import ClientReclamations from './pages/ClientReclamations.jsx';
import ClientInbox from './pages/ClientInbox.jsx';
import ClientHistory from './pages/ClientHistory.jsx';
import ClientHelp from './pages/ClientHelp.jsx';
import ClientDocuments from './pages/ClientDocuments.jsx';
import ClientSettings from './ClientSettings.jsx';

// Import modal components
import { ReclamationForm } from '../../pages/SubmitReclamation.jsx';
import { XCircle } from 'lucide-react';

const ClientDashboardLayout = () => {
  const location = useLocation();
  const [showNewComplaintModal, setShowNewComplaintModal] = useState(false);

  // Handle new complaint modal
  const handleNewComplaint = () => {
    setShowNewComplaintModal(true);
  };

  // CSS transition classes for smooth page changes
  const pageTransitionClass = "transition-all duration-300 ease-in-out";

  return (
    <div className="flex min-h-screen w-full bg-gradient-to-br from-slate-50 via-blue-50/30 to-orange-50/20 relative">
      {/* CIH Watermark Background */}
      <div className="absolute inset-0 opacity-[0.02] pointer-events-none">
        <div className="absolute top-1/4 left-1/4 text-[#004990] text-9xl font-bold transform -rotate-12">CIH</div>
        <div className="absolute bottom-1/4 right-1/4 text-[#004990] text-9xl font-bold transform rotate-12">BANK</div>
      </div>
      
      <ClientSidebar onNewComplaint={handleNewComplaint} />
      
      <div className="flex-1 flex flex-col overflow-hidden relative z-10 ml-48">
        <ClientTopNavbar />
        
        <main className="flex-1 overflow-y-auto p-5 md:p-8">
          <div className={pageTransitionClass}>
              <Routes>
                <Route path="/" element={<ClientOverview onNewComplaint={handleNewComplaint} />} />
                <Route path="/reclamations" element={<ClientReclamations />} />
                <Route path="/reclamations/actives" element={<ClientReclamations />} />
                <Route path="/inbox" element={<ClientInbox />} />
                <Route path="/history" element={<ClientHistory />} />
                <Route path="/help" element={<ClientHelp />} />
                <Route path="/documents" element={<ClientDocuments />} />
              </Routes>
          </div>
        </main>
      </div>
      
      {/* Chatbot Assistant */}
      <ChatbotAssistant />

      {/* New Complaint Modal */}
      {showNewComplaintModal && (
        <div 
          className="fixed inset-0 z-[9999] flex items-center justify-center p-4"
          style={{
            backgroundColor: 'rgba(0, 0, 0, 0.4)',
            backdropFilter: 'blur(8px)',
            WebkitBackdropFilter: 'blur(8px)'
          }}
          onClick={() => setShowNewComplaintModal(false)}
        >
          {/* Modal */}
          <div className="relative z-10 w-full max-w-2xl">
            <div className="w-full max-h-[90vh] rounded-2xl bg-white/90 backdrop-blur-md shadow-2xl border border-white/40 overflow-hidden flex flex-col">
              {/* Header */}
              <div className="flex items-center justify-between px-6 py-4 bg-gradient-to-r from-[#004990] to-[#0066CC] text-white">
                <h3 className="text-lg font-semibold">Nouvelle Réclamation</h3>
                <button
                  onClick={() => setShowNewComplaintModal(false)}
                  className="text-white/80 hover:text-white"
                  aria-label="Fermer"
                >
                  <XCircle className="w-6 h-6" />
                </button>
              </div>
              {/* Body */}
              <div className="flex-1 px-6 py-5 overflow-y-auto">
                <ReclamationForm
                  compact
                  onSuccess={() => setShowNewComplaintModal(false)}
                  onCancel={() => setShowNewComplaintModal(false)}
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ClientDashboardLayout;