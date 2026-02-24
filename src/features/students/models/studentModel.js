export const STUDENT_STATUS = {
     ACTIVE: "A",
     INACTIVE: "I",
};

export const STUDENT_STATUS_LABELS = {
     [STUDENT_STATUS.ACTIVE]: "Activo",
     [STUDENT_STATUS.INACTIVE]: "Inactivo",
};

export function createEmptyStudent() {
     return {
          id: null,
          firstName: "",
          lastName: "",
          dni: "",
          birthDate: "",
          gender: "",
          age: null,
          address: "",
          phone: "",
          email: "",
          guardianName: "",
          guardianPhone: "",
          institutionId: "",
          classroom: "",
          status: STUDENT_STATUS.ACTIVE,
     };
}

export function formatStudentForApi(student) {
     return {
          firstName: student.firstName,
          lastName: student.lastName,
          dni: student.dni,
          birthDate: student.birthDate,
          gender: student.gender,
          address: student.address,
          phone: student.phone,
          email: student.email,
          guardianName: student.guardianName,
          guardianPhone: student.guardianPhone,
          institutionId: student.institutionId,
          classroom: student.classroom,
     };
}

export function parseStudentFromApi(apiData) {
     return {
          id: apiData.id,
          firstName: apiData.firstName || "",
          lastName: apiData.lastName || "",
          dni: apiData.dni || "",
          birthDate: apiData.birthDate || "",
          gender: apiData.gender || "",
          age: apiData.age || null,
          address: apiData.address || "",
          phone: apiData.phone || "",
          email: apiData.email || "",
          guardianName: apiData.guardianName || "",
          guardianPhone: apiData.guardianPhone || "",
          institutionId: apiData.institutionId || "",
          classroom: apiData.classroom || "",
          status: apiData.status || STUDENT_STATUS.ACTIVE,
          createdAt: apiData.createdAt || null,
          updatedAt: apiData.updatedAt || null,
     };
}
