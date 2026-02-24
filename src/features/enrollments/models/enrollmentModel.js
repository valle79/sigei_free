export const ENROLLMENT_STATUS = {
     ACTIVE: "A",
     INACTIVE: "I",
     WITHDRAWN: "R",
     TRANSFERRED: "T",
};

export const ENROLLMENT_STATUS_LABELS = {
     [ENROLLMENT_STATUS.ACTIVE]: "Matriculado",
     [ENROLLMENT_STATUS.INACTIVE]: "Inactivo",
     [ENROLLMENT_STATUS.WITHDRAWN]: "Retirado",
     [ENROLLMENT_STATUS.TRANSFERRED]: "Trasladado",
};

export function createEmptyEnrollment() {
     return {
          id: null,
          studentId: "",
          institutionId: "",
          academicYear: new Date().getFullYear().toString(),
          grade: "",
          section: "",
          shift: "",
          enrollmentDate: "",
          status: ENROLLMENT_STATUS.ACTIVE,
     };
}

export function formatEnrollmentForApi(enrollment) {
     return {
          studentId: enrollment.studentId,
          institutionId: enrollment.institutionId,
          academicYear: enrollment.academicYear,
          grade: enrollment.grade,
          section: enrollment.section,
          shift: enrollment.shift,
          enrollmentDate: enrollment.enrollmentDate,
     };
}

export function parseEnrollmentFromApi(apiData) {
     return {
          id: apiData.id,
          studentId: apiData.studentId || "",
          institutionId: apiData.institutionId || "",
          academicYear: apiData.academicYear || "",
          grade: apiData.grade || "",
          section: apiData.section || "",
          shift: apiData.shift || "",
          enrollmentDate: apiData.enrollmentDate || "",
          status: apiData.status || ENROLLMENT_STATUS.ACTIVE,
          createdAt: apiData.createdAt || null,
          updatedAt: apiData.updatedAt || null,
     };
}
