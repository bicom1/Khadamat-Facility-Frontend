import axios from "axios";

// Local: Vite proxies /api → localhost:5000 when VITE_API_URL is unset.
// Production: set VITE_API_URL (see .env.production) to the Render API base, e.g.
// https://khadamat-facility-backend.onrender.com/api
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api",
});

/** Absolute backend origin for /uploads and other static assets. */
export const backendOrigin = (() => {
  const apiUrl = import.meta.env.VITE_API_URL;
  if (!apiUrl || apiUrl.startsWith("/")) return "";
  return apiUrl.replace(/\/api\/?$/, "");
})();

export const assetUrl = (path) => {
  if (!path) return "";
  if (/^https?:\/\//i.test(path)) return path;
  return `${backendOrigin}${path.startsWith("/") ? path : `/${path}`}`;
};

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("khadamat_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response && err.response.status === 401) {
      localStorage.removeItem("khadamat_token");
      localStorage.removeItem("khadamat_user");
      if (!window.location.pathname.startsWith("/login")) {
        window.location.href = "/login";
      }
    }
    return Promise.reject(err);
  }
);

export default api;