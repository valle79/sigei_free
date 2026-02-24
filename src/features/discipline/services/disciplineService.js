import apiClient from "@/core/api/apiClient";
import { ENDPOINTS } from "@/core/api/endpoints";

export const disciplineService = {
     getAll: async () => {
          const { data } = await apiClient.get(ENDPOINTS.DISCIPLINE.BASE);
          return data;
     },

     getById: async (id) => {
          const { data } = await apiClient.get(ENDPOINTS.DISCIPLINE.BY_ID(id));
          return data;
     },

     create: async (payload) => {
          const { data } = await apiClient.post(ENDPOINTS.DISCIPLINE.BASE, payload);
          return data;
     },

     update: async (id, payload) => {
          const { data } = await apiClient.put(ENDPOINTS.DISCIPLINE.BY_ID(id), payload);
          return data;
     },
};
