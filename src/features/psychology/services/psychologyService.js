import apiClient from "@/core/api/apiClient";
import { ENDPOINTS } from "@/core/api/endpoints";

export const psychologyService = {
     getAll: async () => {
          const { data } = await apiClient.get(ENDPOINTS.PSYCHOLOGY.BASE);
          return data;
     },

     getById: async (id) => {
          const { data } = await apiClient.get(ENDPOINTS.PSYCHOLOGY.BY_ID(id));
          return data;
     },

     create: async (payload) => {
          const { data } = await apiClient.post(ENDPOINTS.PSYCHOLOGY.BASE, payload);
          return data;
     },

     update: async (id, payload) => {
          const { data } = await apiClient.put(ENDPOINTS.PSYCHOLOGY.BY_ID(id), payload);
          return data;
     },
};
