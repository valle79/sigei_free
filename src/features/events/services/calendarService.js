import apiClient from "@/core/api/apiClient";
import { ENDPOINTS } from "@/core/api/endpoints";

export const calendarService = {
     // Obtener todos los calendarios
     getAll: async () => {
          const response = await apiClient.get(ENDPOINTS.CALENDARS.BASE);
          return response.data;
     },

     // Obtener calendario por ID
     getById: async (id) => {
          const response = await apiClient.get(ENDPOINTS.CALENDARS.BY_ID(id));
          return response.data;
     },

     // Obtener calendarios por institución
     getByInstitution: async (institutionId) => {
          const response = await apiClient.get(ENDPOINTS.CALENDARS.BY_INSTITUTION(institutionId));
          return response.data;
     },

     // Obtener calendario con sus eventos
     getWithEvents: async (id) => {
          const response = await apiClient.get(ENDPOINTS.CALENDARS.WITH_EVENTS(id));
          return response.data;
     },

     // Crear calendario
     create: async (calendarData) => {
          const response = await apiClient.post(ENDPOINTS.CALENDARS.BASE, calendarData);
          return response.data;
     },

     // Importar calendario (con eventos opcionales)
     import: async (calendarData, eventIds = null) => {
          const url = eventIds && eventIds.length > 0
               ? `${ENDPOINTS.CALENDARS.IMPORT}?eventIds=${eventIds.join(',')}`
               : ENDPOINTS.CALENDARS.IMPORT;
          const response = await apiClient.post(url, calendarData);
          return response.data;
     },

     // Añadir eventos a calendario
     addEvents: async (calendarId, eventIds) => {
          const response = await apiClient.post(
               ENDPOINTS.CALENDARS.ADD_EVENTS(calendarId),
               { eventIds }
          );
          return response.data;
     },
};
