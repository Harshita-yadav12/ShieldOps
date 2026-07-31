import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
} from "react-router-dom";


import ProtectedRoute from "./components/ProtectedRoute";

import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";

import Alerts from "./pages/Alerts";
import SecurityLogs from "./pages/SecurityLogs";
import ThreatIntelligence from "./pages/ThreatIntelligence";
import Analytics from "./pages/Analytics";
import Settings from "./pages/Settings";


function App() {

  return (

    <BrowserRouter>

      <Routes>


        {/* Default */}

        <Route
          path="/"
          element={
            <Navigate
              to="/login"
              replace
            />
          }
        />



        {/* Login */}

        <Route
          path="/login"
          element={
            <Login />
          }
        />



        {/* Dashboard */}

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />



        {/* Alerts */}

        <Route
          path="/alerts"
          element={
            <ProtectedRoute>
              <Alerts />
            </ProtectedRoute>
          }
        />



        {/* Security Logs */}

        <Route
          path="/logs"
          element={
            <ProtectedRoute>
              <SecurityLogs />
            </ProtectedRoute>
          }
        />



        {/* Threat Intelligence */}

        <Route
          path="/threat-intelligence"
          element={
            <ProtectedRoute>
              <ThreatIntelligence />
            </ProtectedRoute>
          }
        />



        {/* Analytics */}

        <Route
          path="/analytics"
          element={
            <ProtectedRoute>
              <Analytics />
            </ProtectedRoute>
          }
        />



        {/* Settings */}

        <Route
          path="/settings"
          element={
            <ProtectedRoute>
              <Settings />
            </ProtectedRoute>
          }
        />



        {/* Unknown */}

        <Route
          path="*"
          element={
            <Navigate
              to="/dashboard"
              replace
            />
          }
        />


      </Routes>


    </BrowserRouter>

  );

}


export default App;