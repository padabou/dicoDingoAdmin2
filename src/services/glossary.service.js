import { axiosInstanceSecure } from "../utils/axiosInterceptor.jsx";
import authHeader from "./auth-header";

const API_URL = "/admin/glossary";

const getLot = () => {
  return axiosInstanceSecure.get(API_URL, { headers: authHeader() });
};

const updateLot = (data) => {
  return axiosInstanceSecure.put(API_URL, data, { headers: authHeader() });
};

const listTargets = (type, search) => {
  const params = {};
  if (type) {
    params.type = type;
  }
  if (search) {
    params.search = search;
  }
  return axiosInstanceSecure.get(`${API_URL}/targets`, {
    headers: authHeader(),
    params,
  });
};

const createEntry = (data) => {
  return axiosInstanceSecure.post(`${API_URL}/entries`, data, { headers: authHeader() });
};

const updateEntry = (id, data) => {
  return axiosInstanceSecure.put(`${API_URL}/entries/${id}`, data, { headers: authHeader() });
};

const deleteEntry = (id) => {
  return axiosInstanceSecure.delete(`${API_URL}/entries/${id}`, { headers: authHeader() });
};

const savePhoto = (id, file, photoAlt) => {
  const form = new FormData();
  form.append("pictureFile", file);
  if (photoAlt) {
    form.append("photoAlt", photoAlt);
  }
  return axiosInstanceSecure.post(`${API_URL}/entries/${id}/photo`, form, {
    headers: authHeader(),
  });
};

const deletePhoto = (id) => {
  return axiosInstanceSecure.delete(`${API_URL}/entries/${id}/photo`, { headers: authHeader() });
};

const GlossaryService = {
  getLot,
  updateLot,
  listTargets,
  createEntry,
  updateEntry,
  deleteEntry,
  savePhoto,
  deletePhoto,
};

export default GlossaryService;
