import apiClient from "@/core/api/apiClient";
import { ENDPOINTS } from "@/core/api/endpoints";

export const attendanceService = {
     getAll: async () => {
          const { data } = await apiClient.get(ENDPOINTS.ATTENDANCE.BASE);
          return data;
     },

     getById: async (id) => {
          const { data } = await apiClient.get(ENDPOINTS.ATTENDANCE.BY_ID(id));
          return data;
     },

     create: async (payload) => {
          const { data } = await apiClient.post(ENDPOINTS.ATTENDANCE.BASE, payload);
          return data;
     },

     update: async (id, payload) => {
          const { data } = await apiClient.put(ENDPOINTS.ATTENDANCE.BY_ID(id), payload);
          return data;
     },
};
