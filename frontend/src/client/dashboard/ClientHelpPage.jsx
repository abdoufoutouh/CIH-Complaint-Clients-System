import React from "react";
import ClientSidebar from "./components/ClientSidebar.jsx";
import ClientTopNavbar from "./components/ClientTopNavbar.jsx";

const ClientHelpPage = () => {
  return (
    <div className="flex min-h-screen w-full bg-gradient-to-br from-slate-50 via-blue-50/30 to-orange-50/20 relative">
      <ClientSidebar />
      <div className="flex-1 flex flex-col overflow-hidden relative z-10">
        <ClientTopNavbar title="Aide" />
        <div className="p-6">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-3">Besoin d'aide ?</h2>
            <p className="text-gray-600">Consultez la FAQ ou contactez le support.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ClientHelpPage;

