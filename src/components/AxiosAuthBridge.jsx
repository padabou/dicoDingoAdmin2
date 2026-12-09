import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { setupAxiosInterceptors } from "../utils/axiosInterceptor.jsx";

/**
 * Mounts once under BrowserRouter so axios can redirect with react-router navigate.
 */
const AxiosAuthBridge = ({ children }) => {
  const navigate = useNavigate();

  useEffect(() => {
    setupAxiosInterceptors(navigate);
  }, [navigate]);

  return children;
};

export default AxiosAuthBridge;
