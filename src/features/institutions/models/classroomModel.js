export const CLASSROOM_STATUS = {
     ACTIVE: "A",
     INACTIVE: "I",
};

export const CLASSROOM_STATUS_LABELS = {
     [CLASSROOM_STATUS.ACTIVE]: "Activa",
     [CLASSROOM_STATUS.INACTIVE]: "Inactiva",
};

export const CLASSROOM_SHIFTS = [
     { value: "MAÑANA", label: "Mañana" },
     { value: "TARDE", label: "Tarde" },
];

export const CLASSROOM_AGES = [
     { value: "3", label: "3 años" },
     { value: "4", label: "4 años" },
     { value: "5", label: "5 años" },
];

export function createEmptyClassroom() {
     return {
          id: null,
          name: "",
          section: "",
          age: "",
          shift: "",
          capacity: "",
          status: CLASSROOM_STATUS.ACTIVE,
     };
}

export function formatClassroomForApi(classroom) {
     return {
          name: classroom.name,
          section: classroom.section,
          age: classroom.age,
          shift: classroom.shift,
          capacity: Number(classroom.capacity),
     };
}

export function parseClassroomFromApi(apiData) {
     return {
          id: apiData.id,
          name: apiData.name || "",
          section: apiData.section || "",
          age: apiData.age || "",
          shift: apiData.shift || "",
          capacity: apiData.capacity || "",
          status: apiData.status || CLASSROOM_STATUS.ACTIVE,
          createdAt: apiData.createdAt || null,
          updatedAt: apiData.updatedAt || null,
     };
}
