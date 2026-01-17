import React from "react";
import ClientSidebar from "./components/ClientSidebar.jsx";
import ClientTopNavbar from "./components/ClientTopNavbar.jsx";
import ChatbotAssistant from "./components/ChatbotAssistant.jsx";

const ClientChatbotPage = () => {
  return (
    <div className="flex min-h-screen w-full bg-gradient-to-br from-slate-50 via-blue-50/30 to-orange-50/20 relative">
      <ClientSidebar />
      <div className="flex-1 flex flex-col overflow-hidden relative z-10">
        <ClientTopNavbar title="Assistant IA" />
        <div className="p-6">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100">
            <ChatbotAssistant />
          </div>
        </div>
      </div>
    </div>
  );
};

export default ClientChatbotPage;

