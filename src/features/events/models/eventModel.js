// Event Types (basado en el backend)
export const EVENT_TYPES = {
     CIVICO: "CIVICO",
     CULTURAL: "CULTURAL",
     RELIGIOSO: "RELIGIOSO",
     INSTITUCIONAL: "INSTITUCIONAL",
};

export const EVENT_TYPE_LABELS = {
     [EVENT_TYPES.CIVICO]: "Cívico",
     [EVENT_TYPES.CULTURAL]: "Cultural",
     [EVENT_TYPES.RELIGIOSO]: "Religioso",
     [EVENT_TYPES.INSTITUCIONAL]: "Institucional",
};

export const EVENT_TYPE_OPTIONS = Object.keys(EVENT_TYPES).map((key) => ({
     value: EVENT_TYPES[key],
     label: EVENT_TYPE_LABELS[EVENT_TYPES[key]],
}));

// Event Status
export const EVENT_STATUS = {
     ACTIVE: "ACTIVE",
     INACTIVE: "INACTIVE",
};

export const EVENT_STATUS_LABELS = {
     [EVENT_STATUS.ACTIVE]: "Activo",
     [EVENT_STATUS.INACTIVE]: "Inactivo",
};

// Factory para crear evento vacío
export function createEmptyEvent() {
     return {
          title: "",
          description: "",
          startDate: "",
          endDate: "",
          eventType: EVENT_TYPES.CIVICO,
          isHoliday: false,
          isRecurring: false,
          isNational: false,
          affectsClasses: false,
     };
}

// Formatear para enviar al backend (CREATE)
export function formatEventForCreate(event, institutionId, userId) {
     return {
          institutionId,
          title: event.title,
          description: event.description,
          startDate: event.startDate,
          endDate: event.endDate,
          eventType: event.eventType,
          isHoliday: event.isHoliday || false,
          isRecurring: event.isRecurring || false,
          isNational: event.isNational || false,
          affectsClasses: event.affectsClasses || false,
          createdBy: userId,
     };
}

// Formatear para actualizar (UPDATE)
export function formatEventForUpdate(event) {
     return {
          title: event.title,
          description: event.description,
          startDate: event.startDate,
          endDate: event.endDate,
          eventType: event.eventType,
          isHoliday: event.isHoliday || false,
          isRecurring: event.isRecurring || false,
          isNational: event.isNational || false,
          affectsClasses: event.affectsClasses || false,
     };
}
