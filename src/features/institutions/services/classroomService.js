import apiClient from "@/core/api/apiClient";
import { ENDPOINTS } from "@/core/api/endpoints";

export const classroomService = {
     getAll: async (institutionId) => {
          const { data } = await apiClient.get(
               ENDPOINTS.INSTITUTIONS.CLASSROOMS.BASE(institutionId)
          );
          return data;
     },

     getById: async (institutionId, classroomId) => {
          const { data } = await apiClient.get(
               ENDPOINTS.INSTITUTIONS.CLASSROOMS.BY_ID(institutionId, classroomId)
          );
          return data;
     },

     create: async (institutionId, payload) => {
          const { data } = await apiClient.post(
               ENDPOINTS.INSTITUTIONS.CLASSROOMS.BASE(institutionId),
               payload
          );
          return data;
     },

     update: async (institutionId, classroomId, payload) => {
          const { data } = await apiClient.put(
               ENDPOINTS.INSTITUTIONS.CLASSROOMS.BY_ID(institutionId, classroomId),
               payload
          );
          return data;
     },

     toggleStatus: async (institutionId, classroomId) => {
          const { data } = await apiClient.patch(
               ENDPOINTS.INSTITUTIONS.CLASSROOMS.TOGGLE_STATUS(institutionId, classroomId)
          );
          return data;
     },
};
