export const INCIDENT_SEVERITY = {
     LOW: "LEVE",
     MEDIUM: "MODERADO",
     HIGH: "GRAVE",
     CRITICAL: "MUY_GRAVE",
};

export const INCIDENT_SEVERITY_LABELS = {
     [INCIDENT_SEVERITY.LOW]: "Leve",
     [INCIDENT_SEVERITY.MEDIUM]: "Moderado",
     [INCIDENT_SEVERITY.HIGH]: "Grave",
     [INCIDENT_SEVERITY.CRITICAL]: "Muy Grave",
};

export const INCIDENT_STATUS = {
     ACTIVE: "A",
     INACTIVE: "I",
     RESOLVED: "R",
};

export const INCIDENT_STATUS_LABELS = {
     [INCIDENT_STATUS.ACTIVE]: "Pendiente",
     [INCIDENT_STATUS.INACTIVE]: "Inactivo",
     [INCIDENT_STATUS.RESOLVED]: "Resuelto",
};

export function createEmptyIncident() {
     return {
          id: null,
          studentId: "",
          date: "",
          description: "",
          severity: INCIDENT_SEVERITY.LOW,
          action: "",
          reportedBy: "",
          status: INCIDENT_STATUS.ACTIVE,
     };
}

export function formatIncidentForApi(incident) {
     return {
          studentId: incident.studentId,
          date: incident.date,
          description: incident.description,
          severity: incident.severity,
          action: incident.action,
          reportedBy: incident.reportedBy,
     };
}

export function parseIncidentFromApi(apiData) {
     return {
          id: apiData.id,
          studentId: apiData.studentId || "",
          date: apiData.date || "",
          description: apiData.description || "",
          severity: apiData.severity || INCIDENT_SEVERITY.LOW,
          action: apiData.action || "",
          reportedBy: apiData.reportedBy || "",
          status: apiData.status || INCIDENT_STATUS.ACTIVE,
          createdAt: apiData.createdAt || null,
     };
}
