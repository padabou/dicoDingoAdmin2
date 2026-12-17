import { axiosInstanceSecure } from "../utils/axiosInterceptor.jsx";
import authHeader from "./auth-header";

const API_URL = "/admin/keyword-links";

const getAll = (enabled, search) => {
  const params = {};
  if (enabled === true || enabled === false) {
    params.enabled = enabled;
  }
  if (search) {
    params.search = search;
  }
  return axiosInstanceSecure.get(API_URL, { headers: authHeader(), params });
};

const getById = (id) => {
  return axiosInstanceSecure.get(`${API_URL}/${id}`, { headers: authHeader() });
};

const create = (data) => {
  return axiosInstanceSecure.post(API_URL, data, { headers: authHeader() });
};

const update = (id, data) => {
  return axiosInstanceSecure.put(`${API_URL}/${id}`, data, {
    headers: authHeader(),
  });
};

const patchEnabled = (id, enabled) => {
  return axiosInstanceSecure.patch(
    `${API_URL}/${id}`,
    { enabled },
    { headers: authHeader() }
  );
};

const patchNofollow = (id, nofollow) => {
  return axiosInstanceSecure.patch(
    `${API_URL}/${id}`,
    { nofollow },
    { headers: authHeader() }
  );
};

const remove = (id) => {
  return axiosInstanceSecure.delete(`${API_URL}/${id}`, {
    headers: authHeader(),
  });
};

const importItems = (items, force = false) => {
  return axiosInstanceSecure.post(
    `${API_URL}/import`,
    { items, force },
    { headers: authHeader() }
  );
};

const seed = () => {
  return axiosInstanceSecure.post(`${API_URL}/seed`, null, {
    headers: authHeader(),
  });
};

const applyEncyclopediaCleanup = () => {
  return axiosInstanceSecure.post(`${API_URL}/apply-encyclopedia-cleanup`, null, {
    headers: authHeader(),
  });
};

const purgeDisabled = () => {
  return axiosInstanceSecure.post(`${API_URL}/purge-disabled`, null, {
    headers: authHeader(),
  });
};

const KeywordLinkService = {
  getAll,
  getById,
  create,
  update,
  patchEnabled,
  patchNofollow,
  remove,
  importItems,
  seed,
  applyEncyclopediaCleanup,
  purgeDisabled,
};

export default KeywordLinkService;
