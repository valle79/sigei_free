export const TEACHER_STATUS = {
     ACTIVE: "A",
     INACTIVE: "I",
};

export const TEACHER_STATUS_LABELS = {
     [TEACHER_STATUS.ACTIVE]: "Activo",
     [TEACHER_STATUS.INACTIVE]: "Inactivo",
};

export function createEmptyTeacher() {
     return {
          id: null,
          userId: "",
          firstName: "",
          lastName: "",
          specialty: "",
          institutionId: "",
          status: TEACHER_STATUS.ACTIVE,
     };
}

export function parseTeacherFromApi(apiData) {
     return {
          id: apiData.id,
          userId: apiData.userId || "",
          firstName: apiData.firstName || "",
          lastName: apiData.lastName || "",
          specialty: apiData.specialty || "",
          institutionId: apiData.institutionId || "",
          status: apiData.status || TEACHER_STATUS.ACTIVE,
          createdAt: apiData.createdAt || null,
     };
}
