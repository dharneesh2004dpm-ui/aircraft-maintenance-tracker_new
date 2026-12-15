import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://127.0.0.1:8000/api/",
});

// Ovvoru request-kum token automatic-a add aagum
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Token ${token}`;
  }
  return config;
});

// Token expire/invalid na login page-ku anuppum
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.clear();
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

// Server error-la irundhu padikka-kudiya message eduthu tharum
export function getErrorMessage(err) {
  const data = err.response && err.response.data;
  if (!data) return "Server not reachable. Is the backend running?";
  if (typeof data === "string") return "Server error. Please try again.";
  if (data.detail) return data.detail;
  if (data.non_field_errors) return data.non_field_errors.join(" ");
  const first = Object.entries(data)[0];
  if (first) {
    const [field, message] = first;
    return `${field}: ${Array.isArray(message) ? message.join(" ") : message}`;
  }
  return "Something went wrong.";
}

export default api;