// //AXIOS INTERCEPTOR
import axios from "axios";
import { ACCESS_TOKEN,REFRESH_TOKEN } from "./constants"

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
});

// Request interceptor → attach token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(ACCESS_TOKEN);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor → refresh on 401
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Prevent infinite loop
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refresh = localStorage.getItem(REFRESH_TOKEN);
        if (!refresh) {
          // No refresh token → force logout
          window.location.href = "/login";
          return Promise.reject(error);
        }

        // Request new access token
        const res = await axios.post(`${import.meta.env.VITE_API_URL}/api/token/refresh/`, {
          refresh,
        });

        // Save new token
        localStorage.setItem(ACCESS_TOKEN, res.data.access);

        // Update header and retry original request
        originalRequest.headers.Authorization = `Bearer ${res.data.access}`;
        return api(originalRequest);
      } catch (refreshError) {
        // Refresh failed → logout
        localStorage.removeItem(ACCESS_TOKEN);
        localStorage.removeItem(REFRESH_TOKEN);
        window.location.href = "/login";
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);



// export default api;/

// api.interceptors.request.use(
//   (config) => {
//     const token = localStorage.getItem("ACCESS_TOKEN");

//     // Don't attach token for login or register
//     if (token && !config.url.includes("/user/register") && !config.url.includes("/token")) {
//       config.headers.Authorization = `Bearer ${token}`;
//     }

//     return config;
//   },
//   (error) => Promise.reject(error)
// );

// api.interceptors.request.use(
//   (config) => {
//     const token = localStorage.getItem("accessToken");

//     // Define public endpoints that do NOT need tokens
//     const publicPaths = ["/user/register", "/user/login", "/token/refresh"];

//     // Check if request URL matches any public path
//     const isPublic = publicPaths.some(path => config.url.includes(path));

//     if (token && !isPublic) {
//       config.headers.Authorization = `Bearer ${token}`;
//     }

//     return config;
//   },
//   (error) => Promise.reject(error)
// );

export default api
