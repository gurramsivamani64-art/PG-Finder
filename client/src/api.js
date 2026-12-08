import axios from "axios";

const PROD_API = "https://pg-finder-y4ja.onrender.com/api";

const api = axios.create({
  baseURL:
    import.meta.env.VITE_API_URL ||
    (import.meta.env.PROD ? PROD_API : "http://localhost:5000/api"),
});

// Attach the login token to every request automatically
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default api;