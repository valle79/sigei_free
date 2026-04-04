import apiClient from "@/core/api/apiClient";
import { ENDPOINTS } from "@/core/api/endpoints";

// Normalizar datos del backend (snake_case a camelCase)
function normalizeCalendar(calendar) {
     if (!calendar) return calendar;
     console.log("[normalizeCalendar] Normalizando:", calendar);
     const normalized = {
          id: calendar.id,
          institutionId: calendar.institution_id || calendar.institutionId,
          academicYear: calendar.academic_year || calendar.academicYear,
          academicYearName: calendar.academic_year_name || calendar.academicYearName || "",
          startDate: calendar.start_date || calendar.startDate,
          endDate: calendar.end_date || calendar.endDate,
          status: calendar.status || "ACTIVE",
          createdAt: calendar.created_at || calendar.createdAt,
          updatedAt: calendar.updated_at || calendar.updatedAt,
     };
     console.log("[normalizeCalendar] Resultado normalizado:", normalized);
     return normalized;
}

// Normalizar array de calendarios
function normalizeCalendars(calendars) {
     return Array.isArray(calendars) ? calendars.map(normalizeCalendar) : [];
}

// Extraer payload real de respuestas que pueden venir como:
// 1) { success, message, data }
// 2) [{ success, message, data }, ...]
// 3) payload directo (objeto o array)
function unwrapApiData(payload) {
     if (Array.isArray(payload)) {
          return payload.map((item) => (item && typeof item === "object" && "data" in item ? item.data : item));
     }

     if (payload && typeof payload === "object" && "data" in payload) {
          return payload.data;
     }

     return payload;
}

export const calendarService = {
     // Obtener todos los calendarios
     getAll: async () => {
          console.log("[CalendarService] Obteniendo todos los calendarios");
          try {
               const response = await apiClient.get(ENDPOINTS.CALENDARS.BASE);
               console.log("[CalendarService] Respuesta getAll:", response.data);
               const calendarsData = unwrapApiData(response.data);
               return normalizeCalendars(calendarsData);
          } catch (error) {
               console.error("[CalendarService] Error en getAll:", error?.response?.data);
               throw error;
          }
     },

     // Obtener calendario por ID
     getById: async (id) => {
          const response = await apiClient.get(ENDPOINTS.CALENDARS.BY_ID(id));
          const calendar = unwrapApiData(response.data);
          return normalizeCalendar(calendar);
     },

     // Obtener calendarios por institución
     getByInstitution: async (institutionId) => {
          console.log("[CalendarService] Obteniendo calendarios para institución:", institutionId);
          try {
               const endpoint = ENDPOINTS.CALENDARS.BY_INSTITUTION(institutionId);
               console.log("[CalendarService] Endpoint:", endpoint);
               const response = await apiClient.get(endpoint);
               console.log("[CalendarService] Respuesta completa del GET:", JSON.stringify(response.data, null, 2));
               console.log("[CalendarService] Tipo de response.data:", typeof response.data);
               console.log("[CalendarService] Es array?:", Array.isArray(response.data));
               console.log("[CalendarService] response.data.data existe?:", response.data.data !== undefined);
               
               const calendarsData = unwrapApiData(response.data);
               console.log("[CalendarService] Datos después de extraer wrapper:", JSON.stringify(calendarsData, null, 2));
               console.log("[CalendarService] ¿Es array?:", Array.isArray(calendarsData));
               console.log("[CalendarService] Cantidad de calendarios:", Array.isArray(calendarsData) ? calendarsData.length : 'N/A');
               
               const normalized = normalizeCalendars(calendarsData);
               console.log("[CalendarService] Datos normalizados:", JSON.stringify(normalized, null, 2));
               return normalized;
          } catch (error) {
               console.error("[CalendarService] Error al obtener calendarios:", error);
               console.error("[CalendarService] Status:", error?.response?.status);
               console.error("[CalendarService] Data:", error?.response?.data);
               throw error;
          }
     },

     // Obtener calendario con sus eventos
     getWithEvents: async (id) => {
          const response = await apiClient.get(ENDPOINTS.CALENDARS.WITH_EVENTS(id));
          const calendar = unwrapApiData(response.data);
          return {
               ...normalizeCalendar(calendar),
               events: calendar.events || [],
          };
     },

     // Crear calendario
     create: async (calendarData) => {
          console.log("[CalendarService] Creando calendario con datos:", JSON.stringify(calendarData, null, 2));
          try {
               const response = await apiClient.post(ENDPOINTS.CALENDARS.BASE, calendarData);
               console.log("[CalendarService] Respuesta completa:", JSON.stringify(response.data, null, 2));
               const calendar = unwrapApiData(response.data);
               console.log("[CalendarService] Calendario creado:", JSON.stringify(calendar, null, 2));
               return normalizeCalendar(calendar);
          } catch (error) {
               console.error("[CalendarService] Error al crear calendario:", error.message);
               console.error("[CalendarService] Status:", error?.response?.status);
               console.error("[CalendarService] Respuesta del error:", JSON.stringify(error?.response?.data, null, 2));
               throw error;
          }
     },

     // Importar calendario (con eventos opcionales)
     import: async (calendarData, eventIds = null) => {
          const url = eventIds && eventIds.length > 0
               ? `${ENDPOINTS.CALENDARS.IMPORT}?eventIds=${eventIds.join(',')}`
               : ENDPOINTS.CALENDARS.IMPORT;
          const response = await apiClient.post(url, calendarData);
          const calendar = unwrapApiData(response.data);
          return normalizeCalendar(calendar);
     },

     // Añadir eventos a calendario
     addEvents: async (calendarId, eventIds) => {
          const response = await apiClient.post(
               ENDPOINTS.CALENDARS.ADD_EVENTS(calendarId),
               { eventIds }
          );
          const calendar = unwrapApiData(response.data);
          return normalizeCalendar(calendar);
     },

     // Actualizar calendario
     update: async (calendarId, calendarData) => {
          const response = await apiClient.put(
               `${ENDPOINTS.CALENDARS.BASE}/${calendarId}`,
               calendarData
          );
          const calendar = unwrapApiData(response.data);
          return normalizeCalendar(calendar);
     },

     // Eliminar calendario (borrado lógico - cambia status a INACTIVE)
     delete: async (calendarId) => {
          await apiClient.delete(`${ENDPOINTS.CALENDARS.BASE}/${calendarId}`);
     },

     // Reactivar calendario (cambiar status de INACTIVE a ACTIVE)
     reactivate: async (calendarId) => {
          const response = await apiClient.post(
               `${ENDPOINTS.CALENDARS.BASE}/${calendarId}/reactivate`
          );
          const calendar = unwrapApiData(response.data);
          return normalizeCalendar(calendar);
     },
};
