import axios from "axios";

const API_URL = `${import.meta.env.VITE_APP_BACKEND_BASE_URL}/api/auth/`;

const SESSION_KEYS = ["user", "userUsername", "userType", "userEmail"];

const register = (username, email, password) => {
  return axios.post(`${API_URL}signup`, {
    username,
    email,
    password
  });
};

const login = (username, password) => {
  return axios
    .post(`${API_URL}signin`, {
      username,
      password
    })
    .then((response) => {
      if (response.data?.accessToken) {
        localStorage.setItem("user", JSON.stringify(response.data));
      }
      return response.data;
    });
};

const clearSession = () => {
  SESSION_KEYS.forEach((key) => localStorage.removeItem(key));
};

const logout = () => {
  clearSession();
};

const getCurrentUser = () => {
  const raw = localStorage.getItem("user");
  if (!raw) {
    return null;
  }
  try {
    return JSON.parse(raw);
  } catch {
    clearSession();
    return null;
  }
};

const isAuthenticated = () => {
  const user = getCurrentUser();
  return Boolean(user?.accessToken);
};

const AuthService = {
  register,
  login,
  logout,
  clearSession,
  getCurrentUser,
  isAuthenticated
};

export default AuthService;
