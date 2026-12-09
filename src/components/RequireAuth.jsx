import { Navigate, Outlet, useLocation } from "react-router-dom";
import AuthService from "../services/auth.service.js";

/**
 * Route guard: protected tree only when a JWT is present in localStorage.
 * Expired tokens are handled by the axios interceptor (401/403 → login).
 */
const RequireAuth = () => {
  const location = useLocation();

  if (!AuthService.isAuthenticated()) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return <Outlet />;
};

export default RequireAuth;
