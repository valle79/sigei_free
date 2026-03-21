import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, User, Brain, MessageSquare, CheckCircle, FileText, Calendar, Building2 } from "lucide-react";
import { useAuth } from "../../../core/auth/AuthContext";
import { usePsychology } from "../hooks/usePsychology";
import { formatEvaluationForApi, EVALUATION_TYPES } from "../models/psychologyModel";
import { alertWarning, alertError } from "../../../shared/components/feedback/SweetAlertService";
import Swal from "sweetalert2";
import { getEvaluatorName, getEvaluatorId } from "../utils/evaluatorHelper";

function StepIndicator({ currentStep, steps }) {
     return (
          <div className="space-y-2">
               {steps.map((step, index) => {
                    const stepNumber = index + 1;
                    const isActive = stepNumber === currentStep;
                    const isCompleted = stepNumber < currentStep;
                    const Icon = step.icon;
                    
                    return (
                         <div key={stepNumber} className={`relative flex items-start gap-3 p-3 rounded-lg transition-all duration-300 ${
                              isActive ? "bg-gradient-to-r from-blue-50 to-indigo-50 border-l-4 border-blue-600 shadow-sm" : 
                              isCompleted ? "bg-green-50/50" : "bg-white"
                         }`}>
                              <div className={`flex items-center justify-center w-10 h-10 rounded-lg flex-shrink-0 transition-all duration-300 ${
                                   isActive ? "bg-gradient-to-br from-blue-600 to-blue-700 text-white shadow-md shadow-blue-200" : 
                                   isCompleted ? "bg-gradient-to-br from-green-500 to-green-600 text-white shadow-sm" : 
                                   "bg-gray-100 text-gray-400"
                              }`}>
                                   {isCompleted ? <CheckCircle className="w-5 h-5" /> : <Icon className="w-5 h-5" />}
                              </div>
                              <div className="flex-1 min-w-0 pt-0.5">
                                   <div className={`text-xs font-bold tracking-wide ${
                                        isActive ? "text-blue-900" : isCompleted ? "text-green-800" : "text-gray-500"
                                   }`}>
                                        {step.title}
                                   </div>
                                   <div className={`text-xs mt-0.5 font-medium ${
                                        isActive ? "text-blue-600" : isCompleted ? "text-green-600" : "text-gray-400"
                                   }`}>
                                        {isCompleted ? "✓ Completado" : isActive ? "En progreso..." : "Pendiente"}
                                   </div>
                              </div>
                         </div>
                    );
               })}
               <div className="mt-6 pt-4 border-t border-gray-200">
                    <div className="flex items-center justify-between text-xs mb-2">
                         <span className="text-gray-700 font-semibold">Progreso General</span>
                         <span className="text-blue-700 font-bold text-base">{Math.round(((currentStep - 1) / (steps.length - 1)) * 100)}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2.5 shadow-inner">
                         <div 
                              className="bg-gradient-to-r from-blue-500 via-blue-600 to-indigo-600 h-2.5 rounded-full transition-all duration-700 ease-out shadow-sm"
                              style={{ width: `${((currentStep - 1) / (steps.length - 1)) * 100}%` }}
                         ></div>
                    </div>
                    <p className="text-xs text-gray-500 mt-2 text-center">
                         Paso {currentStep} de {steps.length}
                    </p>
               </div>
          </div>
     );
}

export default function EditEvaluationPage() {
     const { id } = useParams();
     const { user } = useAuth();
     const navigate = useNavigate();
     const { students, institutions, classrooms, users, updateEvaluation, fetchById, fetchStudents, fetchInstitutions, fetchClassrooms, fetchUsers } = usePsychology();
     const [currentStep, setCurrentStep] = useState(1);
     const [selectedReasonType, setSelectedReasonType] = useState("");
     const [formData, setFormData] = useState(null);
     const [loading, setLoading] = useState(true);
     const [saving, setSaving] = useState(false);
     
     // Casos comunes de evaluación
     const commonReasons = [
          "Evaluación inicial de ingreso",
          "Dificultades de aprendizaje",
          "Problemas de conducta en el aula",
          "Dificultades de adaptación social",
          "Bajo rendimiento académico",
          "Problemas emocionales o ansiedad",
          "Otros (especificar)"
     ];
     
     // Calcular fechas límite (zona horaria de Perú: UTC-5)
     const getPeruDate = () => {
          const now = new Date();
          const peruTime = new Date(now.toLocaleString("en-US", { timeZone: "America/Lima" }));
          return peruTime;
     };
     
     const getDateString = (date) => {
          const year = date.getFullYear();
          const month = String(date.getMonth() + 1).padStart(2, '0');
          const day = String(date.getDate()).padStart(2, '0');
          return `${year}-${month}-${day}`;
     };
     
     const today = getPeruDate();
     const minDate = new Date(today);
     minDate.setDate(minDate.getDate() - 3);
     const maxDate = new Date(today);
     maxDate.setDate(maxDate.getDate() + 7);

     const steps = [
          { title: "Información Básica", icon: User },
          { title: "Desarrollo", icon: Brain },
          { title: "Observaciones", icon: MessageSquare },
     ];

     // Load evaluation data
     useEffect(() => {
          async function loadEvaluation() {
               setLoading(true);
               try {
                    const data = await fetchById(id);
                    if (data) {
                         // Si evaluatorName es null/vacío/placeholder, autocompletar con el usuario actual
                         const invalidNames = ["evaluator not found", "sin evaluador", ""];
                         const nameIsInvalid = !data.evaluatorName || invalidNames.includes(data.evaluatorName.toLowerCase().trim());
                         if (nameIsInvalid && user) {
                              data.evaluatorName = getEvaluatorName(user);
                         }
                         if (!data.evaluatedBy && user) {
                              data.evaluatedBy = getEvaluatorId(user);
                         }
                         setFormData(data);
                         // Set selectedReasonType based on loaded data
                         const matchingReason = commonReasons.find(r => r === data.evaluationReason);
                         if (matchingReason) {
                              setSelectedReasonType(matchingReason);
                         } else if (data.evaluationReason) {
                              setSelectedReasonType("Otros (especificar)");
                         }
                    } else {
                         alertError("No se pudo cargar la evaluación", "Error");
                         navigate("/psicologo/evaluaciones");
                    }
               } catch (error) {
                    console.error("Error loading evaluation:", error);
                    alertError("Error al cargar la evaluación", "Error");
                    navigate("/psicologo/evaluaciones");
               } finally {
                    setLoading(false);
               }
          }
          
          if (id) {
               loadEvaluation();
          }
     }, [id, fetchById]);

     useEffect(() => {
          fetchStudents();
          fetchInstitutions();
          fetchClassrooms();
          fetchUsers();
     }, [fetchStudents, fetchInstitutions, fetchClassrooms, fetchUsers]);

     function handleChange(field, value) {
          // For text fields, prevent leading spaces
          if (typeof value === 'string' && (field === 'evaluationReason' || field === 'observations' || field === 'recommendations')) {
               // If the field is empty and user types a space, ignore it
               if (value.length > 0 && value[0] === ' ') {
                    value = value.trimStart();
               }
          }
          setFormData(prev => ({ ...prev, [field]: value }));
     }

     function validateStep1() {
          const requiredFields = [
               formData.studentId,
               formData.classroomId,
               formData.institutionId,
               formData.evaluationDate,
               formData.evaluationType,
               selectedReasonType
          ];
          
          // Check if all required fields are filled
          if (!requiredFields.every(field => field)) {
               alertWarning("Por favor, complete todos los campos obligatorios antes de continuar.", "Campos incompletos");
               return false;
          }
          
          // If "Otros" is selected, validate custom reason has at least 10 characters (excluding ALL whitespace)
          if (selectedReasonType === "Otros (especificar)") {
               const reasonWithoutSpaces = formData.evaluationReason.replace(/\s/g, '');
               if (!reasonWithoutSpaces || reasonWithoutSpaces.length < 10) {
                    alertWarning("El motivo de evaluación debe tener al menos 10 caracteres (sin contar espacios).", "Motivo incompleto");
                    return false;
               }
          }
          
          return true;
     }

     function validateStep3() {
          // Validate observations (minimum 10 characters excluding ALL whitespace)
          const observationsWithoutSpaces = formData.observations.replace(/\s/g, '');
          if (!observationsWithoutSpaces || observationsWithoutSpaces.length < 10) {
               alertWarning("Las observaciones deben tener al menos 10 caracteres (sin contar espacios).", "Observaciones incompletas");
               return false;
          }
          
          // Validate recommendations (minimum 10 characters excluding ALL whitespace)
          const recommendationsWithoutSpaces = formData.recommendations.replace(/\s/g, '');
          if (!recommendationsWithoutSpaces || recommendationsWithoutSpaces.length < 10) {
               alertWarning("Las recomendaciones deben tener al menos 10 caracteres (sin contar espacios).", "Recomendaciones incompletas");
               return false;
          }
          
          // If follow-up is required, validate frequency is selected
          if (formData.requiresFollowUp && !formData.followUpFrequency) {
               alertWarning("Por favor, seleccione la frecuencia de seguimiento.", "Frecuencia de seguimiento requerida");
               return false;
          }
          
          return true;
     }

     async function handleNext() {
          // Validate Step 1 before moving to Step 2
          if (currentStep === 1 && !validateStep1()) {
               return;
          }
          
          // Validate Step 3 before submitting
          if (currentStep === 3 && !validateStep3()) {
               return;
          }
          
          if (currentStep < steps.length) {
               setCurrentStep(currentStep + 1);
          } else {
               await handleSubmit();
          }
     }

     function handlePrevious() {
          if (currentStep > 1) {
               setCurrentStep(currentStep - 1);
          }
     }

     async function handleSubmit() {
          setSaving(true);
          try {
               // Garantizar evaluatorName antes de enviar
               const resolvedData = { ...formData };
               const invalidNames = ["evaluator not found", "sin evaluador", ""];
               const nameIsInvalid = !resolvedData.evaluatorName || invalidNames.includes(resolvedData.evaluatorName.toLowerCase().trim());
               if (nameIsInvalid) {
                    if (resolvedData.evaluatedBy) {
                         const evaluator = users.find(u => String(u.id) === String(resolvedData.evaluatedBy));
                         if (evaluator) {
                              resolvedData.evaluatorName = `${evaluator.firstName || ""} ${evaluator.lastName || ""}`.trim();
                         }
                    }
                    if (!resolvedData.evaluatorName || invalidNames.includes(resolvedData.evaluatorName.toLowerCase().trim())) {
                         resolvedData.evaluatorName = getEvaluatorName(user);
                    }
               }
               const payload = formatEvaluationForApi(resolvedData);
               await updateEvaluation(id, payload);
               await Swal.fire({
                    icon: "success",
                    title: "¡Actualizado!",
                    text: "Evaluación psicológica actualizada exitosamente",
                    confirmButtonColor: "#3b82f6",
               });
               navigate("/psicologo/evaluaciones");
          } catch (error) {
               console.error("Error:", error);
               console.error("Error response:", error.response?.data);
               alertError(
                    error.response?.data?.message || "No se pudo actualizar la evaluación",
                    "Error al guardar"
               );
          } finally {
               setSaving(false);
          }
     }

     if (loading || !formData) {
          return (
               <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 via-blue-50/30 to-indigo-50/20">
                    <div className="text-center">
                         <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                         <p className="mt-4 text-gray-600">Cargando evaluación...</p>
                    </div>
               </div>
          );
     }

     return (
          <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50/30 to-indigo-50/20 p-4">
               <div className="max-w-6xl mx-auto">
                    {/* Header */}
                    <div className="mb-6">
                         <div className="flex items-center gap-3 mb-3">
                              <button
                                   onClick={() => navigate("/psicologo/evaluaciones")}
                                   className="flex items-center gap-2 px-3 py-2 text-gray-600 hover:text-gray-900 hover:bg-white rounded-lg transition-all duration-200 font-medium text-sm"
                              >
                                   <ArrowLeft className="w-4 h-4" />
                                   Volver
                              </button>
                         </div>
                         <div className="flex items-center justify-between">
                              <div>
                                   <h1 className="text-2xl font-bold text-gray-900 mb-1">Editar Evaluación Psicológica</h1>
                                   <p className="text-sm text-gray-600">Modifique los datos de la evaluación del estudiante</p>
                              </div>
                              <div className="flex items-center gap-2 px-3 py-2 bg-white rounded-lg shadow-sm border border-gray-200">
                                   <Calendar className="w-4 h-4 text-gray-500" />
                                   <span className="text-xs text-gray-700 font-medium">{new Date().toLocaleDateString('es-PE', { year: 'numeric', month: 'short', day: 'numeric' })}</span>
                              </div>
                         </div>
                    </div>

                    <div className="grid grid-cols-12 gap-4">
                         {/* Sidebar - Progreso */}
                         <div className="col-span-3">
                              <div className="bg-white rounded-xl shadow-md border border-gray-200 p-4 sticky top-4">
                                   <div className="flex items-center gap-2 mb-4">
                                        <FileText className="w-4 h-4 text-blue-600" />
                                        <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wide">Progreso</h3>
                                   </div>
                                   <StepIndicator currentStep={currentStep} steps={steps} />
                              </div>
                         </div>

                         {/* Main Content */}
                         <div className="col-span-9">
                              <div className="bg-white rounded-xl shadow-md border border-gray-200 overflow-hidden">
                                   <div className="bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-700 px-6 py-4">
                                        <div className="flex items-center gap-3">
                                             {currentStep === 1 && <div className="p-2 bg-white/20 backdrop-blur-sm rounded-lg"><User className="w-5 h-5 text-white" /></div>}
                                             {currentStep === 2 && <div className="p-2 bg-white/20 backdrop-blur-sm rounded-lg"><Brain className="w-5 h-5 text-white" /></div>}
                                             {currentStep === 3 && <div className="p-2 bg-white/20 backdrop-blur-sm rounded-lg"><MessageSquare className="w-5 h-5 text-white" /></div>}
                                             <div>
                                                  <h2 className="text-xl font-bold text-white mb-0.5">
                                                       {currentStep === 1 && "Información Básica"}
                                                       {currentStep === 2 && "Áreas de Desarrollo"}
                                                       {currentStep === 3 && "Observaciones y Recomendaciones"}
                                                  </h2>
                                                  <p className="text-blue-100 text-xs">
                                                       {currentStep === 1 && "Datos generales del estudiante y contexto de la evaluación"}
                                                       {currentStep === 2 && "Evaluación detallada de las áreas de desarrollo del estudiante"}
                                                       {currentStep === 3 && "Conclusiones, recomendaciones y plan de seguimiento"}
                                                  </p>
                                             </div>
                                        </div>
                                   </div>

                                   <div className="p-6">
                                        {currentStep === 1 && (
                                             <div className="space-y-4">
                                                  <div className="grid grid-cols-2 gap-4">
                                                       <div>
                                                            <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                                                                 Estudiante <span className="text-red-500">*</span>
                                                            </label>
                                                            <select
                                                                 value={formData.studentId}
                                                                 onChange={(e) => handleChange("studentId", e.target.value)}
                                                                 className={`w-full px-3 py-2.5 border-2 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all bg-white text-gray-900 text-sm ${
                                                                      formData.studentId ? "border-green-400 bg-green-50" : "border-gray-300"
                                                                 }`}
                                                            >
                                                                 <option value="">Seleccionar estudiante</option>
                                                                 {students.map(student => (
                                                                      <option key={student.id} value={student.id}>
                                                                           {student.firstName} {student.lastName}
                                                                      </option>
                                                                 ))}
                                                            </select>
                                                       </div>

                                                       <div>
                                                            <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                                                                 Aula <span className="text-red-500">*</span>
                                                            </label>
                                                            <select
                                                                 value={formData.classroomId}
                                                                 onChange={(e) => handleChange("classroomId", e.target.value)}
                                                                 className={`w-full px-3 py-2.5 border-2 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all bg-white text-gray-900 text-sm ${
                                                                      formData.classroomId ? "border-green-400 bg-green-50" : "border-gray-300"
                                                                 }`}
                                                            >
                                                                 <option value="">Seleccionar aula</option>
                                                                 {classrooms.map(classroom => (
                                                                      <option key={classroom.id} value={classroom.id}>
                                                                           {classroom.classroomName}
                                                                      </option>
                                                                 ))}
                                                            </select>
                                                       </div>
                                                  </div>

                                                  <div className="grid grid-cols-2 gap-4">
                                                       <div>
                                                            <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                                                                 Institución Educativa <span className="text-red-500">*</span>
                                                            </label>
                                                            <div className="relative">
                                                                 <Building2 className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                                                                 <select
                                                                      value={formData.institutionId}
                                                                      onChange={(e) => handleChange("institutionId", e.target.value)}
                                                                      className={`w-full pl-10 pr-3 py-2.5 border-2 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all bg-white text-gray-900 text-sm ${
                                                                           formData.institutionId ? "border-green-400 bg-green-50" : "border-gray-300"
                                                                      }`}
                                                                 >
                                                                      <option value="">Seleccionar institución</option>
                                                                      {institutions.map(institution => (
                                                                           <option key={institution.id} value={institution.id}>
                                                                                {institution.name}
                                                                           </option>
                                                                      ))}
                                                                 </select>
                                                            </div>
                                                       </div>

                                                       <div>
                                                            <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                                                                 Fecha de Evaluación <span className="text-red-500">*</span>
                                                            </label>
                                                            <div className="relative">
                                                                 <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                                                                 <input
                                                                      type="date"
                                                                      value={formData.evaluationDate}
                                                                      onChange={(e) => handleChange("evaluationDate", e.target.value)}
                                                                      min={getDateString(minDate)}
                                                                      max={getDateString(maxDate)}
                                                                      className={`w-full pl-10 pr-3 py-2.5 border-2 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all bg-white text-gray-900 text-sm ${
                                                                           formData.evaluationDate ? "border-green-400 bg-green-50" : "border-gray-300"
                                                                      }`}
                                                                 />
                                                            </div>
                                                            <p className="text-xs text-gray-500 mt-1 ml-1">
                                                                 Rango: 3 días atrás hasta 7 días adelante
                                                            </p>
                                                       </div>
                                                  </div>

                                                  <div className="grid grid-cols-2 gap-4">
                                                       <div>
                                                            <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                                                                 Año Académico <span className="text-red-500">*</span>
                                                            </label>
                                                            <input
                                                                 type="number"
                                                                 value={formData.academicYear}
                                                                 onChange={(e) => handleChange("academicYear", parseInt(e.target.value))}
                                                                 min="2020"
                                                                 max="2030"
                                                                 className={`w-full px-3 py-2.5 border-2 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all bg-white text-gray-900 text-sm ${
                                                                      formData.academicYear ? "border-green-400 bg-green-50" : "border-gray-300"
                                                                 }`}
                                                            />
                                                            <p className="text-xs text-gray-500 mt-1 ml-1">Puede modificar el año académico si es necesario</p>
                                                       </div>

                                                       <div>
                                                            <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                                                                 Tipo de Evaluación <span className="text-red-500">*</span>
                                                            </label>
                                                            <select
                                                                 value={formData.evaluationType}
                                                                 onChange={(e) => handleChange("evaluationType", e.target.value)}
                                                                 className={`w-full px-3 py-2.5 border-2 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all bg-white text-gray-900 text-sm ${
                                                                      formData.evaluationType ? "border-green-400 bg-green-50" : "border-gray-300"
                                                                 }`}
                                                            >
                                                                 <option value="">Seleccionar tipo</option>
                                                                 {EVALUATION_TYPES.map(type => (
                                                                      <option key={type.value} value={type.value}>
                                                                           {type.label}
                                                                      </option>
                                                                 ))}
                                                            </select>
                                                       </div>
                                                  </div>

                                                  <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-4 border border-blue-100">
                                                       <h4 className="text-xs font-bold text-gray-900 mb-3 flex items-center gap-2">
                                                            <FileText className="w-4 h-4 text-blue-600" />
                                                            Motivo de la Evaluación
                                                       </h4>
                                                       <div className="space-y-3">
                                                            <div>
                                                                 <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                                                                      Evaluaciones Frecuentes <span className="text-red-500">*</span>
                                                                 </label>
                                                                 <select
                                                                      value={selectedReasonType}
                                                                      onChange={(e) => {
                                                                           const value = e.target.value;
                                                                           setSelectedReasonType(value);
                                                                           if (value !== "Otros (especificar)") {
                                                                                handleChange("evaluationReason", value);
                                                                           } else {
                                                                                handleChange("evaluationReason", "");
                                                                           }
                                                                      }}
                                                                      className={`w-full px-3 py-2.5 border-2 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all bg-white text-gray-900 text-sm ${
                                                                           selectedReasonType ? "border-green-400 bg-green-50" : "border-gray-300"
                                                                      }`}
                                                                 >
                                                                      <option value="">Seleccionar motivo</option>
                                                                      {commonReasons.map((reason, index) => (
                                                                           <option key={index} value={reason}>
                                                                                {reason}
                                                                           </option>
                                                                      ))}
                                                                 </select>
                                                            </div>

                                                            {selectedReasonType === "Otros (especificar)" && (
                                                                 <div>
                                                                      <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                                                                           Especificar Motivo <span className="text-red-500">*</span>
                                                                      </label>
                                                                      <textarea
                                                                           value={formData.evaluationReason}
                                                                           onChange={(e) => handleChange("evaluationReason", e.target.value)}
                                                                           rows={3}
                                                                           placeholder="Describe claramente el motivo por el cual se realiza esta evaluación psicológica (mínimo 10 caracteres)..."
                                                                           className={`w-full px-3 py-2.5 border-2 rounded-lg focus:ring-2 transition-all resize-none text-sm ${
                                                                                formData.evaluationReason.replace(/\s/g, '').length > 0 && formData.evaluationReason.replace(/\s/g, '').length < 10
                                                                                     ? "border-red-300 focus:ring-red-500 bg-red-50"
                                                                                     : formData.evaluationReason.replace(/\s/g, '').length >= 10
                                                                                     ? "border-green-400 bg-green-50 focus:ring-blue-500"
                                                                                     : "border-gray-300 focus:ring-blue-500 bg-white"
                                                                           }`}
                                                                      />
                                                                      <div className="flex justify-between items-center mt-1.5">
                                                                           <p className={`text-xs font-medium ${
                                                                                formData.evaluationReason.replace(/\s/g, '').length > 0 && formData.evaluationReason.replace(/\s/g, '').length < 10
                                                                                     ? "text-red-600"
                                                                                     : "text-gray-500"
                                                                           }`}>
                                                                                {formData.evaluationReason.replace(/\s/g, '').length > 0 && formData.evaluationReason.replace(/\s/g, '').length < 10
                                                                                     ? `⚠ Faltan ${10 - formData.evaluationReason.replace(/\s/g, '').length} caracteres`
                                                                                     : "✓ Mínimo 10 caracteres (sin espacios)"}
                                                                           </p>
                                                                           <p className="text-xs text-gray-500 font-medium">{formData.evaluationReason.length}/500</p>
                                                                      </div>
                                                                 </div>
                                                            )}
                                                       </div>
                                                  </div>
                                             </div>
                                        )}

                                        {currentStep === 2 && (
                                             <div className="space-y-4">
                                                  <div className="grid grid-cols-2 gap-4">
                                                       <div>
                                                            <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                                                                 Desarrollo Emocional <span className="text-red-500">*</span>
                                                            </label>
                                                            <select
                                                                 value={formData.emotionalDevelopment}
                                                                 onChange={(e) => handleChange("emotionalDevelopment", e.target.value)}
                                                                 className={`w-full px-3 py-2.5 border-2 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all bg-white text-gray-900 text-sm ${
                                                                      formData.emotionalDevelopment ? "border-green-400 bg-green-50" : "border-gray-300"
                                                                 }`}
                                                            >
                                                                 <option value="">Seleccionar nivel</option>
                                                                 <option value="ESPERADO">✓ Esperado</option>
                                                                 <option value="EN_PROCESO">⟳ En Proceso</option>
                                                                 <option value="REQUIERE_APOYO">⚠ Requiere Apoyo</option>
                                                                 <option value="NO_EVALUADO">— No Evaluado</option>
                                                            </select>
                                                       </div>

                                                       <div>
                                                            <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                                                                 Desarrollo Social <span className="text-red-500">*</span>
                                                            </label>
                                                            <select
                                                                 value={formData.socialDevelopment}
                                                                 onChange={(e) => handleChange("socialDevelopment", e.target.value)}
                                                                 className={`w-full px-3 py-2.5 border-2 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all bg-white text-gray-900 text-sm ${
                                                                      formData.socialDevelopment ? "border-green-400 bg-green-50" : "border-gray-300"
                                                                 }`}
                                                            >
                                                                 <option value="">Seleccionar nivel</option>
                                                                 <option value="ESPERADO">✓ Esperado</option>
                                                                 <option value="EN_PROCESO">⟳ En Proceso</option>
                                                                 <option value="REQUIERE_APOYO">⚠ Requiere Apoyo</option>
                                                                 <option value="NO_EVALUADO">— No Evaluado</option>
                                                            </select>
                                                       </div>
                                                  </div>

                                                  <div className="grid grid-cols-2 gap-4">
                                                       <div>
                                                            <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                                                                 Desarrollo Cognitivo <span className="text-red-500">*</span>
                                                            </label>
                                                            <select
                                                                 value={formData.cognitiveDevelopment}
                                                                 onChange={(e) => handleChange("cognitiveDevelopment", e.target.value)}
                                                                 className={`w-full px-3 py-2.5 border-2 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all bg-white text-gray-900 text-sm ${
                                                                      formData.cognitiveDevelopment ? "border-green-400 bg-green-50" : "border-gray-300"
                                                                 }`}
                                                            >
                                                                 <option value="">Seleccionar nivel</option>
                                                                 <option value="ESPERADO">✓ Esperado</option>
                                                                 <option value="EN_PROCESO">⟳ En Proceso</option>
                                                                 <option value="REQUIERE_APOYO">⚠ Requiere Apoyo</option>
                                                                 <option value="NO_EVALUADO">— No Evaluado</option>
                                                            </select>
                                                       </div>

                                                       <div>
                                                            <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                                                                 Desarrollo Motor <span className="text-red-500">*</span>
                                                            </label>
                                                            <select
                                                                 value={formData.motorDevelopment}
                                                                 onChange={(e) => handleChange("motorDevelopment", e.target.value)}
                                                                 className={`w-full px-3 py-2.5 border-2 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all bg-white text-gray-900 text-sm ${
                                                                      formData.motorDevelopment ? "border-green-400 bg-green-50" : "border-gray-300"
                                                                 }`}
                                                            >
                                                                 <option value="">Seleccionar nivel</option>
                                                                 <option value="ESPERADO">✓ Esperado</option>
                                                                 <option value="EN_PROCESO">⟳ En Proceso</option>
                                                                 <option value="REQUIERE_APOYO">⚠ Requiere Apoyo</option>
                                                                 <option value="NO_EVALUADO">— No Evaluado</option>
                                                            </select>
                                                       </div>
                                                  </div>

                                                  <div className="bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 border border-blue-200 rounded-lg p-4 shadow-sm">
                                                       <h3 className="text-xs font-bold text-gray-900 mb-3 flex items-center gap-2">
                                                            <Brain className="w-4 h-4 text-blue-600" />
                                                            Guía de Niveles de Desarrollo
                                                       </h3>
                                                       <div className="grid grid-cols-2 gap-3">
                                                            <div className="bg-white rounded-lg p-3 shadow-sm border border-green-100">
                                                                 <div className="flex items-center gap-2 mb-1">
                                                                      <div className="w-6 h-6 rounded-lg bg-green-100 flex items-center justify-center">
                                                                           <span className="text-green-600 font-bold text-xs">✓</span>
                                                                      </div>
                                                                      <span className="font-bold text-green-700 text-xs">Esperado</span>
                                                                 </div>
                                                                 <p className="text-xs text-gray-600">Desarrollo acorde a su edad</p>
                                                            </div>
                                                            <div className="bg-white rounded-lg p-3 shadow-sm border border-blue-100">
                                                                 <div className="flex items-center gap-2 mb-1">
                                                                      <div className="w-6 h-6 rounded-lg bg-blue-100 flex items-center justify-center">
                                                                           <span className="text-blue-600 font-bold text-xs">⟳</span>
                                                                      </div>
                                                                      <span className="font-bold text-blue-700 text-xs">En Proceso</span>
                                                                 </div>
                                                                 <p className="text-xs text-gray-600">Desarrollando gradualmente</p>
                                                            </div>
                                                            <div className="bg-white rounded-lg p-3 shadow-sm border border-orange-100">
                                                                 <div className="flex items-center gap-2 mb-1">
                                                                      <div className="w-6 h-6 rounded-lg bg-orange-100 flex items-center justify-center">
                                                                           <span className="text-orange-600 font-bold text-xs">⚠</span>
                                                                      </div>
                                                                      <span className="font-bold text-orange-700 text-xs">Requiere Apoyo</span>
                                                                 </div>
                                                                 <p className="text-xs text-gray-600">Necesita apoyo adicional</p>
                                                            </div>
                                                            <div className="bg-white rounded-lg p-3 shadow-sm border border-gray-100">
                                                                 <div className="flex items-center gap-2 mb-1">
                                                                      <div className="w-6 h-6 rounded-lg bg-gray-100 flex items-center justify-center">
                                                                           <span className="text-gray-600 font-bold text-xs">—</span>
                                                                      </div>
                                                                      <span className="font-bold text-gray-700 text-xs">No Evaluado</span>
                                                                 </div>
                                                                 <p className="text-xs text-gray-600">No evaluado en la sesión</p>
                                                            </div>
                                                       </div>
                                                  </div>
                                             </div>
                                        )}

                                        {currentStep === 3 && (
                                             <div className="space-y-4">
                                                  <div>
                                                       <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                                                            Observaciones <span className="text-red-500">*</span>
                                                       </label>
                                                       <textarea
                                                            value={formData.observations}
                                                            onChange={(e) => handleChange("observations", e.target.value)}
                                                            rows={3}
                                                            placeholder="Describe detalladamente las observaciones realizadas durante la evaluación psicológica (mínimo 10 caracteres)..."
                                                            className={`w-full px-3 py-2.5 border-2 rounded-lg focus:ring-2 transition-all resize-none text-sm ${
                                                                 formData.observations.replace(/\s/g, '').length > 0 && formData.observations.replace(/\s/g, '').length < 10
                                                                      ? "border-red-300 focus:ring-red-500 bg-red-50"
                                                                      : formData.observations.replace(/\s/g, '').length >= 10
                                                                      ? "border-green-400 bg-green-50 focus:ring-blue-500"
                                                                      : "border-gray-300 bg-white focus:ring-blue-500"
                                                            }`}
                                                       />
                                                       <div className="flex justify-between items-center mt-1">
                                                            <p className={`text-xs font-medium ${
                                                                 formData.observations.replace(/\s/g, '').length > 0 && formData.observations.replace(/\s/g, '').length < 10
                                                                      ? "text-red-600"
                                                                      : "text-gray-500"
                                                            }`}>
                                                                 {formData.observations.replace(/\s/g, '').length > 0 && formData.observations.replace(/\s/g, '').length < 10
                                                                      ? `⚠ Faltan ${10 - formData.observations.replace(/\s/g, '').length} caracteres`
                                                                      : "✓ Mínimo 10 caracteres (sin espacios)"}
                                                            </p>
                                                            <p className="text-xs text-gray-500 font-medium">{formData.observations.length}/1000</p>
                                                       </div>
                                                  </div>

                                                  <div>
                                                       <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                                                            Recomendaciones <span className="text-red-500">*</span>
                                                       </label>
                                                       <textarea
                                                            value={formData.recommendations}
                                                            onChange={(e) => handleChange("recommendations", e.target.value)}
                                                            rows={3}
                                                            placeholder="Proporciona recomendaciones específicas para el estudiante, familia y docentes (mínimo 10 caracteres)..."
                                                            className={`w-full px-3 py-2.5 border-2 rounded-lg focus:ring-2 transition-all resize-none text-sm ${
                                                                 formData.recommendations.replace(/\s/g, '').length > 0 && formData.recommendations.replace(/\s/g, '').length < 10
                                                                      ? "border-red-300 focus:ring-red-500 bg-red-50"
                                                                      : formData.recommendations.replace(/\s/g, '').length >= 10
                                                                      ? "border-green-400 bg-green-50 focus:ring-blue-500"
                                                                      : "border-gray-300 bg-white focus:ring-blue-500"
                                                            }`}
                                                       />
                                                       <div className="flex justify-between items-center mt-1">
                                                            <p className={`text-xs font-medium ${
                                                                 formData.recommendations.replace(/\s/g, '').length > 0 && formData.recommendations.replace(/\s/g, '').length < 10
                                                                      ? "text-red-600"
                                                                      : "text-gray-500"
                                                            }`}>
                                                                 {formData.recommendations.replace(/\s/g, '').length > 0 && formData.recommendations.replace(/\s/g, '').length < 10
                                                                      ? `⚠ Faltan ${10 - formData.recommendations.replace(/\s/g, '').length} caracteres`
                                                                      : "✓ Mínimo 10 caracteres (sin espacios)"}
                                                            </p>
                                                            <p className="text-xs text-gray-500 font-medium">{formData.recommendations.length}/1000</p>
                                                       </div>
                                                  </div>

                                                  <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg p-4 border border-purple-200">
                                                       <div className="flex items-start gap-3">
                                                            <input
                                                                 type="checkbox"
                                                                 id="requiresFollowUp"
                                                                 checked={formData.requiresFollowUp}
                                                                 onChange={(e) => handleChange("requiresFollowUp", e.target.checked)}
                                                                 className="w-4 h-4 text-purple-600 border-gray-300 rounded focus:ring-purple-500 mt-0.5"
                                                            />
                                                            <div className="flex-1">
                                                                 <label htmlFor="requiresFollowUp" className="text-sm font-bold text-gray-900 cursor-pointer">
                                                                      Requiere seguimiento psicológico
                                                                 </label>
                                                                 <p className="text-xs text-gray-600 mt-0.5">
                                                                      Marque si el estudiante necesita sesiones de seguimiento
                                                                 </p>
                                                            </div>
                                                       </div>

                                                       {formData.requiresFollowUp && (
                                                            <div className="mt-3 pt-3 border-t border-purple-200">
                                                                 <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                                                                      Frecuencia de Seguimiento <span className="text-red-500">*</span>
                                                                 </label>
                                                                 <select
                                                                      value={formData.followUpFrequency}
                                                                      onChange={(e) => handleChange("followUpFrequency", e.target.value)}
                                                                      className={`w-full px-3 py-2.5 border-2 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all text-sm ${
                                                                           formData.followUpFrequency ? "border-green-400 bg-green-50" : "border-gray-300 bg-white"
                                                                      }`}
                                                                 >
                                                                      <option value="">Seleccionar frecuencia</option>
                                                                      <option value="SEMANAL">📅 Semanal</option>
                                                                      <option value="QUINCENAL">📅 Quincenal</option>
                                                                      <option value="MENSUAL">📅 Mensual</option>
                                                                      <option value="BIMESTRAL">📅 Bimestral</option>
                                                                      <option value="TRIMESTRAL">📅 Trimestral</option>
                                                                 </select>
                                                            </div>
                                                       )}
                                                  </div>

                                                  <div>
                                                       <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                                                            Evaluado por <span className="text-red-500">*</span>
                                                       </label>
                                                       <div className="w-full px-3 py-2.5 border-2 border-gray-200 rounded-lg bg-gradient-to-r from-gray-50 to-blue-50 text-gray-700 flex items-center gap-3">
                                                            <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
                                                                 <User className="w-4 h-4 text-blue-600" />
                                                            </div>
                                                            <div>
                                                                 <div className="font-bold text-gray-900 text-sm">{user?.firstName || user?.name || user?.email || "Usuario actual"}</div>
                                                                 <div className="text-xs text-gray-500">Psicólogo(a) evaluador(a)</div>
                                                            </div>
                                                       </div>
                                                       <p className="text-xs text-gray-500 mt-1 ml-1">Evaluador asignado automáticamente según sesión activa</p>
                                                  </div>
                                             </div>
                                        )}
                                   </div>

                                   {/* Footer */}
                                   <div className="bg-gradient-to-r from-gray-50 to-gray-100 border-t border-gray-200 px-6 py-4 flex justify-between items-center">
                                        <button
                                             onClick={handlePrevious}
                                             disabled={currentStep === 1}
                                             className="px-5 py-2.5 text-gray-700 hover:text-gray-900 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-2 font-semibold transition-all hover:bg-white rounded-lg border border-transparent hover:border-gray-300 hover:shadow-sm text-sm"
                                        >
                                             <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
                                             </svg>
                                             Anterior
                                        </button>
                                        <div className="flex items-center gap-3">
                                             <div className="text-xs text-gray-600 font-medium">
                                                  Paso <span className="text-blue-600 font-bold">{currentStep}</span> de {steps.length}
                                             </div>
                                             <button
                                                  onClick={handleNext}
                                                  disabled={saving}
                                                  className={`px-6 py-2.5 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 font-bold transition-all shadow-md hover:shadow-lg transform hover:-translate-y-0.5 text-sm ${
                                                       currentStep === steps.length 
                                                            ? "bg-gradient-to-r from-green-600 via-green-700 to-emerald-700 hover:from-green-700 hover:via-green-800 hover:to-emerald-800" 
                                                            : "bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-700 hover:from-blue-700 hover:via-blue-800 hover:to-indigo-800"
                                                  }`}
                                             >
                                                  {saving ? (
                                                       <>
                                                            <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                                                                 <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                                 <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                                            </svg>
                                                            Guardando...
                                                       </>
                                                  ) : currentStep === steps.length ? (
                                                       <>
                                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                                                            </svg>
                                                            Actualizar Evaluación
                                                       </>
                                                  ) : (
                                                       <>
                                                            Siguiente
                                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
                                                            </svg>
                                                       </>
                                                  )}
                                             </button>
                                        </div>
                                   </div>
                              </div>
                         </div>
                    </div>
               </div>
          </div>
     );
}
