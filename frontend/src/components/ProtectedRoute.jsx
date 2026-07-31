import { Navigate } from "react-router-dom";

function ProtectedRoute({ children }) {
  // Check whether a login token exists
  const token = localStorage.getItem("access_token");

  // Send unauthenticated users back to login
  if (!token) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

export default ProtectedRoute;