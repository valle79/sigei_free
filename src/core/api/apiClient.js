import axios from "axios";
import { setupInterceptors } from "./interceptors";

const API_BASE_URL = import.meta.env.VITE_API_URL || "https://lab.vallegrande.edu.pe/sigei/gateway";

const apiClient = axios.create({
     baseURL: API_BASE_URL,
     headers: {
          "Content-Type": "application/json",
     },
     timeout: 15000,
});

setupInterceptors(apiClient);

export default apiClient;
