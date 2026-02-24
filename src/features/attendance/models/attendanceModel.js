export const ATTENDANCE_STATUS = {
     PRESENT: "P",
     ABSENT: "F",
     LATE: "T",
     JUSTIFIED: "J",
};

export const ATTENDANCE_STATUS_LABELS = {
     [ATTENDANCE_STATUS.PRESENT]: "Presente",
     [ATTENDANCE_STATUS.ABSENT]: "Falta",
     [ATTENDANCE_STATUS.LATE]: "Tardanza",
     [ATTENDANCE_STATUS.JUSTIFIED]: "Justificado",
};

export function createEmptyAttendance() {
     return {
          id: null,
          studentId: "",
          date: "",
          status: ATTENDANCE_STATUS.PRESENT,
          observations: "",
     };
}

export function formatAttendanceForApi(attendance) {
     return {
          studentId: attendance.studentId,
          date: attendance.date,
          status: attendance.status,
          observations: attendance.observations,
     };
}

export function parseAttendanceFromApi(apiData) {
     return {
          id: apiData.id,
          studentId: apiData.studentId || "",
          date: apiData.date || "",
          status: apiData.status || ATTENDANCE_STATUS.PRESENT,
          observations: apiData.observations || "",
          createdAt: apiData.createdAt || null,
     };
}
