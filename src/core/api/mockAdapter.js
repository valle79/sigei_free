const BASE = "";

// ─── Mock Data Collections ───────────────────────────────────────────

const now = new Date().toISOString();

const INSTITUTION = {
  id: 1, codeInstitution: "VG-001", modularCode: "1234567",
  name: "I.E.I. Valle Grande", institutionType: "PRIVADA", institutionLevel: "Inicial",
  gender: "MIXTO", slogan: "Educando con amor y excelencia",
  colorInstitution: "#2563eb", logoUrl: null, ugel: "UGEL 05", dre: "DRE Lima",
  address: { department: "Lima", province: "Lima", district: "San Juan de Lurigancho", urbanization: "Las Flores", reference: "Frente al parque principal" },
  contactMethods: [{ type: "PHONE", value: "01-555-1234" }, { type: "EMAIL", value: "contacto@vallegrande.edu.pe" }],
  schedules: [{ shift: "MAÑANA", startTime: "08:00", endTime: "13:00" }],
  gradingType: "LITERAL", classroomType: "POR_EDAD",
  directorId: "2", status: "ACTIVE",
  createdAt: "2024-01-01T00:00:00.000Z", updatedAt: now,
};

const CLASSROOMS = [
  { id: 1, classroomName: "3 Años A", classroomAge: "3 años", name: "3 Años A", age: "3 años", capacity: 20, color: "#EF4444", status: "ACTIVE", institutionId: 1, createdAt: now, updatedAt: now },
  { id: 2, classroomName: "4 Años A", classroomAge: "4 años", name: "4 Años A", age: "4 años", capacity: 22, color: "#F59E0B", status: "ACTIVE", institutionId: 1, createdAt: now, updatedAt: now },
  { id: 3, classroomName: "5 Años A", classroomAge: "5 años", name: "5 Años A", age: "5 años", capacity: 24, color: "#10B981", status: "ACTIVE", institutionId: 1, createdAt: now, updatedAt: now },
];

const USERS_POOL = [
  { id: 1, username: "admin", firstName: "Admin", lastName: "SIGEI", email: "admin@sigei.edu.pe", role: "ADMINISTRADOR", documentType: "DNI", documentNumber: "00000001", phone: "999888001", institutionId: 1, status: "A", photoUrl: null, createdAt: now, updatedAt: now },
  { id: 2, username: "director", firstName: "María", lastName: "García López", email: "director@vallegrande.edu.pe", role: "DIRECTOR", documentType: "DNI", documentNumber: "00000002", phone: "999888002", institutionId: 1, status: "A", photoUrl: null, createdAt: now, updatedAt: now },
  { id: 3, username: "secretaria", firstName: "Carmen", lastName: "Rodríguez Torres", email: "secretaria@vallegrande.edu.pe", role: "SECRETARIA", documentType: "DNI", documentNumber: "00000003", phone: "999888003", institutionId: 1, status: "A", photoUrl: null, createdAt: now, updatedAt: now },
  { id: 4, username: "docente1", firstName: "Rosa", lastName: "Martínez Torres", email: "rosa.martinez@vallegrande.edu.pe", role: "DOCENTE", documentType: "DNI", documentNumber: "00000004", phone: "999888004", institutionId: 1, status: "A", photoUrl: null, createdAt: now, updatedAt: now },
  { id: 5, username: "docente2", firstName: "Pedro", lastName: "Ramírez Sánchez", email: "pedro.ramirez@vallegrande.edu.pe", role: "DOCENTE", documentType: "DNI", documentNumber: "00000005", phone: "999888005", institutionId: 1, status: "A", photoUrl: null, createdAt: now, updatedAt: now },
  { id: 6, username: "docente3", firstName: "Ana", lastName: "Sánchez Vega", email: "ana.sanchez@vallegrande.edu.pe", role: "DOCENTE", documentType: "DNI", documentNumber: "00000006", phone: "999888006", institutionId: 1, status: "A", photoUrl: null, createdAt: now, updatedAt: now },
  { id: 7, username: "auxiliar", firstName: "Carlos", lastName: "Mendoza Ríos", email: "carlos.mendoza@vallegrande.edu.pe", role: "AUXILIAR", documentType: "DNI", documentNumber: "00000007", phone: "999888007", institutionId: 1, status: "A", photoUrl: null, createdAt: now, updatedAt: now },
  { id: 8, username: "psicologo", firstName: "Lucía", lastName: "Fernández Díaz", email: "lucia.fernandez@vallegrande.edu.pe", role: "PSICOLOGO", documentType: "DNI", documentNumber: "00000008", phone: "999888008", institutionId: 1, status: "A", photoUrl: null, createdAt: now, updatedAt: now },
];

const STUDENTS = [
  { id: 1, cui: "CUI001", firstName: "Liam", lastName: "García", motherLastName: "Martínez", dateOfBirth: "2023-03-15", gender: "M", documentType: "DNI", documentNumber: "10000001", address: "Jr. Las Flores 123", photoUrl: null, institutionId: 1, classroomId: 1, bloodType: "O+", allergies: "Ninguna", medications: "Ninguno", conditions: "Ninguna", emergencyNotes: "", status: "ACTIVE", createdAt: now, updatedAt: now },
  { id: 2, cui: "CUI002", firstName: "Sofía", lastName: "López", motherLastName: "Torres", dateOfBirth: "2023-05-20", gender: "F", documentType: "DNI", documentNumber: "10000002", address: "Jr. Las Flores 124", photoUrl: null, institutionId: 1, classroomId: 1, bloodType: "A+", allergies: "Polen", medications: "Ninguno", conditions: "", emergencyNotes: "", status: "ACTIVE", createdAt: now, updatedAt: now },
  { id: 3, cui: "CUI003", firstName: "Mateo", lastName: "Ramírez", motherLastName: "Sánchez", dateOfBirth: "2022-02-10", gender: "M", documentType: "DNI", documentNumber: "10000003", address: "Jr. Las Flores 125", photoUrl: null, institutionId: 1, classroomId: 2, bloodType: "B+", allergies: "Lactosa", medications: "Ninguno", conditions: "", emergencyNotes: "", status: "ACTIVE", createdAt: now, updatedAt: now },
  { id: 4, cui: "CUI004", firstName: "Valentina", lastName: "Martínez", motherLastName: "Rojas", dateOfBirth: "2022-04-18", gender: "F", documentType: "DNI", documentNumber: "10000004", address: "Jr. Las Flores 126", photoUrl: null, institutionId: 1, classroomId: 2, bloodType: "AB+", allergies: "Ninguna", medications: "Ninguno", conditions: "", emergencyNotes: "", status: "ACTIVE", createdAt: now, updatedAt: now },
  { id: 5, cui: "CUI005", firstName: "Benjamín", lastName: "Torres", motherLastName: "Díaz", dateOfBirth: "2021-01-05", gender: "M", documentType: "DNI", documentNumber: "10000005", address: "Jr. Las Flores 127", photoUrl: null, institutionId: 1, classroomId: 3, bloodType: "O-", allergies: "Ninguna", medications: "Ninguno", conditions: "", emergencyNotes: "", status: "ACTIVE", createdAt: now, updatedAt: now },
  { id: 6, cui: "CUI006", firstName: "Isabella", lastName: "Castro", motherLastName: "López", dateOfBirth: "2021-06-12", gender: "F", documentType: "DNI", documentNumber: "10000006", address: "Jr. Las Flores 128", photoUrl: null, institutionId: 1, classroomId: 3, bloodType: "A-", allergies: "Mariscos", medications: "Ninguno", conditions: "", emergencyNotes: "", status: "ACTIVE", createdAt: now, updatedAt: now },
  { id: 7, cui: "CUI007", firstName: "Santiago", lastName: "Rojas", motherLastName: "Paredes", dateOfBirth: "2023-07-22", gender: "M", documentType: "DNI", documentNumber: "10000007", address: "Jr. Las Flores 129", photoUrl: null, institutionId: 1, classroomId: 1, bloodType: "O+", allergies: "", medications: "", conditions: "", emergencyNotes: "", status: "ACTIVE", createdAt: now, updatedAt: now },
  { id: 8, cui: "CUI008", firstName: "Camila", lastName: "Díaz", motherLastName: "Huamán", dateOfBirth: "2022-09-14", gender: "F", documentType: "DNI", documentNumber: "10000008", address: "Jr. Las Flores 130", photoUrl: null, institutionId: 1, classroomId: 2, bloodType: "A+", allergies: "", medications: "", conditions: "", emergencyNotes: "", status: "ACTIVE", createdAt: now, updatedAt: now },
  { id: 9, cui: "CUI009", firstName: "Gabriel", lastName: "Quispe", motherLastName: "Cóndor", dateOfBirth: "2021-11-03", gender: "M", documentType: "DNI", documentNumber: "10000009", address: "Jr. Las Flores 131", photoUrl: null, institutionId: 1, classroomId: 3, bloodType: "B+", allergies: "", medications: "", conditions: "", emergencyNotes: "", status: "ACTIVE", createdAt: now, updatedAt: now },
];

const GUARDIANS = [
  { id: 1, studentId: 1, firstName: "José", lastName: "García", motherLastName: "García", relationship: "PADRE", documentType: "DNI", documentNumber: "20000001", phone: "999111001", email: "jose.garcia@email.com", isEmergencyContact: true, emergencyPhone: "999111001", whatsapp: "999111001", status: "A", photoUrl: null, createdAt: now, updatedAt: now },
  { id: 2, studentId: 1, firstName: "María", lastName: "Martínez", motherLastName: "Martínez", relationship: "MADRE", documentType: "DNI", documentNumber: "20000002", phone: "999111002", email: "maria.martinez@email.com", isEmergencyContact: true, emergencyPhone: "999111002", whatsapp: "999111002", status: "A", photoUrl: null, createdAt: now, updatedAt: now },
  { id: 3, studentId: 3, firstName: "Carlos", lastName: "Ramírez", motherLastName: "Ramírez", relationship: "PADRE", documentType: "DNI", documentNumber: "20000003", phone: "999111003", email: "carlos.ramirez@email.com", isEmergencyContact: true, emergencyPhone: "999111003", whatsapp: "999111003", status: "A", photoUrl: null, createdAt: now, updatedAt: now },
  { id: 4, studentId: 5, firstName: "Ana", lastName: "Torres", motherLastName: "Torres", relationship: "MADRE", documentType: "DNI", documentNumber: "20000004", phone: "999111004", email: "ana.torres@email.com", isEmergencyContact: true, emergencyPhone: "999111004", whatsapp: "999111004", status: "A", photoUrl: null, createdAt: now, updatedAt: now },
  { id: 5, studentId: 5, firstName: "Luis", lastName: "Torres", motherLastName: "Torres", relationship: "PADRE", documentType: "DNI", documentNumber: "20000005", phone: "999111005", email: "luis.torres@email.com", isEmergencyContact: false, emergencyPhone: "999111005", whatsapp: "999111005", status: "A", photoUrl: null, createdAt: now, updatedAt: now },
];

const TEACHER_ASSIGNMENTS = [
  { id: 1, teacherUserId: 4, institutionId: 1, classroomId: 1, academicYear: 2026, type: "TITULAR", assignmentType: "REGULAR", status: "ACTIVE", startDate: "2026-03-01", endDate: "2026-12-20", notes: "", createdAt: now },
  { id: 2, teacherUserId: 5, institutionId: 1, classroomId: 2, academicYear: 2026, type: "TITULAR", assignmentType: "REGULAR", status: "ACTIVE", startDate: "2026-03-01", endDate: "2026-12-20", notes: "", createdAt: now },
  { id: 3, teacherUserId: 6, institutionId: 1, classroomId: 3, academicYear: 2026, type: "TITULAR", assignmentType: "REGULAR", status: "ACTIVE", startDate: "2026-03-01", endDate: "2026-12-20", notes: "", createdAt: now },
];

const SCHEDULES = [
  { id: 1, assignmentId: 1, dayOfWeek: "MONDAY", startTime: "08:00", endTime: "09:30", sessionType: "REGULAR", createdAt: now },
  { id: 2, assignmentId: 1, dayOfWeek: "WEDNESDAY", startTime: "08:00", endTime: "09:30", sessionType: "REGULAR", createdAt: now },
  { id: 3, assignmentId: 1, dayOfWeek: "FRIDAY", startTime: "08:00", endTime: "09:30", sessionType: "REGULAR", createdAt: now },
  { id: 4, assignmentId: 2, dayOfWeek: "TUESDAY", startTime: "08:00", endTime: "09:30", sessionType: "REGULAR", createdAt: now },
  { id: 5, assignmentId: 2, dayOfWeek: "THURSDAY", startTime: "08:00", endTime: "09:30", sessionType: "REGULAR", createdAt: now },
  { id: 6, assignmentId: 3, dayOfWeek: "MONDAY", startTime: "10:00", endTime: "11:30", sessionType: "REGULAR", createdAt: now },
  { id: 7, assignmentId: 3, dayOfWeek: "WEDNESDAY", startTime: "10:00", endTime: "11:30", sessionType: "REGULAR", createdAt: now },
];

const COURSES = [
  { id: 1, name: "Matemáticas", code: "MAT-3", ageLevel: "3 años", status: "ACTIVE", institutionId: 1, order: 1, createdAt: now, updatedAt: now },
  { id: 2, name: "Comunicación", code: "COM-3", ageLevel: "3 años", status: "ACTIVE", institutionId: 1, order: 2, createdAt: now, updatedAt: now },
  { id: 3, name: "Ciencia y Ambiente", code: "CYA-3", ageLevel: "3 años", status: "ACTIVE", institutionId: 1, order: 3, createdAt: now, updatedAt: now },
  { id: 4, name: "Matemáticas", code: "MAT-4", ageLevel: "4 años", status: "ACTIVE", institutionId: 1, order: 1, createdAt: now, updatedAt: now },
  { id: 5, name: "Comunicación", code: "COM-4", ageLevel: "4 años", status: "ACTIVE", institutionId: 1, order: 2, createdAt: now, updatedAt: now },
  { id: 6, name: "Ciencia y Ambiente", code: "CYA-4", ageLevel: "4 años", status: "ACTIVE", institutionId: 1, order: 3, createdAt: now, updatedAt: now },
  { id: 7, name: "Personal Social", code: "PS-4", ageLevel: "4 años", status: "ACTIVE", institutionId: 1, order: 4, createdAt: now, updatedAt: now },
  { id: 8, name: "Matemáticas", code: "MAT-5", ageLevel: "5 años", status: "ACTIVE", institutionId: 1, order: 1, createdAt: now, updatedAt: now },
  { id: 9, name: "Comunicación", code: "COM-5", ageLevel: "5 años", status: "ACTIVE", institutionId: 1, order: 2, createdAt: now, updatedAt: now },
  { id: 10, name: "Ciencia y Ambiente", code: "CYA-5", ageLevel: "5 años", status: "ACTIVE", institutionId: 1, order: 3, createdAt: now, updatedAt: now },
  { id: 11, name: "Personal Social", code: "PS-5", ageLevel: "5 años", status: "ACTIVE", institutionId: 1, order: 4, createdAt: now, updatedAt: now },
  { id: 12, name: "Psicomotricidad", code: "PSM-5", ageLevel: "5 años", status: "ACTIVE", institutionId: 1, order: 5, createdAt: now, updatedAt: now },
];

const COMPETENCIES = [
  { id: 1, courseId: 1, institutionId: 1, code: "MAT-3-C1", name: "Resuelve problemas de cantidad", description: "Resuelve problemas relacionados con cantidades", orderIndex: 1, status: "ACTIVE", createdAt: now, updatedAt: now },
  { id: 2, courseId: 1, institutionId: 1, code: "MAT-3-C2", name: "Resuelve problemas de forma, movimiento y localización", description: "Resuelve problemas relacionados con formas geométricas", orderIndex: 2, status: "ACTIVE", createdAt: now, updatedAt: now },
  { id: 3, courseId: 2, institutionId: 1, code: "COM-3-C1", name: "Se comunica oralmente", description: "Se expresa oralmente con claridad", orderIndex: 1, status: "ACTIVE", createdAt: now, updatedAt: now },
  { id: 4, courseId: 2, institutionId: 1, code: "COM-3-C2", name: "Lee diversos tipos de textos", description: "Comprende textos de diversos tipos", orderIndex: 2, status: "ACTIVE", createdAt: now, updatedAt: now },
];

const CAPACITIES = [
  { id: 1, competencyId: 1, institutionId: 1, code: "MAT-3-C1-CAP1", name: "Cuenta objetos", description: "Cuenta objetos hasta 10", orderIndex: 1, status: "ACTIVE", createdAt: now, updatedAt: now },
  { id: 2, competencyId: 1, institutionId: 1, code: "MAT-3-C1-CAP2", name: "Agrupa objetos", description: "Agrupa objetos por características", orderIndex: 2, status: "ACTIVE", createdAt: now, updatedAt: now },
  { id: 3, competencyId: 3, institutionId: 1, code: "COM-3-C1-CAP1", name: "Expresa sus ideas", description: "Expresa sus ideas con claridad", orderIndex: 1, status: "ACTIVE", createdAt: now, updatedAt: now },
];

const PERFORMANCES = [
  { id: 1, capacityId: 1, institutionId: 1, code: "MAT-3-C1-CAP1-D1", description: "Cuenta objetos del entorno hasta 5", ageLevel: "3 años", orderIndex: 1, status: "ACTIVE", createdAt: now, updatedAt: now },
  { id: 2, capacityId: 1, institutionId: 1, code: "MAT-3-C1-CAP1-D2", description: "Cuenta objetos del entorno hasta 10", ageLevel: "3 años", orderIndex: 2, status: "ACTIVE", createdAt: now, updatedAt: now },
];

const ACADEMIC_PERIODS = [
  { id: 1, institutionId: 1, academicYear: "2026", periodName: "2026 - I Bimestre", startDate: "2026-03-01", endDate: "2026-05-15", enrollmentPeriodStart: "2026-02-15", enrollmentPeriodEnd: "2026-04-30", allowLateEnrollment: true, lateEnrollmentEndDate: "2026-05-30", status: "ACTIVE", createdAt: now, updatedAt: now, deleted: false },
  { id: 2, institutionId: 1, academicYear: "2026", periodName: "2026 - II Bimestre", startDate: "2026-05-16", endDate: "2026-08-01", enrollmentPeriodStart: "2026-05-01", enrollmentPeriodEnd: "2026-06-30", allowLateEnrollment: false, lateEnrollmentEndDate: null, status: "PENDING", createdAt: now, updatedAt: now, deleted: false },
];

const ENROLLMENTS = [
  { id: 1, studentId: 1, institutionId: 1, classroomId: 1, academicYear: "2026", academicPeriodId: 1, enrollmentDate: "2026-03-01T00:00:00.000Z", enrollmentStatus: "ACTIVE", enrollmentType: "NUEVA", previousInstitution: null, observations: "", ageGroup: "3 años", shift: "MAÑANA", section: "A", modality: "PRESENCIAL", educationalLevel: "INITIAL", studentAge: 3, enrollmentCode: "MAT-2026-001", birthCertificate: true, studentDni: true, guardianDni: true, vaccinationCard: true, disabilityCertificate: false, utilityBill: true, psychologicalReport: false, studentPhoto: true, healthRecord: true, signedEnrollmentForm: true, dniVerification: true, birthCertificateUrl: null, studentDniUrl: null, guardianDniUrl: null, vaccinationCardUrl: null, disabilityCertificateUrl: null, utilityBillUrl: null, psychologicalReportUrl: null, studentPhotoUrl: null, healthRecordUrl: null, signedEnrollmentFormUrl: null, dniVerificationUrl: null, studentFullName: "Liam García Martínez", studentDocumentNumber: "10000001", institutionName: "I.E.I. Valle Grande", institutionCode: "VG-001", classroomName: "3 Años A", classroomGrade: "3 años", createdAt: now, updatedAt: now, deleted: false },
  { id: 2, studentId: 2, institutionId: 1, classroomId: 1, academicYear: "2026", academicPeriodId: 1, enrollmentDate: "2026-03-01T00:00:00.000Z", enrollmentStatus: "ACTIVE", enrollmentType: "NUEVA", previousInstitution: null, observations: "", ageGroup: "3 años", shift: "MAÑANA", section: "A", modality: "PRESENCIAL", educationalLevel: "INITIAL", studentAge: 3, enrollmentCode: "MAT-2026-002", birthCertificate: true, studentDni: true, guardianDni: true, vaccinationCard: true, disabilityCertificate: false, utilityBill: true, psychologicalReport: false, studentPhoto: true, healthRecord: true, signedEnrollmentForm: true, dniVerification: true, studentFullName: "Sofía López Torres", studentDocumentNumber: "10000002", institutionName: "I.E.I. Valle Grande", institutionCode: "VG-001", classroomName: "3 Años A", classroomGrade: "3 años", createdAt: now, updatedAt: now, deleted: false },
  { id: 3, studentId: 3, institutionId: 1, classroomId: 2, academicYear: "2026", academicPeriodId: 1, enrollmentDate: "2026-03-01T00:00:00.000Z", enrollmentStatus: "ACTIVE", enrollmentType: "NUEVA", previousInstitution: null, observations: "", ageGroup: "4 años", shift: "MAÑANA", section: "A", modality: "PRESENCIAL", educationalLevel: "INITIAL", studentAge: 4, enrollmentCode: "MAT-2026-003", birthCertificate: true, studentDni: true, guardianDni: true, vaccinationCard: true, disabilityCertificate: false, utilityBill: true, psychologicalReport: false, studentPhoto: true, healthRecord: true, signedEnrollmentForm: true, dniVerification: true, studentFullName: "Mateo Ramírez Sánchez", studentDocumentNumber: "10000003", institutionName: "I.E.I. Valle Grande", institutionCode: "VG-001", classroomName: "4 Años A", classroomGrade: "4 años", createdAt: now, updatedAt: now, deleted: false },
  { id: 4, studentId: 4, institutionId: 1, classroomId: 2, academicYear: "2026", academicPeriodId: 1, enrollmentDate: "2026-03-01T00:00:00.000Z", enrollmentStatus: "ACTIVE", enrollmentType: "REINSCRIPCION", previousInstitution: null, observations: "", ageGroup: "4 años", shift: "MAÑANA", section: "A", modality: "PRESENCIAL", educationalLevel: "INITIAL", studentAge: 4, enrollmentCode: "MAT-2026-004", studentFullName: "Valentina Martínez Rojas", studentDocumentNumber: "10000004", institutionName: "I.E.I. Valle Grande", institutionCode: "VG-001", classroomName: "4 Años A", classroomGrade: "4 años", createdAt: now, updatedAt: now, deleted: false },
  { id: 5, studentId: 5, institutionId: 1, classroomId: 3, academicYear: "2026", academicPeriodId: 1, enrollmentDate: "2026-03-01T00:00:00.000Z", enrollmentStatus: "ACTIVE", enrollmentType: "NUEVA", previousInstitution: null, observations: "", ageGroup: "5 años", shift: "MAÑANA", section: "A", modality: "PRESENCIAL", educationalLevel: "INITIAL", studentAge: 5, enrollmentCode: "MAT-2026-005", studentFullName: "Benjamín Torres Díaz", studentDocumentNumber: "10000005", institutionName: "I.E.I. Valle Grande", institutionCode: "VG-001", classroomName: "5 Años A", classroomGrade: "5 años", createdAt: now, updatedAt: now, deleted: false },
  { id: 6, studentId: 6, institutionId: 1, classroomId: 3, academicYear: "2026", academicPeriodId: 1, enrollmentDate: "2026-03-01T00:00:00.000Z", enrollmentStatus: "ACTIVE", enrollmentType: "REINSCRIPCION", previousInstitution: null, observations: "", ageGroup: "5 años", shift: "MAÑANA", section: "A", modality: "PRESENCIAL", educationalLevel: "INITIAL", studentAge: 5, enrollmentCode: "MAT-2026-006", studentFullName: "Isabella Castro López", studentDocumentNumber: "10000006", institutionName: "I.E.I. Valle Grande", institutionCode: "VG-001", classroomName: "5 Años A", classroomGrade: "5 años", createdAt: now, updatedAt: now, deleted: false },
];

const ATTENDANCE = [
  { id: 1, studentId: 1, classroomId: 1, institutionId: 1, attendanceDate: "2026-04-01", academicYear: 2026, status: "PRESENT", arrivalTime: "08:15", departureTime: "13:00", isJustified: false, justificationReason: null, justificationDocumentUrl: null, pickedUpByName: null, pickedUpByRelationship: null, pickedUpByDni: null, pickupTime: null, pickupNotes: null, registeredBy: "4", createdAt: now, updatedAt: now },
  { id: 2, studentId: 2, classroomId: 1, institutionId: 1, attendanceDate: "2026-04-01", academicYear: 2026, status: "ABSENT", arrivalTime: null, departureTime: null, isJustified: true, justificationReason: "Falta por enfermedad", justificationDocumentUrl: null, pickedUpByName: null, pickedUpByRelationship: null, pickedUpByDni: null, pickupTime: null, pickupNotes: null, registeredBy: "4", createdAt: now, updatedAt: now },
  { id: 3, studentId: 1, classroomId: 1, institutionId: 1, attendanceDate: "2026-04-02", academicYear: 2026, status: "PRESENT", arrivalTime: "08:00", departureTime: "13:00", isJustified: false, registeredBy: "4", createdAt: now, updatedAt: now },
  { id: 4, studentId: 2, classroomId: 1, institutionId: 1, attendanceDate: "2026-04-02", academicYear: 2026, status: "LATE", arrivalTime: "09:30", departureTime: "13:00", isJustified: false, registeredBy: "4", createdAt: now, updatedAt: now },
  { id: 5, studentId: 3, classroomId: 2, institutionId: 1, attendanceDate: "2026-04-01", academicYear: 2026, status: "PRESENT", arrivalTime: "08:10", departureTime: "13:00", registeredBy: "5", createdAt: now, updatedAt: now },
  { id: 6, studentId: 4, classroomId: 2, institutionId: 1, attendanceDate: "2026-04-01", academicYear: 2026, status: "PRESENT", arrivalTime: "08:05", departureTime: "13:00", registeredBy: "5", createdAt: now, updatedAt: now },
  { id: 7, studentId: 3, classroomId: 2, institutionId: 1, attendanceDate: "2026-04-02", academicYear: 2026, status: "ABSENT", arrivalTime: null, departureTime: null, isJustified: false, registeredBy: "5", createdAt: now, updatedAt: now },
  { id: 8, studentId: 4, classroomId: 2, institutionId: 1, attendanceDate: "2026-04-02", academicYear: 2026, status: "PRESENT", arrivalTime: "08:00", departureTime: "13:00", registeredBy: "5", createdAt: now, updatedAt: now },
  { id: 9, studentId: 5, classroomId: 3, institutionId: 1, attendanceDate: "2026-04-01", academicYear: 2026, status: "PRESENT", arrivalTime: "08:00", departureTime: "13:00", registeredBy: "6", createdAt: now, updatedAt: now },
  { id: 10, studentId: 6, classroomId: 3, institutionId: 1, attendanceDate: "2026-04-01", academicYear: 2026, status: "PRESENT", arrivalTime: "08:20", departureTime: "13:00", registeredBy: "6", createdAt: now, updatedAt: now },
  { id: 11, studentId: 5, classroomId: 3, institutionId: 1, attendanceDate: "2026-04-02", academicYear: 2026, status: "PRESENT", arrivalTime: "08:00", departureTime: "13:00", registeredBy: "6", createdAt: now, updatedAt: now },
  { id: 12, studentId: 6, classroomId: 3, institutionId: 1, attendanceDate: "2026-04-02", academicYear: 2026, status: "JUSTIFIED", arrivalTime: null, departureTime: null, isJustified: true, justificationReason: "Control médico", registeredBy: "6", createdAt: now, updatedAt: now },
];

const INCIDENTS = [
  { id: 1, studentId: 3, classroomId: 2, institutionId: 1, incidentDate: "2026-03-20", incidentTime: "10:30", academicYear: 2026, incidentType: "DISRUPTION", severityLevel: "LOW", description: "Interrumpió la clase durante la actividad de lectura", location: "Aula 4 Años A", witnesses: "Rosa Martínez", otherStudentsInvolved: [], immediateAction: "Se le llamó la atención y se calmó", parentsNotified: true, notificationDate: "2026-03-20T15:00:00.000Z", followUpRequired: false, status: "RESOLVED", reportedBy: "5", reportedAt: "2026-03-20T10:45:00.000Z", resolvedBy: "5", resolvedAt: "2026-03-20T11:00:00.000Z" },
  { id: 2, studentId: 1, classroomId: 1, institutionId: 1, incidentDate: "2026-04-05", incidentTime: "11:15", academicYear: 2026, incidentType: "PHYSICAL", severityLevel: "MEDIUM", description: "Empujó a un compañero durante el recreo causando una caída", location: "Patio de recreo", witnesses: "Carlos Mendoza", otherStudentsInvolved: [2], immediateAction: "Se separó a los niños y se conversó con ambos", parentsNotified: true, notificationDate: "2026-04-05T14:00:00.000Z", followUpRequired: true, status: "IN_PROGRESS", reportedBy: "7", reportedAt: "2026-04-05T11:30:00.000Z", resolvedBy: null, resolvedAt: null },
  { id: 3, studentId: 6, classroomId: 3, institutionId: 1, incidentDate: "2026-04-10", incidentTime: "09:45", academicYear: 2026, incidentType: "VERBAL", severityLevel: "MEDIUM", description: "Utilizó palabras inapropiadas con un compañero", location: "Aula 5 Años A", witnesses: "Ana Sánchez", otherStudentsInvolved: [], immediateAction: "Se conversó con la estudiante sobre el lenguaje adecuado", parentsNotified: true, notificationDate: "2026-04-10T13:00:00.000Z", followUpRequired: true, status: "OPEN", reportedBy: "6", reportedAt: "2026-04-10T10:00:00.000Z" },
];

const PSYCH_EVALUATIONS = [
  { id: 1, studentId: 3, classroomId: 2, institutionId: 1, evaluationDate: "2026-03-10", academicYear: 2026, evaluationType: "INICIAL", evaluationReason: "Derivación de la docente por conducta disruptiva", emotionalDevelopment: "Presenta dificultades para regular sus emociones. Reacciona con frustración ante los límites.", socialDevelopment: "Interactúa de forma limitada con sus pares. Prefiere el juego solitario.", cognitiveDevelopment: "Dentro de lo esperado para su edad. Buen nivel de atención en actividades de su interés.", motorDevelopment: "Desarrollo motor grueso y fino adecuado para su edad.", observations: "Se recomienda continuar con seguimiento psicopedagógico", recommendations: "Establecer rutinas claras, reforzar conductas positivas, trabajar en la identificación de emociones", requiresFollowUp: true, followUpFrequency: "SEMANAL", sessionNumber: 1, evaluatedBy: "8", evaluatorName: "Lucía Fernández", status: "ACTIVE", createdAt: now, updatedAt: now },
  { id: 2, studentId: 1, classroomId: 1, institutionId: 1, evaluationDate: "2026-03-25", academicYear: 2026, evaluationType: "SEGUIMIENTO", evaluationReason: "Seguimiento del caso",
    emotionalDevelopment: "Ha mostrado mejoría en el control de impulsos", socialDevelopment: "Comienza a compartir con sus compañeros", cognitiveDevelopment: "Destaca en actividades lógicas", motorDevelopment: "Sin observaciones", observations: "Continuar con el apoyo", recommendations: "Reforzar pautas en casa", requiresFollowUp: false, followUpFrequency: "MENSUAL", sessionNumber: 2, evaluatedBy: "8", evaluatorName: "Lucía Fernández", status: "ACTIVE", createdAt: now, updatedAt: now },
];

const SPECIAL_NEEDS = [
  { id: 1, studentId: 3, classroomId: 2, institutionId: 1, academicYear: 2026, diagnosis: "TDAH - Trastorno por Déficit de Atención e Hiperactividad", diagnosisDate: "2026-02-15", diagnosedBy: "Dr. Carlos Mendoza - Neurólogo Pediátrico", supportType: "CONDUCTUAL", description: "Presenta dificultades para mantener la atención en actividades dirigidas, se levanta constantemente de su lugar", adaptationsRequired: ["Ubicación cercana al docente", "Instrucciones claras y segmentadas", "Tiempos de trabajo cortos con pausas activas"], supportMaterials: ["Fichas de trabajo adaptadas", "Timer visual", "Material sensorial"], specialistInvolved: "Lucía Fernández - Psicóloga", progressNotes: "Ha mejorado su capacidad de atención en sesiones de 10 minutos continuos", lastReviewDate: "2026-03-30", nextReviewDate: "2026-04-30", status: "ACTIVE", createdAt: now, updatedAt: now },
  { id: 2, studentId: 5, classroomId: 3, institutionId: 1, academicYear: 2026, diagnosis: "Retraso Simple del Lenguaje", diagnosisDate: "2026-01-20", diagnosedBy: "Lic. Rosa Guzmán - Terapeuta de Lenguaje", supportType: "LENGUAJE",
    description: "Presenta dificultades en la articulación de algunos fonemas y en la estructuración de frases complejas", adaptationsRequired: ["Terapia de lenguaje 2 veces por semana", "Apoyo visual en actividades"], supportMaterials: ["Tarjetas de vocabulario", "Juegos de articulación"], specialistInvolved: "Lucía Fernández - Psicóloga", progressNotes: "Ha mejorado la articulación de fonemas /r/ y /s/", lastReviewDate: "2026-04-01", nextReviewDate: "2026-05-01", status: "ACTIVE", createdAt: now, updatedAt: now },
];

const EVENTS = [
  { id: 1, institutionId: 1, title: "Día de la Madre", description: "Celebración por el día de la madre", startDate: "2026-05-10", endDate: "2026-05-10", eventType: "CULTURAL", isHoliday: false, isRecurring: true, isNational: false, affectsClasses: false, notificationChannels: ["WHATSAPP"], customMessage: "Los esperamos", targetRoles: null, isNotificationScheduled: false, sendImmediately: true, status: "ACTIVE", createdAt: now, updatedAt: now },
  { id: 2, institutionId: 1, title: "Feriado por Día del Trabajo", description: "Día no laborable", startDate: "2026-05-01", endDate: "2026-05-01", eventType: "CIVICO", isHoliday: true, isRecurring: true, isNational: true, affectsClasses: true, status: "ACTIVE", createdAt: now, updatedAt: now },
  { id: 3, institutionId: 1, title: "Clausura del Año Escolar", description: "Ceremonia de clausura y entrega de reportes", startDate: "2026-12-18", endDate: "2026-12-18", eventType: "INSTITUCIONAL", isHoliday: false, isRecurring: false, isNational: false, affectsClasses: true, status: "ACTIVE", createdAt: now, updatedAt: now },
  { id: 4, institutionId: 1, title: "Día del Niño", description: "Actividades recreativas por el día del niño", startDate: "2026-08-21", endDate: "2026-08-21", eventType: "CULTURAL", isHoliday: false, isRecurring: true, isNational: true, affectsClasses: false, status: "ACTIVE", createdAt: now, updatedAt: now },
];

const CALENDARS = [
  { id: 1, institutionId: 1, academicYear: 2026, academicYearName: "Año Escolar 2026", startDate: "2026-03-01", endDate: "2026-12-20", status: "ACTIVE", createdAt: now, updatedAt: now, events: EVENTS },
];

const DAILY_EVALUATIONS = [
  { id: 1, classroomId: 1, courseId: 1, competencyId: 1, evaluationDate: "2026-04-01", teacherId: 4, status: "FINALIZADO", details: [{ id: 1, studentId: 1, achievementLevel: "A", observation: "Resuelve correctamente" }, { id: 2, studentId: 2, achievementLevel: "B", observation: "Requiere apoyo" }, { id: 7, studentId: 7, achievementLevel: "A", observation: "Muy buen desempeño" }] },
  { id: 2, classroomId: 2, courseId: 4, competencyId: null, evaluationDate: "2026-04-01", teacherId: 5, status: "EN_PROCESO", details: [{ id: 3, studentId: 3, achievementLevel: "AD", observation: "Excelente" }, { id: 4, studentId: 4, achievementLevel: "A", observation: "Bien" }, { id: 8, studentId: 8, achievementLevel: "B", observation: "En proceso" }] },
  { id: 3, classroomId: 3, courseId: 8, competencyId: null, evaluationDate: "2026-04-01", teacherId: 6, status: "FINALIZADO", details: [{ id: 5, studentId: 5, achievementLevel: "AD", observation: "Destacado" }, { id: 6, studentId: 6, achievementLevel: "C", observation: "Requiere reforzamiento" }, { id: 9, studentId: 9, achievementLevel: "A", observation: "Buen nivel" }] },
];

// ─── Helpers ──────────────────────────────────────────────────────────

function byId(list, id) {
  return list.find(item => String(item.id) === String(id)) || null;
}

function listResponse(data) {
  return { success: true, data, total: data.length, message: "Mock data" };
}

function singleResponse(data) {
  return { success: true, data, message: "Mock data" };
}

function successMessage(msg) {
  return { success: true, data: null, message: msg };
}

function urlMatch(url, pattern) {
  const normalized = url?.split("?")[0]?.replace(BASE, "") || "";
  return pattern.test(normalized);
}

function extractId(url, pattern) {
  const normalized = url?.split("?")[0]?.replace(BASE, "") || "";
  const match = normalized.match(pattern);
  return match ? match[1] : null;
}

// ─── Handlers ─────────────────────────────────────────────────────────

export const handlers = [
  // ── AUTH ──
  { method: "post", test: (url) => urlMatch(url, /\/api\/auth\/login$/), handle: () => singleResponse({ access_token: "mock_access_token_" + Date.now(), refresh_token: "mock_refresh_token_" + Date.now(), profile: { userId: 1, institutionId: 1, username: "admin", firstName: "Admin", lastName: "SIGEI", email: "admin@sigei.edu.pe", role: "ADMINISTRADOR", documentNumber: "00000001" } }) },
  { method: "post", test: (url) => urlMatch(url, /\/api\/auth\/refresh$/), handle: () => singleResponse({ access_token: "mock_refreshed_token_" + Date.now(), refresh_token: "mock_refresh_token_" + Date.now() }) },
  { method: "post", test: (url) => urlMatch(url, /\/api\/auth\/logout$/), handle: () => singleResponse(null) },
  { method: "post", test: (url) => urlMatch(url, /\/api\/auth\/change-password$/), handle: () => successMessage("Contraseña cambiada correctamente") },

  // ── USERS / ME ──
  { method: "get", test: (url) => urlMatch(url, /\/api\/users\/me$/) && !url.includes("status"), handle: () => singleResponse(USERS_POOL[0]) },
  { method: "get", test: (url) => urlMatch(url, /\/api\/users\/exists\/(document|email|phone)\//), handle: () => singleResponse(false) },
  { method: "get", test: (url) => urlMatch(url, /\/api\/users\/role\/(\w+)\/status\/(\w+)$/), handle: (url) => { const role = extractId(url, /\/api\/users\/role\/(\w+)\/status\//); return listResponse(role ? USERS_POOL.filter(u => u.role === role.toUpperCase()) : USERS_POOL); } },
  { method: "get", test: (url) => urlMatch(url, /\/api\/users\/status\/\w+$/), handle: () => listResponse(USERS_POOL) },
  { method: "get", test: (url) => urlMatch(url, /\/api\/users\/institution\/\d+$/), handle: () => listResponse(USERS_POOL) },
  { method: "get", test: (url) => urlMatch(url, /\/api\/users\/\d+$/) && !url.includes("exists"), handle: (url) => { const id = extractId(url, /\/api\/users\/(\d+)$/); return singleResponse(byId(USERS_POOL, id) || USERS_POOL[0]); } },
  { method: "get", test: (url) => urlMatch(url, /\/api\/users\/?(\?.*)?$/) && !url.includes("me") && !url.includes("exists") && !url.includes("status") && !url.includes("role") && !url.includes("institution"), handle: () => listResponse(USERS_POOL) },
  { method: "post", test: (url) => urlMatch(url, /\/api\/users\/\d+\/photo$/), handle: (url, data) => { const id = extractId(url, /\/api\/users\/(\d+)\/photo/); return singleResponse({ ...byId(USERS_POOL, id), photoUrl: "mock-photo-url.jpg" }); } },
  { method: "post", test: (url) => urlMatch(url, /\/api\/users$/), handle: (url, data) => { try { const body = JSON.parse(data); return singleResponse({ id: USERS_POOL.length + 1, ...body }); } catch { return singleResponse({ id: USERS_POOL.length + 1 }); } } },
  { method: "put", test: (url) => urlMatch(url, /\/api\/users\/\d+$/), handle: (url, data) => { const id = extractId(url, /\/api\/users\/(\d+)$/); return singleResponse({ ...byId(USERS_POOL, id), ...(data ? JSON.parse(data) : {}) }); } },
  { method: "delete", test: (url) => urlMatch(url, /\/api\/users\/\d+$/), handle: () => successMessage("Usuario eliminado correctamente") },
  { method: "patch", test: (url) => urlMatch(url, /\/api\/users\/\d+\/restore$/), handle: () => successMessage("Usuario restaurado correctamente") },

  // ── INSTITUTIONS ──
  { method: "get", test: (url) => urlMatch(url, /\/api\/institutions\/\d+\/detail$/), handle: (url) => { const id = extractId(url, /\/api\/institutions\/(\d+)\/detail/); return singleResponse({ ...INSTITUTION, id: Number(id) }); } },
  { method: "get", test: (url) => urlMatch(url, /\/api\/institutions\/\d+$/), handle: (url) => { const id = extractId(url, /\/api\/institutions\/(\d+)$/); return singleResponse({ ...INSTITUTION, id: Number(id) }); } },
  { method: "get", test: (url) => urlMatch(url, /\/api\/institutions\/?(\?.*)?$/), handle: () => listResponse([INSTITUTION]) },
  { method: "post", test: (url) => urlMatch(url, /\/api\/institutions\/upload-logo$/), handle: () => successMessage("Logo subido correctamente") },
  { method: "post", test: (url) => urlMatch(url, /\/api\/institutions$/), handle: (url, data) => { try { return singleResponse({ id: 2, ...JSON.parse(data) }); } catch { return singleResponse({ id: 2 }); } } },
  { method: "put", test: (url) => urlMatch(url, /\/api\/institutions\/\d+$/), handle: (url, data) => { try { return singleResponse({ ...INSTITUTION, ...JSON.parse(data) }); } catch { return singleResponse(INSTITUTION); } } },
  { method: "delete", test: (url) => urlMatch(url, /\/api\/institutions\/\d+$/), handle: () => successMessage("Institución desactivada correctamente") },
  { method: "patch", test: (url) => urlMatch(url, /\/api\/institutions\/\d+\/restore$/), handle: () => successMessage("Institución restaurada correctamente") },

  // ── CLASSROOMS ──
  { method: "get", test: (url) => urlMatch(url, /\/api\/classrooms\/teacher\/\d+$/), handle: (url) => { const teacherId = extractId(url, /\/api\/classrooms\/teacher\/(\d+)$/); const asg = TEACHER_ASSIGNMENTS.find(a => String(a.teacherUserId) === teacherId); const classroom = asg ? byId(CLASSROOMS, asg.classroomId) : CLASSROOMS[0]; return listResponse(classroom ? [classroom] : CLASSROOMS); } },
  { method: "get", test: (url) => urlMatch(url, /\/api\/classrooms\/institution\/\d+$/), handle: () => listResponse(CLASSROOMS) },
  { method: "get", test: (url) => urlMatch(url, /\/api\/classrooms\/\d+$/) && !url.includes("teacher") && !url.includes("institution"), handle: (url) => { const id = extractId(url, /\/api\/classrooms\/(\d+)$/); return singleResponse(byId(CLASSROOMS, id) || CLASSROOMS[0]); } },
  { method: "get", test: (url) => urlMatch(url, /\/api\/classrooms\/?(\?.*)?$/), handle: () => listResponse(CLASSROOMS) },
  { method: "post", test: (url) => urlMatch(url, /\/api\/classrooms$/), handle: (url, data) => { try { const body = JSON.parse(data); return singleResponse({ id: CLASSROOMS.length + 1, ...body }); } catch { return singleResponse({ id: CLASSROOMS.length + 1 }); } } },
  { method: "put", test: (url) => urlMatch(url, /\/api\/classrooms\/\d+$/), handle: (url, data) => { const id = extractId(url, /\/api\/classrooms\/(\d+)$/); try { return singleResponse({ ...byId(CLASSROOMS, id), ...JSON.parse(data) }); } catch { return singleResponse(byId(CLASSROOMS, id) || CLASSROOMS[0]); } } },
  { method: "delete", test: (url) => urlMatch(url, /\/api\/classrooms\/\d+$/), handle: () => successMessage("Aula desactivada correctamente") },
  { method: "patch", test: (url) => urlMatch(url, /\/api\/classrooms\/\d+\/restore$/), handle: () => successMessage("Aula restaurada correctamente") },

  // ── TEACHER ASSIGNMENTS ──
  { method: "get", test: (url) => urlMatch(url, /\/api\/teacher-assignments\/teacher\/\d+$/), handle: (url) => { const teacherId = extractId(url, /\/api\/teacher-assignments\/teacher\/(\d+)$/); const list = TEACHER_ASSIGNMENTS.filter(a => String(a.teacherUserId) === teacherId); return listResponse(list.length ? list : TEACHER_ASSIGNMENTS); } },
  { method: "get", test: (url) => urlMatch(url, /\/api\/teacher-assignments\/institution\/\d+$/), handle: () => listResponse(TEACHER_ASSIGNMENTS) },
  { method: "get", test: (url) => urlMatch(url, /\/api\/teacher-assignments\/status\/\w+$/), handle: () => listResponse(TEACHER_ASSIGNMENTS) },
  { method: "get", test: (url) => urlMatch(url, /\/api\/teacher-assignments\/academic-year\/\d+$/), handle: () => listResponse(TEACHER_ASSIGNMENTS) },
  { method: "get", test: (url) => urlMatch(url, /\/api\/teacher-assignments\/type\/\w+$/), handle: () => listResponse(TEACHER_ASSIGNMENTS) },
  { method: "get", test: (url) => urlMatch(url, /\/api\/teacher-assignments\/\d+$/) && !url.includes("teacher") && !url.includes("institution"), handle: (url) => { const id = extractId(url, /\/api\/teacher-assignments\/(\d+)$/); return singleResponse(byId(TEACHER_ASSIGNMENTS, id) || TEACHER_ASSIGNMENTS[0]); } },
  { method: "get", test: (url) => urlMatch(url, /\/api\/teacher-assignments\/?(\?.*)?$/), handle: () => listResponse(TEACHER_ASSIGNMENTS) },
  { method: "post", test: (url) => urlMatch(url, /\/api\/teacher-assignments$/), handle: (url, data) => { try { return singleResponse({ id: TEACHER_ASSIGNMENTS.length + 1, ...JSON.parse(data) }); } catch { return singleResponse({ id: TEACHER_ASSIGNMENTS.length + 1 }); } } },
  { method: "put", test: (url) => urlMatch(url, /\/api\/teacher-assignments\/\d+$/), handle: (url, data) => { try { return singleResponse({ id: Number(extractId(url, /\/api\/teacher-assignments\/(\d+)$/)), ...JSON.parse(data) }); } catch { return singleResponse({ id: 1 }); } } },
  { method: "delete", test: (url) => urlMatch(url, /\/api\/teacher-assignments\/\d+$/), handle: () => successMessage("Asignación eliminada correctamente") },
  { method: "patch", test: (url) => urlMatch(url, /\/api\/teacher-assignments\/\d+\/restore$/), handle: () => successMessage("Asignación restaurada correctamente") },

  // ── ASSIGNMENTS MANAGEMENT (Schedules) ──
  { method: "get", test: (url) => urlMatch(url, /\/api\/assignments-management\/\d+\/schedules$/), handle: () => listResponse(SCHEDULES) },
  { method: "post", test: (url) => urlMatch(url, /\/api\/assignments-management\/\d+\/schedules$/), handle: (url, data) => { try { return singleResponse({ id: SCHEDULES.length + 1, ...JSON.parse(data) }); } catch { return singleResponse({ id: SCHEDULES.length + 1 }); } } },
  { method: "put", test: (url) => urlMatch(url, /\/api\/assignments-management\/\d+\/schedules\/\d+$/), handle: (url, data) => { try { return singleResponse({ id: 1, ...JSON.parse(data) }); } catch { return singleResponse({ id: 1 }); } } },
  { method: "delete", test: (url) => urlMatch(url, /\/api\/assignments-management\/\d+\/schedules\/\d+$/), handle: () => successMessage("Horario eliminado correctamente") },

  // ── ASSIGNMENTS MANAGEMENT (Classrooms in assignment) ──
  { method: "get", test: (url) => urlMatch(url, /\/api\/assignments-management\/\d+\/classrooms\/?\d*$/), handle: () => listResponse(CLASSROOMS) },

  // ── STUDENTS ──
  { method: "get", test: (url) => urlMatch(url, /\/api\/students\/my-children\//), handle: () => listResponse(STUDENTS.slice(0, 2)) },
  { method: "get", test: (url) => urlMatch(url, /\/api\/students\/classroom\/\d+$/), handle: (url) => { const classroomId = extractId(url, /\/api\/students\/classroom\/(\d+)$/); return listResponse(STUDENTS.filter(s => String(s.classroomId) === classroomId)); } },
  { method: "get", test: (url) => urlMatch(url, /\/api\/students\/institution\/\d+$/), handle: () => listResponse(STUDENTS) },
  { method: "get", test: (url) => urlMatch(url, /\/api\/students\/status\/\w+$/), handle: () => listResponse(STUDENTS) },
  { method: "get", test: (url) => urlMatch(url, /\/api\/students\/cui\//), handle: () => singleResponse(STUDENTS[0]) },
  { method: "get", test: (url) => urlMatch(url, /\/api\/students\/exists\//), handle: () => singleResponse(false) },
  { method: "get", test: (url) => urlMatch(url, /\/api\/students\/\d+$/) && !url.includes("status") && !url.includes("institution") && !url.includes("classroom") && !url.includes("exists") && !url.includes("cui") && !url.includes("children"), handle: (url) => { const id = extractId(url, /\/api\/students\/(\d+)$/); return singleResponse(byId(STUDENTS, id) || STUDENTS[0]); } },
  { method: "get", test: (url) => urlMatch(url, /\/api\/students\/?(\?.*)?$/), handle: () => listResponse(STUDENTS) },
  { method: "post", test: (url) => urlMatch(url, /\/api\/students\/\d+\/photo$/), handle: () => successMessage("Foto subida correctamente") },
  { method: "post", test: (url) => urlMatch(url, /\/api\/students$/), handle: (url, data) => { try { return singleResponse({ id: STUDENTS.length + 1, ...JSON.parse(data) }); } catch { return singleResponse({ id: STUDENTS.length + 1 }); } } },
  { method: "put", test: (url) => urlMatch(url, /\/api\/students\/\d+$/), handle: (url, data) => { const id = extractId(url, /\/api\/students\/(\d+)$/); try { return singleResponse({ ...byId(STUDENTS, id), ...JSON.parse(data) }); } catch { return singleResponse(byId(STUDENTS, id) || STUDENTS[0]); } } },
  { method: "delete", test: (url) => urlMatch(url, /\/api\/students\/\d+$/), handle: () => successMessage("Estudiante eliminado correctamente") },
  { method: "patch", test: (url) => urlMatch(url, /\/api\/students\/\d+\/restore$/), handle: () => successMessage("Estudiante restaurado correctamente") },

  // ── GUARDIANS ──
  { method: "get", test: (url) => urlMatch(url, /\/api\/guardians\/student\/\d+$/), handle: (url) => { const studentId = extractId(url, /\/api\/guardians\/student\/(\d+)$/); return listResponse(GUARDIANS.filter(g => String(g.studentId) === studentId)); } },
  { method: "get", test: (url) => urlMatch(url, /\/api\/guardians\/exists\//), handle: () => singleResponse(false) },
  { method: "get", test: (url) => urlMatch(url, /\/api\/guardians\/\d+$/) && !url.includes("student") && !url.includes("exists"), handle: (url) => { const id = extractId(url, /\/api\/guardians\/(\d+)$/); return singleResponse(byId(GUARDIANS, id) || GUARDIANS[0]); } },
  { method: "post", test: (url) => urlMatch(url, /\/api\/guardians$/), handle: (url, data) => { try { return singleResponse({ id: GUARDIANS.length + 1, ...JSON.parse(data) }); } catch { return singleResponse({ id: GUARDIANS.length + 1 }); } } },
  { method: "post", test: (url) => urlMatch(url, /\/api\/guardians\/\d+\/photo$/), handle: () => successMessage("Foto subida correctamente") },
  { method: "put", test: (url) => urlMatch(url, /\/api\/guardians\/\d+$/), handle: (url, data) => { try { return singleResponse({ id: 1, ...JSON.parse(data) }); } catch { return singleResponse(GUARDIANS[0]); } } },
  { method: "delete", test: (url) => urlMatch(url, /\/api\/guardians\/\d+$/), handle: () => successMessage("Apoderado eliminado correctamente") },

  // ── ENROLLMENTS ──
  { method: "get", test: (url) => urlMatch(url, /\/api\/v1\/enrollments\/period\/\d+$/), handle: (url) => { const periodId = extractId(url, /\/api\/v1\/enrollments\/period\/(\d+)$/); return listResponse(ENROLLMENTS.filter(e => String(e.academicPeriodId) === periodId)); } },
  { method: "get", test: (url) => urlMatch(url, /\/api\/v1\/enrollments\/student\/\d+$/), handle: (url) => { const studentId = extractId(url, /\/api\/v1\/enrollments\/student\/(\d+)$/); return listResponse(ENROLLMENTS.filter(e => String(e.studentId) === studentId)); } },
  { method: "get", test: (url) => urlMatch(url, /\/api\/v1\/enrollments\/institution\/\d+$/), handle: () => listResponse(ENROLLMENTS) },
  { method: "get", test: (url) => urlMatch(url, /\/api\/v1\/enrollments\/\d+$/) && !url.includes("student") && !url.includes("institution") && !url.includes("period"), handle: (url) => { const id = extractId(url, /\/api\/v1\/enrollments\/(\d+)$/); return singleResponse(byId(ENROLLMENTS, id) || ENROLLMENTS[0]); } },
  { method: "get", test: (url) => urlMatch(url, /\/api\/v1\/enrollments\/?(\?.*)?$/) && !url.includes("student") && !url.includes("institution") && !url.includes("period") && !url.includes("validate"), handle: () => listResponse(ENROLLMENTS) },
  { method: "post", test: (url) => urlMatch(url, /\/api\/v1\/enrollments$/), handle: (url, data) => { try { return singleResponse({ id: ENROLLMENTS.length + 1, ...JSON.parse(data) }); } catch { return singleResponse({ id: ENROLLMENTS.length + 1 }); } } },
  { method: "put", test: (url) => urlMatch(url, /\/api\/v1\/enrollments\/\d+$/), handle: (url, data) => { const id = extractId(url, /\/api\/v1\/enrollments\/(\d+)$/); try { return singleResponse({ ...byId(ENROLLMENTS, id), ...JSON.parse(data) }); } catch { return singleResponse(byId(ENROLLMENTS, id) || ENROLLMENTS[0]); } } },
  { method: "patch", test: (url) => urlMatch(url, /\/api\/v1\/enrollments\/\d+\/(activate|cancel|set-pending|restore)$/), handle: () => successMessage("Operación realizada correctamente") },
  { method: "delete", test: (url) => urlMatch(url, /\/api\/v1\/enrollments\/\d+$/), handle: () => successMessage("Matrícula eliminada correctamente") },

  // ── ACADEMIC PERIODS ──
  { method: "get", test: (url) => urlMatch(url, /\/api\/v1\/academic-periods\/active$/), handle: () => singleResponse(ACADEMIC_PERIODS[0]) },
  { method: "get", test: (url) => urlMatch(url, /\/api\/v1\/academic-periods\/institution\/\d+$/), handle: () => listResponse(ACADEMIC_PERIODS) },
  { method: "get", test: (url) => urlMatch(url, /\/api\/v1\/academic-periods\/status\/\w+$/), handle: () => listResponse(ACADEMIC_PERIODS) },
  { method: "get", test: (url) => urlMatch(url, /\/api\/v1\/academic-periods\/\d+$/) && !url.includes("institution") && !url.includes("status"), handle: (url) => { const id = extractId(url, /\/api\/v1\/academic-periods\/(\d+)$/); return singleResponse(byId(ACADEMIC_PERIODS, id) || ACADEMIC_PERIODS[0]); } },
  { method: "get", test: (url) => urlMatch(url, /\/api\/v1\/academic-periods\/?(\?.*)?$/), handle: () => listResponse(ACADEMIC_PERIODS) },
  { method: "post", test: (url) => urlMatch(url, /\/api\/v1\/academic-periods$/), handle: (url, data) => { try { return singleResponse({ id: ACADEMIC_PERIODS.length + 1, ...JSON.parse(data) }); } catch { return singleResponse({ id: ACADEMIC_PERIODS.length + 1 }); } } },
  { method: "put", test: (url) => urlMatch(url, /\/api\/v1\/academic-periods\/\d+$/), handle: (url, data) => { try { return singleResponse({ id: 1, ...JSON.parse(data) }); } catch { return singleResponse(ACADEMIC_PERIODS[0]); } } },
  { method: "patch", test: (url) => urlMatch(url, /\/api\/v1\/academic-periods\/\d+\/activate$/), handle: () => successMessage("Período activado correctamente") },
  { method: "patch", test: (url) => urlMatch(url, /\/api\/v1\/academic-periods\/\d+\/close$/), handle: () => successMessage("Período cerrado correctamente") },
  { method: "delete", test: (url) => urlMatch(url, /\/api\/v1\/academic-periods\/\d+$/), handle: () => successMessage("Período eliminado correctamente") },

  // ── COURSES ──
  { method: "get", test: (url) => urlMatch(url, /\/api\/v1\/courses\/institution\/\d+\/active$/), handle: () => listResponse(COURSES) },
  { method: "get", test: (url) => urlMatch(url, /\/api\/v1\/courses\/institution\/\d+\/age-level\/[\w\s]+\/active$/), handle: (url) => { const m = url.match(/age-level\/([^/]+)\/active/); const age = m ? decodeURIComponent(m[1]) : null; return listResponse(age ? COURSES.filter(c => c.ageLevel === age) : COURSES); } },
  { method: "get", test: (url) => urlMatch(url, /\/api\/v1\/courses\/institution\/\d+$/) && !url.includes("active"), handle: () => listResponse(COURSES) },
  { method: "get", test: (url) => urlMatch(url, /\/api\/v1\/courses\/\d+$/) && !url.includes("institution"), handle: (url) => { const id = extractId(url, /\/api\/v1\/courses\/(\d+)$/); return singleResponse(byId(COURSES, id) || COURSES[0]); } },
  { method: "get", test: (url) => urlMatch(url, /\/api\/v1\/courses\/?(\?.*)?$/), handle: () => listResponse(COURSES) },
  { method: "post", test: (url) => urlMatch(url, /\/api\/v1\/courses$/), handle: (url, data) => { try { return singleResponse({ id: COURSES.length + 1, ...JSON.parse(data) }); } catch { return singleResponse({ id: COURSES.length + 1 }); } } },
  { method: "put", test: (url) => urlMatch(url, /\/api\/v1\/courses\/\d+$/), handle: (url, data) => { try { return singleResponse({ id: 1, ...JSON.parse(data) }); } catch { return singleResponse(COURSES[0]); } } },
  { method: "delete", test: (url) => urlMatch(url, /\/api\/v1\/courses\/\d+$/), handle: () => successMessage("Curso eliminado correctamente") },
  { method: "patch", test: (url) => urlMatch(url, /\/api\/v1\/courses\/\d+\/restore$/), handle: () => successMessage("Curso restaurado correctamente") },

  // ── COMPETENCIES ──
  { method: "get", test: (url) => urlMatch(url, /\/api\/v1\/competencies\/course\/\d+\/active$/), handle: (url) => { const courseId = extractId(url, /\/api\/v1\/competencies\/course\/(\d+)\/active/); return listResponse(COMPETENCIES.filter(c => String(c.courseId) === courseId)); } },
  { method: "get", test: (url) => urlMatch(url, /\/api\/v1\/competencies\/course\/\d+$/) && !url.includes("active"), handle: (url) => { const courseId = extractId(url, /\/api\/v1\/competencies\/course\/(\d+)$/); return listResponse(COMPETENCIES.filter(c => String(c.courseId) === courseId)); } },
  { method: "get", test: (url) => urlMatch(url, /\/api\/v1\/competencies\/\d+$/) && !url.includes("course"), handle: (url) => { const id = extractId(url, /\/api\/v1\/competencies\/(\d+)$/); return singleResponse(byId(COMPETENCIES, id) || COMPETENCIES[0]); } },
  { method: "get", test: (url) => urlMatch(url, /\/api\/v1\/competencies\/?(\?.*)?$/), handle: () => listResponse(COMPETENCIES) },
  { method: "post", test: (url) => urlMatch(url, /\/api\/v1\/competencies$/), handle: (url, data) => { try { return singleResponse({ id: COMPETENCIES.length + 1, ...JSON.parse(data) }); } catch { return singleResponse({ id: COMPETENCIES.length + 1 }); } } },
  { method: "put", test: (url) => urlMatch(url, /\/api\/v1\/competencies\/\d+$/), handle: (url, data) => { try { return singleResponse({ id: 1, ...JSON.parse(data) }); } catch { return singleResponse(COMPETENCIES[0]); } } },
  { method: "delete", test: (url) => urlMatch(url, /\/api\/v1\/competencies\/\d+$/), handle: () => successMessage("Competencia eliminada correctamente") },
  { method: "patch", test: (url) => urlMatch(url, /\/api\/v1\/competencies\/\d+\/restore$/), handle: () => successMessage("Competencia restaurada correctamente") },

  // ── CAPACITIES ──
  { method: "get", test: (url) => urlMatch(url, /\/api\/v1\/capacities\/competency\/\d+\/active$/), handle: (url) => { const competencyId = extractId(url, /\/api\/v1\/capacities\/competency\/(\d+)\/active/); return listResponse(CAPACITIES.filter(c => String(c.competencyId) === competencyId)); } },
  { method: "get", test: (url) => urlMatch(url, /\/api\/v1\/capacities\/competency\/\d+$/) && !url.includes("active"), handle: (url) => { const competencyId = extractId(url, /\/api\/v1\/capacities\/competency\/(\d+)$/); return listResponse(CAPACITIES.filter(c => String(c.competencyId) === competencyId)); } },
  { method: "get", test: (url) => urlMatch(url, /\/api\/v1\/capacities\/\d+$/) && !url.includes("competency"), handle: (url) => { const id = extractId(url, /\/api\/v1\/capacities\/(\d+)$/); return singleResponse(byId(CAPACITIES, id) || CAPACITIES[0]); } },
  { method: "get", test: (url) => urlMatch(url, /\/api\/v1\/capacities\/?(\?.*)?$/), handle: () => listResponse(CAPACITIES) },
  { method: "post", test: (url) => urlMatch(url, /\/api\/v1\/capacities$/), handle: (url, data) => { try { return singleResponse({ id: CAPACITIES.length + 1, ...JSON.parse(data) }); } catch { return singleResponse({ id: CAPACITIES.length + 1 }); } } },
  { method: "put", test: (url) => urlMatch(url, /\/api\/v1\/capacities\/\d+$/), handle: (url, data) => { try { return singleResponse({ id: 1, ...JSON.parse(data) }); } catch { return singleResponse(CAPACITIES[0]); } } },
  { method: "delete", test: (url) => urlMatch(url, /\/api\/v1\/capacities\/\d+$/), handle: () => successMessage("Capacidad eliminada correctamente") },
  { method: "patch", test: (url) => urlMatch(url, /\/api\/v1\/capacities\/\d+\/restore$/), handle: () => successMessage("Capacidad restaurada correctamente") },

  // ── PERFORMANCES ──
  { method: "get", test: (url) => urlMatch(url, /\/api\/v1\/performances\/capacity\/\d+\/active$/), handle: (url) => { const capacityId = extractId(url, /\/api\/v1\/performances\/capacity\/(\d+)\/active/); return listResponse(PERFORMANCES.filter(p => String(p.capacityId) === capacityId)); } },
  { method: "get", test: (url) => urlMatch(url, /\/api\/v1\/performances\/capacity\/\d+$/) && !url.includes("active"), handle: (url) => { const capacityId = extractId(url, /\/api\/v1\/performances\/capacity\/(\d+)$/); return listResponse(PERFORMANCES.filter(p => String(p.capacityId) === capacityId)); } },
  { method: "get", test: (url) => urlMatch(url, /\/api\/v1\/performances\/\d+$/) && !url.includes("capacity"), handle: (url) => { const id = extractId(url, /\/api\/v1\/performances\/(\d+)$/); return singleResponse(byId(PERFORMANCES, id) || PERFORMANCES[0]); } },
  { method: "get", test: (url) => urlMatch(url, /\/api\/v1\/performances\/?(\?.*)?$/), handle: () => listResponse(PERFORMANCES) },
  { method: "post", test: (url) => urlMatch(url, /\/api\/v1\/performances$/), handle: (url, data) => { try { return singleResponse({ id: PERFORMANCES.length + 1, ...JSON.parse(data) }); } catch { return singleResponse({ id: PERFORMANCES.length + 1 }); } } },
  { method: "put", test: (url) => urlMatch(url, /\/api\/v1\/performances\/\d+$/), handle: (url, data) => { try { return singleResponse({ id: 1, ...JSON.parse(data) }); } catch { return singleResponse(PERFORMANCES[0]); } } },
  { method: "delete", test: (url) => urlMatch(url, /\/api\/v1\/performances\/\d+$/), handle: () => successMessage("Desempeño eliminado correctamente") },
  { method: "patch", test: (url) => urlMatch(url, /\/api\/v1\/performances\/\d+\/restore$/), handle: () => successMessage("Desempeño restaurado correctamente") },

  // ── ATTENDANCE ──
  { method: "get", test: (url) => urlMatch(url, /\/api\/attendance\/student\/\d+$/), handle: (url) => { const studentId = extractId(url, /\/api\/attendance\/student\/(\d+)$/); return listResponse(ATTENDANCE.filter(a => String(a.studentId) === studentId)); } },
  { method: "get", test: (url) => urlMatch(url, /\/api\/attendance\/classroom\/\d+$/), handle: (url) => { const classroomId = extractId(url, /\/api\/attendance\/classroom\/(\d+)$/); return listResponse(ATTENDANCE.filter(a => String(a.classroomId) === classroomId)); } },
  { method: "get", test: (url) => urlMatch(url, /\/api\/attendance\/date\//), handle: () => listResponse(ATTENDANCE.slice(0, 4)) },
  { method: "get", test: (url) => urlMatch(url, /\/api\/attendance\/\d+$/) && !url.includes("student") && !url.includes("classroom") && !url.includes("date"), handle: (url) => { const id = extractId(url, /\/api\/attendance\/(\d+)$/); return singleResponse(byId(ATTENDANCE, id) || ATTENDANCE[0]); } },
  { method: "get", test: (url) => urlMatch(url, /\/api\/attendance\/?(\?.*)?$/), handle: () => listResponse(ATTENDANCE) },
  { method: "post", test: (url) => urlMatch(url, /\/api\/attendance\/bulk$/), handle: () => successMessage("Asistencia registrada correctamente") },
  { method: "post", test: (url) => urlMatch(url, /\/api\/attendance$/), handle: (url, data) => { try { return singleResponse({ id: ATTENDANCE.length + 1, ...JSON.parse(data) }); } catch { return singleResponse({ id: ATTENDANCE.length + 1 }); } } },
  { method: "put", test: (url) => urlMatch(url, /\/api\/attendance\/\d+$/), handle: (url, data) => { try { return singleResponse({ id: 1, ...JSON.parse(data) }); } catch { return singleResponse(ATTENDANCE[0]); } } },
  { method: "patch", test: (url) => urlMatch(url, /\/api\/attendance\/\d+\/(justify|pickup)$/), handle: () => successMessage("Operación de asistencia realizada correctamente") },
  { method: "delete", test: (url) => urlMatch(url, /\/api\/attendance\/\d+$/), handle: () => successMessage("Asistencia eliminada correctamente") },

  // ── INCIDENTS ──
  { method: "get", test: (url) => urlMatch(url, /\/api\/v1\/incidents\/student\/\d+$/), handle: (url) => { const studentId = extractId(url, /\/api\/v1\/incidents\/student\/(\d+)$/); return listResponse(INCIDENTS.filter(i => String(i.studentId) === studentId)); } },
  { method: "get", test: (url) => urlMatch(url, /\/api\/v1\/incidents\/status\/\w+$/), handle: () => listResponse(INCIDENTS) },
  { method: "get", test: (url) => urlMatch(url, /\/api\/v1\/incidents\/\d+$/) && !url.includes("student") && !url.includes("status"), handle: (url) => { const id = extractId(url, /\/api\/v1\/incidents\/(\d+)$/); return singleResponse(byId(INCIDENTS, id) || INCIDENTS[0]); } },
  { method: "get", test: (url) => urlMatch(url, /\/api\/v1\/incidents\/?(\?.*)?$/), handle: () => listResponse(INCIDENTS) },
  { method: "post", test: (url) => urlMatch(url, /\/api\/v1\/incidents$/), handle: (url, data) => { try { return singleResponse({ id: INCIDENTS.length + 1, ...JSON.parse(data) }); } catch { return singleResponse({ id: INCIDENTS.length + 1 }); } } },
  { method: "put", test: (url) => urlMatch(url, /\/api\/v1\/incidents\/\d+$/), handle: (url, data) => { try { return singleResponse({ id: 1, ...JSON.parse(data) }); } catch { return singleResponse(INCIDENTS[0]); } } },
  { method: "patch", test: (url) => urlMatch(url, /\/api\/v1\/incidents\/\d+\/(resolve|status)$/), handle: () => successMessage("Incidencia actualizada correctamente") },
  { method: "delete", test: (url) => urlMatch(url, /\/api\/v1\/incidents\/\d+$/), handle: () => successMessage("Incidencia eliminada correctamente") },

  // ── PSYCHOLOGY EVALUATIONS ──
  { method: "get", test: (url) => urlMatch(url, /\/api\/psychological-evaluations\/student\/\d+$/), handle: (url) => { const studentId = extractId(url, /\/api\/psychological-evaluations\/student\/(\d+)$/); return listResponse(PSYCH_EVALUATIONS.filter(e => String(e.studentId) === studentId)); } },
  { method: "get", test: (url) => urlMatch(url, /\/api\/psychological-evaluations\/classroom\/\d+$/), handle: (url) => { const classroomId = extractId(url, /\/api\/psychological-evaluations\/classroom\/(\d+)$/); return listResponse(PSYCH_EVALUATIONS.filter(e => String(e.classroomId) === classroomId)); } },
  { method: "get", test: (url) => urlMatch(url, /\/api\/psychological-evaluations\/institution\/\d+$/), handle: () => listResponse(PSYCH_EVALUATIONS) },
  { method: "get", test: (url) => urlMatch(url, /\/api\/psychological-evaluations\/\d+$/) && !url.includes("student") && !url.includes("classroom") && !url.includes("institution"), handle: (url) => { const id = extractId(url, /\/api\/psychological-evaluations\/(\d+)$/); return singleResponse(byId(PSYCH_EVALUATIONS, id) || PSYCH_EVALUATIONS[0]); } },
  { method: "get", test: (url) => urlMatch(url, /\/api\/psychological-evaluations\/?(\?.*)?$/), handle: () => listResponse(PSYCH_EVALUATIONS) },
  { method: "post", test: (url) => urlMatch(url, /\/api\/psychological-evaluations$/), handle: (url, data) => { try { return singleResponse({ id: PSYCH_EVALUATIONS.length + 1, ...JSON.parse(data) }); } catch { return singleResponse({ id: PSYCH_EVALUATIONS.length + 1 }); } } },
  { method: "put", test: (url) => urlMatch(url, /\/api\/psychological-evaluations\/\d+$/), handle: (url, data) => { try { return singleResponse({ id: 1, ...JSON.parse(data) }); } catch { return singleResponse(PSYCH_EVALUATIONS[0]); } } },
  { method: "patch", test: (url) => urlMatch(url, /\/api\/psychological-evaluations\/\d+\/(restore|start)$/), handle: () => successMessage("Operación realizada correctamente") },
  { method: "delete", test: (url) => urlMatch(url, /\/api\/psychological-evaluations\/\d+(\/hard)?$/), handle: () => successMessage("Evaluación eliminada correctamente") },

  // ── SPECIAL NEEDS SUPPORT ──
  { method: "get", test: (url) => urlMatch(url, /\/api\/special-needs-support\/all$/), handle: () => listResponse(SPECIAL_NEEDS) },
  { method: "get", test: (url) => urlMatch(url, /\/api\/special-needs-support\/\d+$/) && !url.includes("all"), handle: (url) => { const id = extractId(url, /\/api\/special-needs-support\/(\d+)$/); return singleResponse(byId(SPECIAL_NEEDS, id) || SPECIAL_NEEDS[0]); } },
  { method: "get", test: (url) => urlMatch(url, /\/api\/special-needs-support\/?(\?.*)?$/), handle: () => listResponse(SPECIAL_NEEDS) },
  { method: "post", test: (url) => urlMatch(url, /\/api\/special-needs-support$/), handle: (url, data) => { try { return singleResponse({ id: SPECIAL_NEEDS.length + 1, ...JSON.parse(data) }); } catch { return singleResponse({ id: SPECIAL_NEEDS.length + 1 }); } } },
  { method: "put", test: (url) => urlMatch(url, /\/api\/special-needs-support\/\d+$/), handle: (url, data) => { try { return singleResponse({ id: 1, ...JSON.parse(data) }); } catch { return singleResponse(SPECIAL_NEEDS[0]); } } },
  { method: "patch", test: (url) => urlMatch(url, /\/api\/special-needs-support\/\d+\/restore$/), handle: () => successMessage("Registro restaurado correctamente") },
  { method: "delete", test: (url) => urlMatch(url, /\/api\/special-needs-support\/\d+(\/hard)?$/), handle: () => successMessage("Registro eliminado correctamente") },

  // ── EVENTS ──
  { method: "get", test: (url) => urlMatch(url, /\/api\/v1\/events\/inactive$/), handle: () => listResponse([]) },
  { method: "get", test: (url) => urlMatch(url, /\/api\/v1\/events\/institution\/\d+$/), handle: () => listResponse(EVENTS) },
  { method: "get", test: (url) => urlMatch(url, /\/api\/v1\/events\/\d+$/) && !url.includes("institution") && !url.includes("inactive"), handle: (url) => { const id = extractId(url, /\/api\/v1\/events\/(\d+)$/); return singleResponse(byId(EVENTS, id) || EVENTS[0]); } },
  { method: "get", test: (url) => urlMatch(url, /\/api\/v1\/events\/?(\?.*)?$/), handle: () => listResponse(EVENTS) },
  { method: "post", test: (url) => urlMatch(url, /\/api\/v1\/events$/), handle: (url, data) => { try { return singleResponse({ id: EVENTS.length + 1, ...JSON.parse(data) }); } catch { return singleResponse({ id: EVENTS.length + 1 }); } } },
  { method: "put", test: (url) => urlMatch(url, /\/api\/v1\/events\/\d+$/), handle: (url, data) => { try { return singleResponse({ id: 1, ...JSON.parse(data) }); } catch { return singleResponse(EVENTS[0]); } } },
  { method: "patch", test: (url) => urlMatch(url, /\/api\/v1\/events\/\d+\/restore$/), handle: () => successMessage("Evento restaurado correctamente") },
  { method: "delete", test: (url) => urlMatch(url, /\/api\/v1\/events\/\d+$/), handle: () => successMessage("Evento eliminado correctamente") },

  // ── CALENDARS ──
  { method: "get", test: (url) => urlMatch(url, /\/api\/v1\/calendars\/\d+\/events$/), handle: (url) => { const id = extractId(url, /\/api\/v1\/calendars\/(\d+)\/events/); const cal = byId(CALENDARS, id) || CALENDARS[0]; return singleResponse(cal); } },
  { method: "get", test: (url) => urlMatch(url, /\/api\/v1\/calendars\/institution\/\d+$/), handle: () => listResponse(CALENDARS) },
  { method: "get", test: (url) => urlMatch(url, /\/api\/v1\/calendars\/\d+$/) && !url.includes("institution"), handle: (url) => { const id = extractId(url, /\/api\/v1\/calendars\/(\d+)$/); return singleResponse(byId(CALENDARS, id) || CALENDARS[0]); } },
  { method: "get", test: (url) => urlMatch(url, /\/api\/v1\/calendars\/?(\?.*)?$/), handle: () => listResponse(CALENDARS) },
  { method: "post", test: (url) => urlMatch(url, /\/api\/v1\/calendars\/import$/), handle: () => successMessage("Calendario importado correctamente") },
  { method: "post", test: (url) => urlMatch(url, /\/api\/v1\/calendars\/\d+\/events$/), handle: () => successMessage("Eventos agregados al calendario correctamente") },
  { method: "post", test: (url) => urlMatch(url, /\/api\/v1\/calendars$/), handle: (url, data) => { try { return singleResponse({ id: CALENDARS.length + 1, ...JSON.parse(data) }); } catch { return singleResponse({ id: CALENDARS.length + 1 }); } } },
  { method: "put", test: (url) => urlMatch(url, /\/api\/v1\/calendars\/\d+$/), handle: (url, data) => { try { return singleResponse({ id: 1, ...JSON.parse(data) }); } catch { return singleResponse(CALENDARS[0]); } } },
  { method: "post", test: (url) => urlMatch(url, /\/api\/v1\/calendars\/\d+\/reactivate$/), handle: () => successMessage("Calendario reactivado correctamente") },
  { method: "delete", test: (url) => urlMatch(url, /\/api\/v1\/calendars\/\d+$/), handle: () => successMessage("Calendario eliminado correctamente") },

  // ── DAILY EVALUATIONS ──
  { method: "get", test: (url) => urlMatch(url, /\/api\/v1\/evaluations\/teacher\/\d+\/classroom\/\d+\/courses$/), handle: (url) => { const m = url.match(/teacher\/(\d+)\/classroom\/(\d+)\/courses/); const teacherId = m?.[1]; const classroomId = m?.[2]; const asg = TEACHER_ASSIGNMENTS.find(a => String(a.teacherUserId) === teacherId && String(a.classroomId) === classroomId); const age = asg ? byId(CLASSROOMS, asg.classroomId)?.classroomAge : null; return listResponse(age ? COURSES.filter(c => c.ageLevel === age) : COURSES); } },
  { method: "get", test: (url) => urlMatch(url, /\/api\/v1\/evaluations\/teacher\/\d+\/classroom\/\d+$/), handle: (url) => { const m = url.match(/teacher\/(\d+)\/classroom\/(\d+)$/); const classroomId = m?.[2]; return listResponse(DAILY_EVALUATIONS.filter(e => String(e.classroomId) === classroomId)); } },
  { method: "get", test: (url) => urlMatch(url, /\/api\/v1\/evaluations\/teacher\/\d+\/course\/\d+\/competencies$/), handle: () => listResponse(COMPETENCIES) },
  { method: "get", test: (url) => urlMatch(url, /\/api\/v1\/evaluations\/exists$/), handle: () => singleResponse(false) },
  { method: "get", test: (url) => urlMatch(url, /\/api\/v1\/evaluations\/\d+\/details$/), handle: (url) => { const id = extractId(url, /\/api\/v1\/evaluations\/(\d+)\/details/); const ev = byId(DAILY_EVALUATIONS, id) || DAILY_EVALUATIONS[0]; return listResponse(ev.details || []); } },
  { method: "get", test: (url) => urlMatch(url, /\/api\/v1\/evaluations\/\d+$/) && !url.includes("teacher") && !url.includes("exists") && !url.includes("details"), handle: (url) => { const id = extractId(url, /\/api\/v1\/evaluations\/(\d+)$/); return singleResponse(byId(DAILY_EVALUATIONS, id) || DAILY_EVALUATIONS[0]); } },
  { method: "get", test: (url) => urlMatch(url, /\/api\/v1\/evaluations\/?(\?.*)?$/) && !url.includes("teacher") && !url.includes("exists"), handle: () => listResponse(DAILY_EVALUATIONS) },
  { method: "post", test: (url) => urlMatch(url, /\/api\/v1\/evaluations$/), handle: (url, data) => { try { const body = JSON.parse(data); return singleResponse({ id: DAILY_EVALUATIONS.length + 1, ...body }); } catch { return singleResponse({ id: DAILY_EVALUATIONS.length + 1 }); } } },
  { method: "put", test: (url) => urlMatch(url, /\/api\/v1\/evaluations\/\d+\/details\/\d+$/), handle: () => successMessage("Detalle de evaluación actualizado correctamente") },
  { method: "put", test: (url) => urlMatch(url, /\/api\/v1\/evaluations\/\d+$/), handle: (url, data) => { try { return singleResponse({ id: 1, ...JSON.parse(data) }); } catch { return singleResponse(DAILY_EVALUATIONS[0]); } } },
  { method: "patch", test: (url) => urlMatch(url, /\/api\/v1\/evaluations\/\d+\/(finalize|cancel)$/), handle: () => successMessage("Evaluación actualizada correctamente") },
  { method: "delete", test: (url) => urlMatch(url, /\/api\/v1\/evaluations\/\d+$/), handle: () => successMessage("Evaluación eliminada correctamente") },

  // ── REPORT CARDS ──
  { method: "get", test: (url) => urlMatch(url, /\/api\/v1\/reportcards\/my-reportcards$/), handle: () => listResponse([]) },
  { method: "get", test: (url) => urlMatch(url, /\/api\/v1\/reportcards\/my-institution$/), handle: () => listResponse([]) },
  { method: "get", test: (url) => urlMatch(url, /\/api\/v1\/reportcards\/student\/\d+$/), handle: () => listResponse([]) },
  { method: "get", test: (url) => urlMatch(url, /\/api\/v1\/reportcards\/classroom\/\d+$/), handle: () => listResponse([]) },
  { method: "get", test: (url) => urlMatch(url, /\/api\/v1\/reportcards\/institution\/\d+$/), handle: () => listResponse([]) },
  { method: "get", test: (url) => urlMatch(url, /\/api\/v1\/reportcards\/status\/\w+$/), handle: () => listResponse([]) },
  { method: "get", test: (url) => urlMatch(url, /\/api\/v1\/reportcards\/\d+$/) && !url.includes("my") && !url.includes("student") && !url.includes("classroom") && !url.includes("institution") && !url.includes("status"), handle: (url) => { const id = extractId(url, /\/api\/v1\/reportcards\/(\d+)$/); return singleResponse({ id: Number(id), status: "DRAFT" }); } },
  { method: "get", test: (url) => urlMatch(url, /\/api\/v1\/reportcards\/?(\?.*)?$/), handle: () => listResponse([]) },
  { method: "post", test: (url) => urlMatch(url, /\/api\/v1\/reportcards$/), handle: () => singleResponse({ id: 1, status: "DRAFT" }) },
  { method: "put", test: (url) => urlMatch(url, /\/api\/v1\/reportcards\/\d+$/), handle: () => singleResponse({ id: 1, status: "DRAFT" }) },
  { method: "patch", test: (url) => urlMatch(url, /\/api\/v1\/reportcards\/\d+\/restore$/), handle: () => successMessage("Boleta restaurada correctamente") },
  { method: "delete", test: (url) => urlMatch(url, /\/api\/v1\/reportcards\/\d+$/), handle: () => successMessage("Boleta eliminada correctamente") },

  // ── TEMPLATES ──
  { method: "get", test: (url) => urlMatch(url, /\/api\/v1\/templates\/variables(\/\w+)?$/), handle: () => listResponse([{ key: "institution_name", label: "Nombre de la institución", type: "INSTITUTION" }, { key: "student_name", label: "Nombre del estudiante", type: "STUDENT" }]) },
  { method: "get", test: (url) => urlMatch(url, /\/api\/v1\/templates\/key\//), handle: () => singleResponse({ id: 1, key: "report-card", content: "<h1>Plantilla de ejemplo</h1>", variables: [] }) },
  { method: "get", test: (url) => urlMatch(url, /\/api\/v1\/templates\/?(\?.*)?$/), handle: () => listResponse([]) },
  { method: "post", test: (url) => urlMatch(url, /\/api\/v1\/templates$/), handle: () => singleResponse({ id: 1 }) },
  { method: "post", test: (url) => urlMatch(url, /\/api\/v1\/templates\/key\/.+\/override$/), handle: () => successMessage("Plantilla guardada correctamente") },
  { method: "put", test: (url) => urlMatch(url, /\/api\/v1\/templates\/\d+$/), handle: () => successMessage("Plantilla actualizada correctamente") },

  // ── ADMIN ──
  { method: "get", test: (url) => urlMatch(url, /\/api\/admin\/backups/), handle: () => listResponse([]) },
  { method: "post", test: (url) => urlMatch(url, /\/api\/admin\/backups\/create/), handle: () => successMessage("Backup creado correctamente") },
  { method: "post", test: (url) => urlMatch(url, /\/api\/admin\/reset-system/), handle: () => successMessage("Sistema restablecido correctamente") },

  // ── NOTIFICATIONS ──
  { method: "get", test: (url) => urlMatch(url, /\/api\/v1\/notifications\/stats\//), handle: () => singleResponse({ sent: 10, failed: 1, pending: 3 }) },
  { method: "get", test: (url) => urlMatch(url, /\/api\/v1\/notifications\/\d+\/logs/), handle: () => listResponse([]) },
  { method: "get", test: (url) => urlMatch(url, /\/api\/v1\/notifications\/\d+$/), handle: () => singleResponse({ id: 1, message: "Notificación de prueba" }) },
  { method: "get", test: (url) => urlMatch(url, /\/api\/v1\/notifications\/?(\?.*)?$/), handle: () => listResponse([]) },
  { method: "post", test: (url) => urlMatch(url, /\/api\/v1\/notifications\/send-bulk$/), handle: () => successMessage("Notificaciones enviadas correctamente") },
  { method: "post", test: (url) => urlMatch(url, /\/api\/v1\/notifications\/send$/), handle: () => successMessage("Notificación enviada correctamente") },
  { method: "post", test: (url) => urlMatch(url, /\/api\/v1\/notifications\/\d+\/retry$/), handle: () => successMessage("Reintento de notificación iniciado") },

  // ── WHATSAPP ──
  { method: "get", test: (url) => urlMatch(url, /\/api\/v1\/notifications\/whatsapp\/qr/), handle: () => singleResponse({ qr: "data:image/png;base64,iVBORw0KGgo=", status: "PENDING" }) },
  { method: "get", test: (url) => urlMatch(url, /\/api\/v1\/notifications\/whatsapp\/status/), handle: () => singleResponse({ connected: false, status: "DISCONNECTED" }) },
  { method: "post", test: (url) => urlMatch(url, /\/api\/v1\/notifications\/whatsapp\/disconnect/), handle: () => successMessage("WhatsApp desconectado correctamente") },

  // ── CIVIC DATES ──
  { method: "get", test: (url) => urlMatch(url, /\/api\/civic-dates\/year\/\d+\/holidays/), handle: () => listResponse([]) },
  { method: "get", test: (url) => urlMatch(url, /\/api\/civic-dates\/year\/\d+\/month\/\d+/), handle: () => listResponse([]) },
  { method: "get", test: (url) => urlMatch(url, /\/api\/civic-dates\/range/), handle: () => listResponse([]) },
  { method: "get", test: (url) => urlMatch(url, /\/api\/civic-dates\/year\//), handle: () => listResponse([]) },
  { method: "get", test: (url) => urlMatch(url, /\/api\/civic-dates\/\d+$/), handle: () => singleResponse({ id: 1 }) },
  { method: "get", test: (url) => urlMatch(url, /\/api\/civic-dates$/), handle: () => listResponse([]) },

  // ── ENROLLMENT VALIDATE ──
  { method: "get", test: (url) => urlMatch(url, /\/api\/v1\/enrollments\/validate/), handle: () => singleResponse({ studentValid: true, institutionValid: true, classroomValid: true, studentName: "Liam García", institutionName: "I.E.I. Valle Grande", classroomName: "3 Años A", classroomCapacity: 20, validationMessage: "Todo correcto", valid: true }) },
];

// ── Adapter ───────────────────────────────────────────────────────────

export function mockAdapter(config) {
  const url = config.url || "";
  const method = (config.method || "get").toLowerCase();

  for (const h of handlers) {
    if (h.method === method && h.test(url)) {
      try {
        const data = h.handle(url, config.data);
        const response = {
          data,
          status: 200,
          statusText: "OK",
          headers: { "content-type": "application/json" },
          config,
        };
        return Promise.resolve(response);
      } catch (err) {
        const response = {
          data: { success: false, message: "Mock error: " + err.message, data: null },
          status: 500,
          statusText: "Internal Server Error",
          headers: {},
          config,
        };
        return Promise.resolve(response);
      }
    }
  }

  // Fallback: return empty success for unhandled endpoints
  const response = {
    data: { success: true, data: [], message: "Mock fallback - no handler" },
    status: 200,
    statusText: "OK",
    headers: {},
    config,
  };
  return Promise.resolve(response);
}
