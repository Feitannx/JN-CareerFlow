import axios, { type InternalAxiosRequestConfig } from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 10000,
});

// Separate Axios instance for refreshing tokens.
// This prevents the refresh request from triggering the same interceptor.
const refreshApi = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 10000,
});

// Prevent multiple simultaneous refresh requests.
let refreshPromise: Promise<string> | null = null;

// Automatically attach the access token to API requests.
api.interceptors.request.use((config) => {
  const accessToken = sessionStorage.getItem("accessToken");

  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }

  return config;
});

// Automatically refresh expired access tokens.
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config as
      | (InternalAxiosRequestConfig & { _retry?: boolean })
      | undefined;

    if (!originalRequest || error.response?.status !== 401) {
      return Promise.reject(error);
    }

    // Do not attempt refreshing for authentication endpoints.
    const excludedEndpoints = [
      "/accounts/login/",
      "/accounts/register/",
      "/accounts/verify-email/",
      "/accounts/resend-verification/",
      "/accounts/token/refresh/",
      "/accounts/logout/",
    ];

    const isExcludedEndpoint = excludedEndpoints.some((endpoint) =>
      originalRequest.url?.includes(endpoint),
    );

    if (isExcludedEndpoint || originalRequest._retry) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    const refreshToken = sessionStorage.getItem("refreshToken");

    if (!refreshToken) {
      sessionStorage.removeItem("accessToken");
      sessionStorage.removeItem("refreshToken");
      window.location.assign("/login");

      return Promise.reject(error);
    }

    try {
      // Reuse an existing refresh request if one is already running.
      if (!refreshPromise) {
        refreshPromise = refreshApi
          .post("/accounts/token/refresh/", {
            refresh: refreshToken,
          })
          .then((response) => {
            const newAccessToken = response.data.access;
            const newRefreshToken = response.data.refresh;

            sessionStorage.setItem("accessToken", newAccessToken);

            if (newRefreshToken) {
              sessionStorage.setItem("refreshToken", newRefreshToken);
            }

            return newAccessToken;
          })
          .finally(() => {
            refreshPromise = null;
          });
      }

      const newAccessToken = await refreshPromise;

      originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;

      // Retry the original API request.
      return api(originalRequest);
    } catch (refreshError) {
      sessionStorage.removeItem("accessToken");
      sessionStorage.removeItem("refreshToken");

      window.location.assign("/login");

      return Promise.reject(refreshError);
    }
  },
);

export default api;
