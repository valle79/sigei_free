export const INSTITUTION_STATUS = {
     ACTIVE: "A",
     INACTIVE: "I",
};

export const INSTITUTION_STATUS_LABELS = {
     [INSTITUTION_STATUS.ACTIVE]: "Activa",
     [INSTITUTION_STATUS.INACTIVE]: "Inactiva",
};

export const INSTITUTION_LEVELS = [
     "INICIAL",
     "PRIMARIA",
     "SECUNDARIA",
];

export function createEmptyInstitution() {
     return {
          id: null,
          modularCode: "",
          name: "",
          level: "",
          address: {
               department: "",
               province: "",
               district: "",
               detail: "",
          },
          phone: "",
          email: "",
          director: "",
          status: INSTITUTION_STATUS.ACTIVE,
     };
}

export function formatInstitutionForApi(institution) {
     return {
          modularCode: institution.modularCode,
          name: institution.name,
          level: institution.level,
          address: institution.address,
          phone: institution.phone,
          email: institution.email,
          director: institution.director,
     };
}

export function parseInstitutionFromApi(apiData) {
     return {
          id: apiData.id,
          modularCode: apiData.modularCode || "",
          name: apiData.name || "",
          level: apiData.level || "",
          address: apiData.address || { department: "", province: "", district: "", detail: "" },
          phone: apiData.phone || "",
          email: apiData.email || "",
          director: apiData.director || "",
          status: apiData.status || INSTITUTION_STATUS.ACTIVE,
          createdAt: apiData.createdAt || null,
          updatedAt: apiData.updatedAt || null,
     };
}
