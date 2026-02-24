export const EVALUATION_STATUS = {
     ACTIVE: "A",
     INACTIVE: "I",
     COMPLETED: "C",
};

export const EVALUATION_STATUS_LABELS = {
     [EVALUATION_STATUS.ACTIVE]: "Activa",
     [EVALUATION_STATUS.INACTIVE]: "Inactiva",
     [EVALUATION_STATUS.COMPLETED]: "Completada",
};

export const SESSION_STATUS = {
     SCHEDULED: "P",
     COMPLETED: "C",
     CANCELLED: "X",
};

export const SESSION_STATUS_LABELS = {
     [SESSION_STATUS.SCHEDULED]: "Programada",
     [SESSION_STATUS.COMPLETED]: "Completada",
     [SESSION_STATUS.CANCELLED]: "Cancelada",
};

export function createEmptyEvaluation() {
     return {
          id: null,
          studentId: "",
          evaluatorId: "",
          date: "",
          type: "",
          diagnosis: "",
          recommendations: "",
          status: EVALUATION_STATUS.ACTIVE,
     };
}

export function createEmptySession() {
     return {
          id: null,
          studentId: "",
          psychologistId: "",
          date: "",
          duration: "",
          notes: "",
          nextSession: "",
          status: SESSION_STATUS.SCHEDULED,
     };
}

export function parseEvaluationFromApi(apiData) {
     return {
          id: apiData.id,
          studentId: apiData.studentId || "",
          evaluatorId: apiData.evaluatorId || "",
          date: apiData.date || "",
          type: apiData.type || "",
          diagnosis: apiData.diagnosis || "",
          recommendations: apiData.recommendations || "",
          status: apiData.status || EVALUATION_STATUS.ACTIVE,
          createdAt: apiData.createdAt || null,
     };
}

export function parseSessionFromApi(apiData) {
     return {
          id: apiData.id,
          studentId: apiData.studentId || "",
          psychologistId: apiData.psychologistId || "",
          date: apiData.date || "",
          duration: apiData.duration || "",
          notes: apiData.notes || "",
          nextSession: apiData.nextSession || "",
          status: apiData.status || SESSION_STATUS.SCHEDULED,
          createdAt: apiData.createdAt || null,
     };
}
