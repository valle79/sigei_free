import axios from "axios";
import { setupInterceptors } from "./interceptors";

const API_BASE_URL = import.meta.env.VITE_API_URL || "https://sigei.ddns.net/sigei/gateway";

const apiClient = axios.create({
     baseURL: API_BASE_URL,
     headers: {
          "Content-Type": "application/json; charset=utf-8",
          "Accept": "application/json; charset=utf-8",
     },
     responseEncoding: "utf8",
     timeout: 15000,
});

setupInterceptors(apiClient);

export default apiClient;
