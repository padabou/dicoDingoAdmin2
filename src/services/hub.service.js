import { axiosInstanceSecure } from "../utils/axiosInterceptor.jsx";
import authHeader from "./auth-header";

const API_URL = "/admin/hubs";

const getAll = () => {
  return axiosInstanceSecure.get(API_URL, { headers: authHeader() });
};

const getById = (id) => {
  return axiosInstanceSecure.get(`${API_URL}/${id}`, { headers: authHeader() });
};

const listArticles = (type, search) => {
  const params = {};
  if (type) {
    params.type = type;
  }
  if (search) {
    params.search = search;
  }
  return axiosInstanceSecure.get(`${API_URL}/articles`, {
    headers: authHeader(),
    params,
  });
};

const create = (data) => {
  return axiosInstanceSecure.post(API_URL, data, { headers: authHeader() });
};

const update = (id, data) => {
  return axiosInstanceSecure.put(`${API_URL}/${id}`, data, {
    headers: authHeader(),
  });
};

const HubService = {
  getAll,
  getById,
  listArticles,
  create,
  update,
};

export default HubService;
