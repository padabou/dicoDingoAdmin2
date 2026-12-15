import { axiosInstanceSecure } from "../utils/axiosInterceptor.jsx";
import authHeader from "./auth-header";

const API_URL = "/admin/export/articles";

function filenameFromDisposition(header, fallback) {
  if (!header) {
    return fallback;
  }
  const match = /filename="?([^";]+)"?/i.exec(header);
  return match?.[1] || fallback;
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

async function downloadExport(path, fallbackFilename) {
  const response = await axiosInstanceSecure.get(`${API_URL}${path}`, {
    headers: authHeader(),
    responseType: "blob",
  });
  const filename = filenameFromDisposition(
    response.headers["content-disposition"],
    fallbackFilename
  );
  downloadBlob(response.data, filename);
  return filename;
}

const exportById = (id) => downloadExport(`/${id}`, `article-${id}.json`);

const exportByType = (type) =>
  downloadExport(`?type=${encodeURIComponent(type)}`, `articles-${type}.json`);

const exportAll = () => downloadExport("", "articles-all.json");

const ExportService = {
  exportById,
  exportByType,
  exportAll,
};

export default ExportService;
