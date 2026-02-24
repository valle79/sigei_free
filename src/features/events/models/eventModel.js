export const EVENT_STATUS = {
     ACTIVE: "A",
     INACTIVE: "I",
     COMPLETED: "C",
     CANCELLED: "X",
};

export const EVENT_STATUS_LABELS = {
     [EVENT_STATUS.ACTIVE]: "Activo",
     [EVENT_STATUS.INACTIVE]: "Inactivo",
     [EVENT_STATUS.COMPLETED]: "Completado",
     [EVENT_STATUS.CANCELLED]: "Cancelado",
};

export const EVENT_TYPES = [
     "REUNIÓN",
     "ACTIVIDAD",
     "CEREMONIA",
     "TALLER",
     "CAPACITACIÓN",
     "DEPORTIVO",
     "CULTURAL",
];

export function createEmptyEvent() {
     return {
          id: null,
          title: "",
          description: "",
          type: "",
          date: "",
          startTime: "",
          endTime: "",
          location: "",
          organizer: "",
          status: EVENT_STATUS.ACTIVE,
     };
}

export function formatEventForApi(event) {
     return {
          title: event.title,
          description: event.description,
          type: event.type,
          date: event.date,
          startTime: event.startTime,
          endTime: event.endTime,
          location: event.location,
          organizer: event.organizer,
     };
}

export function parseEventFromApi(apiData) {
     return {
          id: apiData.id,
          title: apiData.title || "",
          description: apiData.description || "",
          type: apiData.type || "",
          date: apiData.date || "",
          startTime: apiData.startTime || "",
          endTime: apiData.endTime || "",
          location: apiData.location || "",
          organizer: apiData.organizer || "",
          status: apiData.status || EVENT_STATUS.ACTIVE,
          createdAt: apiData.createdAt || null,
     };
}
