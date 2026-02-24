export const ACADEMIC_STATUS = {
     ACTIVE: "A",
     INACTIVE: "I",
};

export const ACADEMIC_STATUS_LABELS = {
     [ACADEMIC_STATUS.ACTIVE]: "Activo",
     [ACADEMIC_STATUS.INACTIVE]: "Inactivo",
};

export function createEmptyCourse() {
     return {
          id: null,
          name: "",
          code: "",
          description: "",
          grade: "",
          hours: null,
          status: ACADEMIC_STATUS.ACTIVE,
     };
}

export function createEmptyCompetency() {
     return {
          id: null,
          name: "",
          description: "",
          courseId: "",
          status: ACADEMIC_STATUS.ACTIVE,
     };
}

export function parseCourseFromApi(apiData) {
     return {
          id: apiData.id,
          name: apiData.name || "",
          code: apiData.code || "",
          description: apiData.description || "",
          grade: apiData.grade || "",
          hours: apiData.hours || null,
          status: apiData.status || ACADEMIC_STATUS.ACTIVE,
     };
}

export function parseCompetencyFromApi(apiData) {
     return {
          id: apiData.id,
          name: apiData.name || "",
          description: apiData.description || "",
          courseId: apiData.courseId || "",
          status: apiData.status || ACADEMIC_STATUS.ACTIVE,
     };
}
