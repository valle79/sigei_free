import jsPDF from "jspdf";

/**
 * Servicio de exportación PDF para matrículas
 * Genera documentos PDF con diseño profesional
 */

const COLORS = {
  primary: [37, 99, 235],
  secondary: [71, 85, 105],
  success: [34, 197, 94],
  danger: [239, 68, 68],
  gray: [107, 114, 128],
  lightGray: [249, 250, 251],
  borderGray: [229, 231, 235],
  textGray: [55, 65, 81],
  white: [255, 255, 255],
  black: [0, 0, 0],
};

export const pdfExportService = {
  /**
   * Exporta un enrollment individual a PDF
   * @param {Object} enrollment - Datos del enrollment
   * @returns {Promise<void>}
   */
  exportEnrollment: async (enrollment) => {
    const doc = new jsPDF("p", "mm", "a4");
    const pageWidth = doc.internal.pageSize.width;
    const pageHeight = doc.internal.pageSize.height;

    let yPosition = 15;

    // Encabezado
    yPosition = addHeader(doc, pageWidth, yPosition, enrollment);

    // Información de matrícula
    yPosition = addEnrollmentInfo(doc, pageWidth, yPosition, enrollment);

    // Información del estudiante
    yPosition = addStudentInfo(doc, pageWidth, yPosition, enrollment);

    // Información académica
    yPosition = addAcademicInfo(doc, pageWidth, yPosition, enrollment);

    // Documentos
    yPosition = addDocumentsInfo(doc, pageWidth, yPosition, enrollment);

    // Pie de página
    addFooter(doc, pageWidth, pageHeight);

    // Descargar
    const fileName = `Matricula_${enrollment.studentId}_${enrollment.academicYear}.pdf`;
    doc.save(fileName);
  },

  /**
   * Exporta una lista de enrollments a PDF
   * @param {Array} enrollments - Array de enrollments
   * @returns {Promise<void>}
   */
  exportEnrollmentList: async (enrollments) => {
    const doc = new jsPDF("p", "mm", "a4");
    const pageWidth = doc.internal.pageSize.width;
    const pageHeight = doc.internal.pageSize.height;

    for (let i = 0; i < enrollments.length; i++) {
      if (i > 0) {
        doc.addPage();
      }

      let yPosition = 15;
      const enrollment = enrollments[i];

      yPosition = addHeader(doc, pageWidth, yPosition, enrollment);
      yPosition = addEnrollmentInfo(doc, pageWidth, yPosition, enrollment);
      yPosition = addStudentInfo(doc, pageWidth, yPosition, enrollment);
      yPosition = addAcademicInfo(doc, pageWidth, yPosition, enrollment);
      yPosition = addDocumentsInfo(doc, pageWidth, yPosition, enrollment);
      addFooter(doc, pageWidth, pageHeight);
    }

    const fileName = `Matriculas_${enrollments[0]?.academicYear || "Lista"}_${new Date().toISOString().split("T")[0]}.pdf`;
    doc.save(fileName);
  },

  /**
   * Exporta un reporte de período académico a PDF
   * @param {Object} period - Datos del período académico
   * @param {Array} enrollments - Enrollments del período
   * @returns {Promise<void>}
   */
  exportAcademicPeriodReport: async (period, enrollments = []) => {
    const doc = new jsPDF("p", "mm", "a4");
    const pageWidth = doc.internal.pageSize.width;

    let yPosition = 20;

    // Título del reporte
    doc.setTextColor(...COLORS.primary);
    doc.setFontSize(18);
    doc.setFont("helvetica", "bold");
    doc.text("REPORTE DE PERÍODO ACADÉMICO", pageWidth / 2, yPosition, { align: "center" });

    yPosition += 10;

    // Información del período
    doc.setTextColor(...COLORS.textGray);
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text(`Período: ${period.periodName}`, 20, yPosition);
    yPosition += 6;
    doc.text(`Año Académico: ${period.academicYear}`, 20, yPosition);
    yPosition += 6;
    doc.text(`Estado: ${getStatusText(period.status)}`, 20, yPosition);
    yPosition += 6;
    doc.text(`Fecha Inicio: ${formatDate(period.startDate)}`, 20, yPosition);
    yPosition += 6;
    doc.text(`Fecha Fin: ${formatDate(period.endDate)}`, 20, yPosition);
    yPosition += 10;

    // Estadísticas
    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.text("Estadísticas de Matrículas", 20, yPosition);
    yPosition += 8;

    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text(`Total de Matrículas: ${enrollments.length}`, 20, yPosition);
    yPosition += 6;

    const activeCount = enrollments.filter((e) => e.enrollmentStatus === "ACTIVE").length;
    doc.text(`Matrículas Activas: ${activeCount}`, 20, yPosition);
    yPosition += 6;

    const pendingCount = enrollments.filter((e) => e.enrollmentStatus === "PENDING").length;
    doc.text(`Matrículas Pendientes: ${pendingCount}`, 20, yPosition);

    // Descargar
    const fileName = `Reporte_Periodo_${period.academicYear}_${new Date().toISOString().split("T")[0]}.pdf`;
    doc.save(fileName);
  },
};

// ========================================
// FUNCIONES AUXILIARES
// ========================================

function addHeader(doc, pageWidth, yPosition, enrollment) {
  // Logo placeholder
  doc.setDrawColor(...COLORS.borderGray);
  doc.setLineWidth(0.5);
  doc.rect(20, yPosition, 25, 20, "S");

  doc.setTextColor(...COLORS.gray);
  doc.setFontSize(6);
  doc.text("LOGO", 27, yPosition + 8, { align: "center" });
  doc.text("COLEGIO", 27, yPosition + 12, { align: "center" });

  // Información institucional
  doc.setTextColor(...COLORS.textGray);
  doc.setFontSize(8);
  doc.setFont("helvetica", "bold");
  doc.text(`Institución: ${enrollment.institutionId}`, pageWidth - 20, yPosition + 5, { align: "right" });
  doc.setFont("helvetica", "normal");
  doc.text(`Año Académico: ${enrollment.academicYear}`, pageWidth - 20, yPosition + 10, { align: "right" });
  doc.text(`Fecha: ${new Date().toLocaleDateString("es-PE")}`, pageWidth - 20, yPosition + 15, { align: "right" });

  yPosition += 25;

  // Línea separadora
  doc.setDrawColor(...COLORS.primary);
  doc.setLineWidth(2);
  doc.line(20, yPosition, pageWidth - 20, yPosition);

  yPosition += 8;

  // Título
  doc.setTextColor(...COLORS.primary);
  doc.setFontSize(18);
  doc.setFont("helvetica", "bold");
  doc.text("CERTIFICADO DE MATRÍCULA", pageWidth / 2, yPosition, { align: "center" });

  yPosition += 6;

  doc.setTextColor(...COLORS.gray);
  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.text("Sistema de Gestión Educativa", pageWidth / 2, yPosition, { align: "center" });

  yPosition += 10;

  doc.setDrawColor(...COLORS.borderGray);
  doc.setLineWidth(0.5);
  doc.line(50, yPosition, pageWidth - 50, yPosition);

  return yPosition + 8;
}

function addEnrollmentInfo(doc, pageWidth, yPosition, enrollment) {
  addSectionTitle(doc, 20, yPosition, "INFORMACIÓN DE MATRÍCULA");
  yPosition += 8;

  const leftData = [
    ["ID:", enrollment.id || "No asignado"],
    ["Código:", enrollment.enrollmentCode || "Auto"],
    ["Fecha:", formatDate(enrollment.enrollmentDate)],
  ];

  const rightData = [
    ["Estado:", getStatusText(enrollment.enrollmentStatus)],
    ["Tipo:", enrollment.enrollmentType === "NUEVA" ? "Nueva" : "Reinscripción"],
    ["Modalidad:", enrollment.modality || "N/A"],
  ];

  leftData.forEach((row, index) => {
    addDataRow(doc, 25, yPosition + index * 6, row[0], row[1]);
  });

  rightData.forEach((row, index) => {
    addDataRow(doc, pageWidth / 2 + 10, yPosition + index * 6, row[0], row[1]);
  });

  return yPosition + 20;
}

function addStudentInfo(doc, pageWidth, yPosition, enrollment) {
  addSectionTitle(doc, 20, yPosition, "INFORMACIÓN DEL ESTUDIANTE");
  yPosition += 8;

  const leftData = [
    ["ID Estudiante:", enrollment.studentId],
    ["Edad:", `${enrollment.studentAge || "N/A"} años`],
  ];

  const rightData = [
    ["Grupo Edad:", enrollment.ageGroup || "N/A"],
    ["Nivel:", enrollment.educationalLevel || "INICIAL"],
  ];

  leftData.forEach((row, index) => {
    addDataRow(doc, 25, yPosition + index * 6, row[0], row[1]);
  });

  rightData.forEach((row, index) => {
    addDataRow(doc, pageWidth / 2 + 10, yPosition + index * 6, row[0], row[1]);
  });

  return yPosition + 15;
}

function addAcademicInfo(doc, pageWidth, yPosition, enrollment) {
  addSectionTitle(doc, 20, yPosition, "INFORMACIÓN ACADÉMICA");
  yPosition += 8;

  const leftData = [
    ["Año:", enrollment.academicYear],
    ["Período:", enrollment.academicPeriodId || "N/A"],
    ["Aula:", enrollment.classroomId],
  ];

  const rightData = [
    ["Turno:", enrollment.shift || "N/A"],
    ["Sección:", enrollment.section || "N/A"],
    ["Modalidad:", enrollment.modality || "N/A"],
  ];

  leftData.forEach((row, index) => {
    addDataRow(doc, 25, yPosition + index * 6, row[0], row[1]);
  });

  rightData.forEach((row, index) => {
    addDataRow(doc, pageWidth / 2 + 10, yPosition + index * 6, row[0], row[1]);
  });

  yPosition += 20;

  if (enrollment.observations) {
    addDataRow(doc, 25, yPosition, "Observaciones:", enrollment.observations);
    yPosition += 6;
  }

  return yPosition + 8;
}

function addDocumentsInfo(doc, pageWidth, yPosition, enrollment) {
  const documents = [
    { key: "birthCertificate", label: "Cert. Nacimiento", required: true },
    { key: "studentDni", label: "DNI Estudiante", required: true },
    { key: "guardianDni", label: "DNI Apoderado", required: true },
    { key: "vaccinationCard", label: "Carné Vacunas", required: true },
    { key: "utilityBill", label: "Recibo Servicios", required: true },
    { key: "studentPhoto", label: "Foto Estudiante", required: true },
    { key: "healthRecord", label: "Ficha Salud", required: true },
    { key: "signedEnrollmentForm", label: "Form. Firmado", required: true },
    { key: "dniVerification", label: "Verif. DNI", required: true },
  ];

  const totalDocs = documents.length;
  const deliveredDocs = documents.filter((doc) => enrollment[doc.key] === true).length;
  const progress = Math.round((deliveredDocs / totalDocs) * 100);

  addSectionTitle(doc, 20, yPosition, "DOCUMENTOS REQUERIDOS");
  yPosition += 8;

  // Progreso
  doc.setTextColor(...COLORS.textGray);
  doc.setFontSize(8);
  doc.text(`Progreso: ${deliveredDocs}/${totalDocs} (${progress}%)`, 25, yPosition);
  yPosition += 8;

  // Lista de documentos
  const midPoint = Math.ceil(documents.length / 2);
  const leftDocs = documents.slice(0, midPoint);
  const rightDocs = documents.slice(midPoint);

  leftDocs.forEach((docItem, index) => {
    const isDelivered = enrollment[docItem.key] === true;
    addDocumentRow(doc, 25, yPosition + index * 5, docItem.label, isDelivered);
  });

  rightDocs.forEach((docItem, index) => {
    const isDelivered = enrollment[docItem.key] === true;
    addDocumentRow(doc, pageWidth / 2 + 10, yPosition + index * 5, docItem.label, isDelivered);
  });

  return yPosition + midPoint * 5 + 5;
}

function addFooter(doc, pageWidth, pageHeight) {
  const footerY = pageHeight - 20;

  doc.setFillColor(...COLORS.lightGray);
  doc.rect(0, footerY - 5, pageWidth, 15, "F");

  doc.setDrawColor(...COLORS.primary);
  doc.setLineWidth(1);
  doc.line(0, footerY - 5, pageWidth, footerY - 5);

  doc.setTextColor(...COLORS.textGray);
  doc.setFontSize(7);
  doc.setFont("helvetica", "normal");

  const currentDate = new Date().toLocaleDateString("es-PE");
  const currentTime = new Date().toLocaleTimeString("es-PE", { hour: "2-digit", minute: "2-digit" });

  doc.text(`${currentDate} a las ${currentTime}`, 20, footerY);
  doc.text("Sistema de Gestión Educativa", pageWidth - 20, footerY, { align: "right" });
  doc.setFont("helvetica", "bold");
  doc.text("Certificado Oficial de Matrícula", pageWidth / 2, footerY, { align: "center" });
}

function addSectionTitle(doc, x, y, title) {
  doc.setFillColor(...COLORS.lightGray);
  doc.rect(x - 2, y - 3, 120, 8, "F");

  doc.setTextColor(...COLORS.primary);
  doc.setFontSize(11);
  doc.setFont("helvetica", "bold");
  doc.text(title, x, y + 1);

  doc.setDrawColor(...COLORS.primary);
  doc.setLineWidth(1);
  doc.line(x, y + 3, x + 60, y + 3);
}

function addDataRow(doc, x, y, label, value) {
  doc.setFillColor(...COLORS.primary);
  doc.circle(x - 1, y - 1, 0.5, "F");

  doc.setTextColor(...COLORS.secondary);
  doc.setFontSize(8);
  doc.setFont("helvetica", "bold");
  doc.text(label, x + 2, y);

  doc.setTextColor(...COLORS.black);
  doc.setFontSize(8);
  doc.setFont("helvetica", "normal");
  const truncatedValue = value && value.length > 28 ? value.substring(0, 25) + "..." : value || "N/A";
  doc.text(truncatedValue, x + 30, y);
}

function addDocumentRow(doc, x, y, label, delivered) {
  const statusColor = delivered ? COLORS.success : COLORS.danger;
  const status = delivered ? "✓" : "✗";

  doc.setTextColor(...statusColor);
  doc.setFontSize(7);
  doc.setFont("helvetica", "bold");
  doc.text(status, x, y);

  doc.setTextColor(...COLORS.textGray);
  doc.setFontSize(7);
  doc.setFont("helvetica", "normal");
  doc.text(label, x + 4, y);
}

function getStatusText(status) {
  const statusMap = {
    ACTIVE: "Activa",
    INACTIVE: "Inactiva",
    PENDING: "Pendiente",
    CANCELLED: "Cancelada",
  };
  return statusMap[status] || status;
}

function formatDate(dateString) {
  if (!dateString) return "N/A";
  try {
    return new Date(dateString).toLocaleDateString("es-PE");
  } catch {
    return "N/A";
  }
}
