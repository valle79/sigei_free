import axios from "axios";
import { setupInterceptors } from "./interceptors";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8888";

const apiClient = axios.create({
     baseURL: API_BASE_URL,
     headers: {
          "Content-Type": "application/json; charset=utf-8",
          "Accept": "application/json; charset=utf-8",
     },
     responseEncoding: "utf8",
     timeout: 15000,
});

apiClient.interceptors.request.use((config) => {
     return config;
}, error => {
     return Promise.reject(error);
});

apiClient.interceptors.response.use((response) => {
     return response;
}, error => {
     return Promise.reject(error);
});

setupInterceptors(apiClient);

export default apiClient;
