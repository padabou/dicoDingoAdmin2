import axios from "axios";
import AuthService from "../services/auth.service.js";

export const axiosInstanceSecure = axios.create({
  baseURL: import.meta.env.VITE_APP_BACKEND_BASE_URL
});

let responseInterceptorId = null;

function isLoginPath() {
  const path = window.location.pathname || "";
  return path === "/login" || path.endsWith("/login");
}

/**
 * Register the 401/403 response interceptor once.
 * Call from a component under BrowserRouter (needs navigate).
 */
const setupAxiosInterceptors = (navigate) => {
  if (responseInterceptorId !== null) {
    axiosInstanceSecure.interceptors.response.eject(responseInterceptorId);
    responseInterceptorId = null;
  }

  responseInterceptorId = axiosInstanceSecure.interceptors.response.use(
    (response) => response,
    (error) => {
      const status = error.response?.status;
      if (status === 401 || status === 403) {
        AuthService.clearSession();
        if (!isLoginPath()) {
          navigate("/login", { replace: true });
        }
      }
      return Promise.reject(error);
    }
  );
};

export { setupAxiosInterceptors };
