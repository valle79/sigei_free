import apiClient from "@/core/api/apiClient";
import { ENDPOINTS } from "@/core/api/endpoints";

export const enrollmentService = {
     getAll: async () => {
          const { data } = await apiClient.get(ENDPOINTS.ENROLLMENTS.BASE);
          return data;
     },

     getById: async (id) => {
          const { data } = await apiClient.get(ENDPOINTS.ENROLLMENTS.BY_ID(id));
          return data;
     },

     create: async (payload) => {
          const { data } = await apiClient.post(ENDPOINTS.ENROLLMENTS.BASE, payload);
          return data;
     },

     update: async (id, payload) => {
          const { data } = await apiClient.put(ENDPOINTS.ENROLLMENTS.BY_ID(id), payload);
          return data;
     },
};
