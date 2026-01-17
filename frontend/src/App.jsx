import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { ClientProvider } from "./context/ClientContext";
import Login from "./pages/Login";
import ClientLogin from "./pages/ClientLogin";
import StaffLogin from "./pages/StaffLogin";
import Signup from "./pages/Signup";
import AdminDashboard from "./admin/dashboard/AdminDashboard.jsx";
import AgentManagement from "./admin/agents/AgentManagement.jsx";
import ReclamationsManagement from "./admin/reclamations/ReclamationsManagement.jsx";
import Statistics from "./admin/pages/Statistics.jsx";
import Performance from "./admin/pages/Performance.jsx";
import System from "./admin/pages/System.jsx";
import Groups from "./admin/pages/Groups.jsx";
import Settings from "./admin/pages/Settings.jsx";
import AgentDashboard from "./agent/dashboard/AgentDashboard.jsx";
import AgentSettings from "./agent/dashboard/AgentSettings.jsx";
import ClientDashboardLayout from "./client/dashboard/ClientDashboardLayout.jsx";
import ClientSettings from "./client/dashboard/ClientSettings.jsx";
import ClientHistoryPage from "./client/dashboard/ClientHistoryPage.jsx";
import ActiveReclamations from "./pages/client/ActiveReclamations.jsx";
import ReclamationDetails from "./pages/ReclamationDetails";
import SubmitReclamation from "./pages/SubmitReclamation.jsx";
import StatisticsPage from "./agent/dashboard/StatisticsPage";
import Historique from "./agent/historique/Historique.jsx";
import AgentInboxMessages from "./agent/dashboard/AgentInboxMessages.jsx";
import React from "react";

// --- Helper Components for Routing Logic ---

/**
 * GOAL: Protect routes and handle the back button after logout.
 * If the user is not logged in, it redirects them to the /login page.
 * This component correctly handles the "back button after logout" issue. When a user
 * logs out and clicks back, this component re-renders, sees the token is gone,
 * and immediately redirects to /login before the protected page can be shown.
 */
const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem("jwt_token");
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  return children;
};

/**
 * GOAL: Redirect logged-in users away from public pages like /login.
 * If a user is already logged in, this will redirect them to their
 * appropriate dashboard instead of showing them the Login or Signup page.
 */
const PublicRoute = ({ children }) => {
  const token = localStorage.getItem("jwt_token");
  const role = localStorage.getItem("user_role");

  // Use useMemo to prevent unnecessary re-renders
  const shouldRedirect = React.useMemo(() => {
    if (token && role) {
      if (role === "ROLE_ADMIN") return "/admin/dashboard";
      if (role === "ROLE_AGENT") return "/agent/dashboard";
      if (role === "ROLE_CLIENT") return "/client/dashboard";
    }
    return null;
  }, [token, role]);

  if (shouldRedirect) {
    return <Navigate to={shouldRedirect} replace />;
  }
  
  return children;
};

/**
 * GOAL: Handle the initial redirect from the root path "/".
 * Determines where a user should go when they first visit the site.
 */
const RootRedirect = () => {
    const token = localStorage.getItem("jwt_token");
    const role = localStorage.getItem("user_role");

    // Use useMemo to prevent unnecessary re-renders
    const redirectPath = React.useMemo(() => {
        if (!token) {
            return "/login";
        }

        if (role === "ROLE_ADMIN") return "/admin/dashboard";
        if (role === "ROLE_AGENT") return "/agent/dashboard";
        if (role === "ROLE_CLIENT") return "/client/dashboard";

        // Default redirect if token exists but role is unclear
        return "/login";
    }, [token, role]);

    return <Navigate to={redirectPath} replace />;
}


// --- Main Application Component ---

const App = () => {
  return (
    <ClientProvider>
      <BrowserRouter>
        <Routes>
        {/* 1. Root path is handled by our dedicated redirect component */}
        <Route path="/" element={<RootRedirect />} />

        {/* 2. Public routes are wrapped to prevent access by logged-in users */}
        <Route
          path="/login"
          element={<PublicRoute><ClientLogin /></PublicRoute>}
        />
        <Route
          path="/login/staff"
          element={<PublicRoute><StaffLogin /></PublicRoute>}
        />
        <Route
          path="/signup"
          element={<PublicRoute><Signup /></PublicRoute>}
        />

        {/* 3. All private/protected routes are wrapped with ProtectedRoute */}
        <Route
          path="/admin/dashboard"
          element={<ProtectedRoute><AdminDashboard /></ProtectedRoute>}
        />
        <Route
          path="/admin/agents"
          element={<ProtectedRoute><AgentManagement /></ProtectedRoute>}
        />
        <Route
          path="/admin/reclamations"
          element={<ProtectedRoute><ReclamationsManagement /></ProtectedRoute>}
        />
        <Route
          path="/admin/statistics"
          element={<ProtectedRoute><Statistics /></ProtectedRoute>}
        />
        <Route
          path="/admin/performance"
          element={<ProtectedRoute><Performance /></ProtectedRoute>}
        />
        <Route
          path="/admin/groups"
          element={<ProtectedRoute><Groups /></ProtectedRoute>}
        />
        <Route
          path="/admin/system"
          element={<ProtectedRoute><System /></ProtectedRoute>}
        />
        <Route
          path="/admin/settings"
          element={<ProtectedRoute><Settings /></ProtectedRoute>}
        />
        <Route
          path="/agent/dashboard"
          element={<ProtectedRoute><AgentDashboard /></ProtectedRoute>}
        />
        <Route
          path="/agent/statistiques"
          element={<ProtectedRoute><StatisticsPage /></ProtectedRoute>}
        />
        <Route
          path="/agent/inbox"
          element={<ProtectedRoute><AgentInboxMessages /></ProtectedRoute>}
        />
        <Route
          path="/agent/reclamation/:clientId/:reclamationId"
          element={<ProtectedRoute><ReclamationDetails /></ProtectedRoute>}
        />
        <Route
          path="/agent/historique"
          element={<ProtectedRoute><Historique /></ProtectedRoute>}
        />
        <Route
          path="/agent/settings"
          element={<ProtectedRoute><AgentSettings /></ProtectedRoute>}
        />
        <Route
          path="/client/dashboard/*"
          element={<ProtectedRoute><ClientDashboardLayout /></ProtectedRoute>}
        />
        <Route
          path="/client/settings"
          element={<ProtectedRoute><ClientSettings /></ProtectedRoute>}
        />
        <Route
          path="/client/reclamations/actives"
          element={<ProtectedRoute><ActiveReclamations /></ProtectedRoute>}
        />
        <Route
          path="/client/history"
          element={<ProtectedRoute><ClientHistoryPage /></ProtectedRoute>}
        />
        <Route
          path="/client/reclamations/nouvelle"
          element={<ProtectedRoute><SubmitReclamation /></ProtectedRoute>}
        />

        {/* 4. A catch-all route to redirect any unknown URL back to the root handler */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
    </ClientProvider>
  );
};

export default App;







