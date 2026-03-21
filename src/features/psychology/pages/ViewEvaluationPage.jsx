import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { FileText, ArrowLeft, Edit, Trash2, Calendar, User, Building, School } from "lucide-react";
import { useAuth } from "../../../core/auth/AuthContext";
import { usePsychology } from "../hooks/usePsychology";
import { formatDateToSpanish } from "../utils/dateFormatter";

function Card({ children, className = "" }) {
     return (
          <div className={`bg-white rounded-lg shadow-sm border border-gray-200 ${className}`}>
               {children}
          </div>
     );
}

function Badge({ variant = "info", children, className = "" }) {
     const variants = {
          info: "bg-blue-100 text-blue-800",
          warning: "bg-yellow-100 text-yellow-800",
          success: "bg-green-100 text-green-800",
          purple: "bg-purple-100 text-purple-800",
          orange: "bg-orange-100 text-orange-800",
          cyan: "bg-cyan-100 text-cyan-800",
     };

     return (
          <span className={`px-3 py-1 text-sm font-medium rounded-full ${variants[variant]} ${className}`}>
               {children}
          </span>
     );
}

function getEvaluationTypeVariant(type) {
     const variants = {
          "INICIAL": "info",
          "SEGUIMIENTO": "cyan",
          "ESPECIAL": "purple",
          "DERIVACION": "orange",
     };
     return variants[type] || "info";
}

function InfoSection({ title, children }) {
     return (
          <div className="mb-6">
               <h3 className="text-sm font-semibold text-gray-700 mb-3 uppercase tracking-wide">
                    {title}
               </h3>
               {children}
          </div>
     );
}

function InfoField({ label, value, icon: Icon }) {
     return (
          <div className="mb-4">
               <div className="flex items-center gap-2 mb-1">
                    {Icon && <Icon className="w-4 h-4 text-gray-400" />}
                    <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                         {label}
                    </label>
               </div>
               <div className="text-sm text-gray-900">
                    {value || <span className="text-gray-400 italic">No especificado</span>}
               </div>
          </div>
     );
}

function DevelopmentCard({ title, description, status }) {
     const statusColors = {
          "En Proceso": "warning",
          "Adecuado": "success",
          "Requiere Atención": "orange",
     };

     return (
          <Card className="p-4">
               <div className="flex items-start justify-between mb-2">
                    <h4 className="font-semibold text-gray-900">{title}</h4>
                    {status && (
                         <Badge variant={statusColors[status] || "info"} className="text-xs">
                              {status}
                         </Badge>
                    )}
               </div>
               <p className="text-sm text-gray-600 leading-relaxed">
                    {description || <span className="text-gray-400 italic">Sin información registrada</span>}
               </p>
          </Card>
     );
}

export default function ViewEvaluationPage() {
     const { id } = useParams();
     const navigate = useNavigate();
     const { user } = useAuth();
     const { fetchById, deleteEvaluation } = usePsychology(user);
     const [evaluation, setEvaluation] = useState(null);
     const [loading, setLoading] = useState(true);

     useEffect(() => {
          loadEvaluation();
     }, [id]);

     async function loadEvaluation() {
          setLoading(true);
          try {
               const data = await fetchById(id);
               if (data) {
                    setEvaluation(data);
               } else {
                    navigate("/psicologo/evaluaciones");
               }
          } catch (error) {
               console.error("Error loading evaluation:", error);
               navigate("/psicologo/evaluaciones");
          } finally {
               setLoading(false);
          }
     }

     function handleEdit() {
          navigate(`/psicologo/evaluaciones/edit/${id}`);
     }

     async function handleDelete() {
          await deleteEvaluation(id);
          navigate("/psicologo/evaluaciones");
     }

     function handleBack() {
          navigate("/psicologo/evaluaciones");
     }

     if (loading) {
          return (
               <div className="flex items-center justify-center min-h-screen">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
               </div>
          );
     }

     if (!evaluation) {
          return null;
     }

     return (
          <div className="min-h-screen bg-gray-50 p-6">
               <div className="max-w-7xl mx-auto">
                    {/* Breadcrumb */}
                    <div className="flex items-center gap-2 text-sm text-gray-600 mb-4">
                         <button onClick={handleBack} className="hover:text-primary-600">
                              Evaluaciones
                         </button>
                         <span>/</span>
                         <span className="text-gray-900 font-medium">Detalle</span>
                    </div>

                    {/* Header */}
                    <Card className="p-6 mb-6">
                         <div className="flex items-start justify-between">
                              <div className="flex items-start gap-4">
                                   <div className="p-3 bg-blue-100 rounded-xl">
                                        <FileText className="w-8 h-8 text-blue-600" />
                                   </div>
                                   <div>
                                        <h1 className="text-2xl font-bold text-gray-900 mb-2">
                                             Evaluación Psicológica
                                        </h1>
                                        <p className="text-gray-600 mb-3">
                                             {evaluation.studentName || "Estudiante no encontrado"}
                                        </p>
                                        <div className="flex items-center gap-3">
                                             <Badge variant={getEvaluationTypeVariant(evaluation.evaluationType)}>
                                                  {evaluation.evaluationType}
                                             </Badge>
                                             <Badge variant="success">Activa</Badge>
                                             {evaluation.sessionNumber && (
                                                  <span className="text-sm text-gray-500">
                                                       Sesión #{evaluation.sessionNumber}
                                                  </span>
                                             )}
                                        </div>
                                   </div>
                              </div>
                              <div className="flex items-center gap-2">
                                   <button
                                        onClick={handleEdit}
                                        className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                                   >
                                        <Edit className="w-4 h-4" />
                                        Editar
                                   </button>
                                   <button
                                        onClick={handleDelete}
                                        className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                                   >
                                        <Trash2 className="w-4 h-4" />
                                        Desactivar
                                   </button>
                                   <button
                                        onClick={handleBack}
                                        className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
                                   >
                                        <ArrowLeft className="w-4 h-4" />
                                        Volver
                                   </button>
                              </div>
                         </div>
                    </Card>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                         {/* Columna Principal */}
                         <div className="lg:col-span-2 space-y-6">
                              {/* Información del Estudiante */}
                              <Card className="p-6">
                                   <InfoSection title="Información del Estudiante">
                                        <div className="grid grid-cols-2 gap-4">
                                             <InfoField
                                                  label="Estudiante"
                                                  value={evaluation.studentName}
                                                  icon={User}
                                             />
                                             <InfoField
                                                  label="Aula"
                                                  value={evaluation.classroomName}
                                                  icon={School}
                                             />
                                             <InfoField
                                                  label="Institución"
                                                  value={evaluation.institutionName}
                                                  icon={Building}
                                             />
                                             <InfoField
                                                  label="Año Académico"
                                                  value={evaluation.academicYear}
                                             />
                                        </div>
                                   </InfoSection>
                              </Card>

                              {/* Áreas de Desarrollo */}
                              <Card className="p-6">
                                   <InfoSection title="Áreas de Desarrollo">
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                             <DevelopmentCard
                                                  title="Desarrollo Emocional"
                                                  description={evaluation.emotionalDevelopment}
                                                  status="En Proceso"
                                             />
                                             <DevelopmentCard
                                                  title="Desarrollo Social"
                                                  description={evaluation.socialDevelopment}
                                                  status="En Proceso"
                                             />
                                             <DevelopmentCard
                                                  title="Desarrollo Cognitivo"
                                                  description={evaluation.cognitiveDevelopment}
                                                  status="En Proceso"
                                             />
                                             <DevelopmentCard
                                                  title="Desarrollo Motor"
                                                  description={evaluation.motorDevelopment}
                                                  status="En Proceso"
                                             />
                                        </div>
                                   </InfoSection>
                              </Card>

                              {/* Observaciones */}
                              <Card className="p-6">
                                   <InfoSection title="Observaciones">
                                        <div className="bg-gray-50 rounded-lg p-4">
                                             <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
                                                  {evaluation.observations || (
                                                       <span className="text-gray-400 italic">
                                                            No hay observaciones registradas
                                                       </span>
                                                  )}
                                             </p>
                                        </div>
                                   </InfoSection>
                              </Card>

                              {/* Recomendaciones */}
                              <Card className="p-6">
                                   <InfoSection title="Recomendaciones">
                                        <div className="bg-blue-50 rounded-lg p-4 border-l-4 border-blue-600">
                                             <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
                                                  {evaluation.recommendations || (
                                                       <span className="text-gray-400 italic">
                                                            No hay recomendaciones registradas
                                                       </span>
                                                  )}
                                             </p>
                                        </div>
                                   </InfoSection>
                              </Card>
                         </div>

                         {/* Columna Lateral */}
                         <div className="space-y-6">
                              {/* Detalles de Evaluación */}
                              <Card className="p-6">
                                   <InfoSection title="Detalles de Evaluación">
                                        <InfoField
                                             label="Fecha de Evaluación"
                                             value={formatDateToSpanish(evaluation.evaluationDate)}
                                             icon={Calendar}
                                        />
                                        <InfoField
                                             label="Evaluador"
                                             value={evaluation.evaluatorName}
                                             icon={User}
                                        />
                                        <InfoField
                                             label="Motivo"
                                             value={evaluation.evaluationReason}
                                        />
                                   </InfoSection>
                              </Card>

                              {/* Seguimiento */}
                              <Card className="p-6">
                                   <InfoSection title="Seguimiento">
                                        <div className="mb-4">
                                             <label className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2 block">
                                                  Requiere Seguimiento
                                             </label>
                                             <Badge variant={evaluation.requiresFollowUp ? "warning" : "success"}>
                                                  {evaluation.requiresFollowUp ? "Sí" : "No"}
                                             </Badge>
                                        </div>
                                        {evaluation.requiresFollowUp && (
                                             <InfoField
                                                  label="Frecuencia"
                                                  value={evaluation.followUpFrequency}
                                             />
                                        )}
                                   </InfoSection>
                              </Card>

                              {/* Información de Registro */}
                              <Card className="p-6">
                                   <InfoSection title="Información de Registro">
                                        {evaluation.createdAt && (
                                             <InfoField
                                                  label="Fecha de Creación"
                                                  value={formatDateToSpanish(evaluation.createdAt)}
                                             />
                                        )}
                                        {evaluation.updatedAt && (
                                             <InfoField
                                                  label="Última Actualización"
                                                  value={formatDateToSpanish(evaluation.updatedAt)}
                                             />
                                        )}
                                   </InfoSection>
                              </Card>
                         </div>
                    </div>
               </div>
          </div>
     );
}
