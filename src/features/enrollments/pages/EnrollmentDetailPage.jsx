import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Edit, Trash2, CheckCircle, Clock, User, BookOpen, Building2, FileText, Calendar } from "lucide-react";
import { useEnrollments } from "../hooks/useEnrollments";
import { ExportEnrollmentDetailButton } from "../components/shared/EnrollmentReportButton";
import { DocumentViewer } from "../components/shared/DocumentViewer";
import {
  parseEnrollmentFromApi,
  ENROLLMENT_STATUS_LABELS,
  ENROLLMENT_TYPE_LABELS,
  calculateDocumentProgress,
} from "../models/enrollmentModel";
import Card from "@/shared/components/ui/Card";
import Badge from "@/shared/components/ui/Badge";
import Button from "@/shared/components/ui/Button";
import { alertConfirmAction } from "@/shared/components/feedback";

export default function EnrollmentDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { fetchById, deleteEnrollment, activateEnrollment, setPendingEnrollment } = useEnrollments();
  const [enrollment, setEnrollment] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isActivating, setIsActivating] = useState(false);
  const [isSettingPending, setIsSettingPending] = useState(false);

  useEffect(() => {
    loadEnrollment();
  }, [id]);

  const loadEnrollment = async () => {
    setIsLoading(true);
    try {
      const data = await fetchById(id);
      const parsedEnrollment = parseEnrollmentFromApi(data);
      setEnrollment(parsedEnrollment);
    } catch (error) {
      console.error("Error al cargar matrícula:", error);
      navigate("/secretaria/matriculas");
    } finally {
      setIsLoading(false);
    }
  };

  const handleEdit = () => {
    navigate(`/secretaria/matriculas/${id}/edit`);
  };

  const handleDelete = async () => {
    const result = await deleteEnrollment(id);
    if (result) {
      navigate("/secretaria/matriculas");
    }
  };

  const handleActivate = async () => {
    setIsActivating(true);
    try {
      const result = await activateEnrollment(id);
      if (result) loadEnrollment();
    } finally {
      setIsActivating(false);
    }
  };

  const handleSetPending = async () => {
    setIsSettingPending(true);
    try {
      const result = await setPendingEnrollment(id);
      if (result) loadEnrollment();
    } finally {
      setIsSettingPending(false);
    }
  };

  const handleBack = () => {
    navigate("/secretaria/matriculas");
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-primary-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Cargando matrícula...</p>
        </div>
      </div>
    );
  }

  if (!enrollment) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">No se encontró la matrícula</p>
          <Button variant="primary" onClick={handleBack} className="mt-4">
            Volver a la lista
          </Button>
        </div>
      </div>
    );
  }

  const documentProgress = calculateDocumentProgress(enrollment);

  return (
    <div className="min-h-screen bg-gray-50 pb-6">
      <div className="container mx-auto px-4 py-8">
        {/* Back button */}
        <button
          onClick={handleBack}
          className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6 transition-colors"
        >
          <ArrowLeft size={20} />
          Volver a la lista
        </button>

        {/* Header Card with Actions */}
        <Card className="mb-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-primary-100 rounded-xl flex-shrink-0">
                <FileText className="w-7 h-7 text-primary-600" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Detalles de Matrícula</h1>
                <div className="flex items-center gap-3 mt-1">
                  <p className="text-gray-500 text-sm">
                    Código: <span className="font-medium text-gray-700">{enrollment.enrollmentCode || enrollment.id}</span>
                  </p>
                  <Badge variant={getBadgeVariant(enrollment.enrollmentStatus)} size="md">
                    {ENROLLMENT_STATUS_LABELS[enrollment.enrollmentStatus]}
                  </Badge>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <ExportEnrollmentDetailButton
                enrollment={enrollment}
                student={enrollment.student}
                institution={enrollment.institution}
                classroom={enrollment.classroom}
                academicPeriod={enrollment.academicPeriod}
              />
              {enrollment.enrollmentStatus === "PENDING" && (
                <Button
                  variant="success"
                  size="sm"
                  icon={CheckCircle}
                  loading={isActivating}
                  onClick={async () => {
                    const result = await alertConfirmAction({
                      title: "Activar matrícula",
                      message: "¿Estás seguro de activar esta matrícula?",
                      confirmText: "Activar",
                      cancelText: "Cancelar",
                      icon: "warning",
                      confirmColor: "amber",
                    });
                    if (result.isConfirmed) handleActivate();
                  }}
                >
                  Activar
                </Button>
              )}
              {enrollment.enrollmentStatus === "INACTIVE" && (
                <Button
                  variant="secondary"
                  size="sm"
                  icon={Clock}
                  loading={isSettingPending}
                  onClick={async () => {
                    const result = await alertConfirmAction({
                      title: "Cambiar a pendiente",
                      message: "¿Estás seguro de cambiar esta matrícula a pendiente?",
                      confirmText: "Cambiar",
                      cancelText: "Cancelar",
                      icon: "warning",
                      confirmColor: "amber",
                    });
                    if (result.isConfirmed) handleSetPending();
                  }}
                >
                  Pendiente
                </Button>
              )}
              <Button variant="primary" size="sm" icon={Edit} onClick={handleEdit}>
                Editar
              </Button>
              {enrollment.enrollmentStatus !== "INACTIVE" && (
                <Button variant="danger" size="sm" icon={Trash2} onClick={handleDelete}>
                  Eliminar
                </Button>
              )}
            </div>
          </div>
        </Card>

        {/* Main grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left column - Main info */}
          <div className="lg:col-span-2 space-y-6">
            {/* Enrollment Info Card */}
            <Card>
              <Card.Header>
                <div className="flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-primary-600" />
                  <Card.Title>Información de Matrícula</Card.Title>
                </div>
              </Card.Header>
              <Card.Content>
                <dl className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <InfoField label="Estado" value={ENROLLMENT_STATUS_LABELS[enrollment.enrollmentStatus]} badge={getBadgeVariant(enrollment.enrollmentStatus)} />
                  <InfoField label="Tipo" value={ENROLLMENT_TYPE_LABELS[enrollment.enrollmentType]} />
                  <InfoField label="Fecha de Matrícula" value={enrollment.enrollmentDate ? new Date(enrollment.enrollmentDate).toLocaleDateString("es-PE") : "N/A"} />
                  <InfoField label="Código" value={enrollment.enrollmentCode || "Auto"} />
                </dl>
              </Card.Content>
            </Card>

            {/* Academic Info Card */}
            <Card>
              <Card.Header>
                <div className="flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-primary-600" />
                  <Card.Title>Información Académica</Card.Title>
                </div>
              </Card.Header>
              <Card.Content>
                <dl className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <InfoField label="Año Académico" value={enrollment.academicYear} />
                  <InfoField label="Período Académico" value={enrollment.academicPeriodId} />
                  <InfoField label="Turno" value={enrollment.shift} />
                  <InfoField label="Sección" value={enrollment.section} />
                  <InfoField label="Modalidad" value={enrollment.modality} />
                  <InfoField label="Grupo de Edad" value={enrollment.ageGroup} />
                </dl>
                {enrollment.observations && (
                  <div className="mt-4 pt-4 border-t border-gray-100">
                    <dt className="text-sm font-medium text-gray-500 mb-1">Observaciones</dt>
                    <dd className="text-sm text-gray-900 bg-gray-50 rounded-lg p-3">{enrollment.observations}</dd>
                  </div>
                )}
              </Card.Content>
            </Card>
          </div>

          {/* Right column - Sidebar */}
          <div className="space-y-6">
            {/* Student Card */}
            <Card>
              <Card.Header>
                <div className="flex items-center gap-2">
                  <User className="w-5 h-5 text-primary-600" />
                  <Card.Title>Estudiante</Card.Title>
                </div>
              </Card.Header>
              <Card.Content>
                <dl className="space-y-3">
                  {enrollment.studentFullName && (
                    <InfoField label="Nombre" value={enrollment.studentFullName} bold />
                  )}
                  {enrollment.studentDocumentNumber && (
                    <InfoField label="Documento" value={enrollment.studentDocumentNumber} />
                  )}
                  <InfoField label="Edad" value={enrollment.studentAge ? `${enrollment.studentAge} años` : "N/A"} />
                </dl>
              </Card.Content>
            </Card>

            {/* Institution Card */}
            <Card>
              <Card.Header>
                <div className="flex items-center gap-2">
                  <Building2 className="w-5 h-5 text-primary-600" />
                  <Card.Title>Institución y Aula</Card.Title>
                </div>
              </Card.Header>
              <Card.Content>
                <dl className="space-y-3">
                  {enrollment.institutionName && (
                    <InfoField label="Institución" value={enrollment.institutionName} bold />
                  )}
                  {enrollment.institutionCode && (
                    <InfoField label="Código" value={enrollment.institutionCode} />
                  )}
                  {enrollment.classroomName && (
                    <InfoField label="Aula" value={enrollment.classroomName} bold />
                  )}
                  {enrollment.classroomGrade && (
                    <InfoField label="Grado" value={enrollment.classroomGrade} />
                  )}
                </dl>
              </Card.Content>
            </Card>

            {/* Document Progress Card */}
            <Card>
              <Card.Header>
                <div className="flex items-center gap-2">
                  <FileText className="w-5 h-5 text-primary-600" />
                  <Card.Title>Resumen de Documentos</Card.Title>
                </div>
              </Card.Header>
              <Card.Content>
                <div className="mb-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-700">
                      {documentProgress.completed} de {documentProgress.total}
                    </span>
                    <Badge variant={documentProgress.percentage === 100 ? "success" : documentProgress.percentage >= 70 ? "warning" : "danger"} size="sm">
                      {documentProgress.percentage}%
                    </Badge>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2.5">
                    <div
                      className={`h-2.5 rounded-full transition-all ${
                        documentProgress.percentage === 100 ? "bg-green-500" : documentProgress.percentage >= 70 ? "bg-yellow-500" : "bg-red-500"
                      }`}
                      style={{ width: `${documentProgress.percentage}%` }}
                    />
                  </div>
                </div>
                <p className="text-xs text-gray-500">
                  Ver detalles completos de documentos abajo
                </p>
              </Card.Content>
            </Card>
          </div>
        </div>

        {/* Documents Section */}
        <Card className="mt-6">
          <Card.Header>
            <div className="flex items-center gap-2">
              <FileText className="w-5 h-5 text-primary-600" />
              <Card.Title>Documentos de Matrícula</Card.Title>
            </div>
          </Card.Header>
          <Card.Content>
            <DocumentViewer enrollment={enrollment} />
          </Card.Content>
        </Card>
      </div>
    </div>
  );
}

function InfoField({ label, value, bold = false, badge }) {
  return (
    <div>
      <dt className="text-sm font-medium text-gray-500">{label}</dt>
      <dd className="mt-0.5">
        {badge ? (
          <Badge variant={badge} size="sm">{value}</Badge>
        ) : (
          <span className={`text-sm ${bold ? "font-semibold" : ""} text-gray-900`}>
            {value || <span className="text-gray-400">—</span>}
          </span>
        )}
      </dd>
    </div>
  );
}

function getBadgeVariant(status) {
  const variants = {
    ACTIVE: "success",
    INACTIVE: "gray",
    PENDING: "warning",
    CANCELLED: "danger",
  };
  return variants[status] || "gray";
}
