import apiClient from "@/core/api/apiClient";
import { ENDPOINTS } from "@/core/api/endpoints";

export const academicService = {
     getAll: async () => {
          const { data } = await apiClient.get(ENDPOINTS.ACADEMIC.BASE);
          return data;
     },

     getById: async (id) => {
          const { data } = await apiClient.get(ENDPOINTS.ACADEMIC.BY_ID(id));
          return data;
     },

     create: async (payload) => {
          const { data } = await apiClient.post(ENDPOINTS.ACADEMIC.BASE, payload);
          return data;
     },

     update: async (id, payload) => {
          const { data } = await apiClient.put(ENDPOINTS.ACADEMIC.BY_ID(id), payload);
          return data;
     },
};
