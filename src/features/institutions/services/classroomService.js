import apiClient from "@/core/api/apiClient";
import { ENDPOINTS } from "@/core/api/endpoints";

export const classroomService = {
     getAll: async (institutionId) => {
          const { data } = await apiClient.get(
               ENDPOINTS.CLASSROOMS.BY_INSTITUTION(institutionId)
          );
          return data;
     },

     getById: async (institutionId, classroomId) => {
          const { data } = await apiClient.get(
               ENDPOINTS.CLASSROOMS.BY_ID(classroomId)
          );
          return data;
     },

     create: async (institutionId, payload) => {
          const { data } = await apiClient.post(
               ENDPOINTS.CLASSROOMS.BASE,
               { ...payload, institutionId }
          );
          return data;
     },

     update: async (institutionId, classroomId, payload) => {
          const { data } = await apiClient.put(
               ENDPOINTS.CLASSROOMS.BY_ID(classroomId),
               payload
          );
          return data;
     },

     toggleStatus: async (institutionId, classroomId, currentStatus) => {
          if (currentStatus === "ACTIVE" || currentStatus === "A") {
               const { data } = await apiClient.delete(ENDPOINTS.CLASSROOMS.BY_ID(classroomId));
               return data;
          } else {
               const { data } = await apiClient.patch(ENDPOINTS.CLASSROOMS.RESTORE(classroomId));
               return data;
          }
     },
};
