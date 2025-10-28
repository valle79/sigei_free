/**
 * Página: StudentCreatePage
 * Página para crear un nuevo estudiante
 */

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Save, X, User, Users, Heart, Activity } from "lucide-react";
import { studentsService } from "../service/Student.service";
import {
     showSuccessAlert,
     showErrorAlert,
     showLoadingAlert,
     closeAlert,
} from "../../../shared/utils/sweetAlert";
import type {
     CreateStudentRequest,
     DocumentType,
     Gender,
     GuardianRole,
} from "../models/student.model";

// Helper para convertir fecha de yyyy-MM-dd a dd/MM/yyyy
const formatDateForBackend = (dateString: string): string => {
     if (!dateString) return "";
     const [year, month, day] = dateString.split("-");
     return `${day}/${month}/${year}`;
};

export function StudentCreatePage() {
     const navigate = useNavigate();
     const [loading, setLoading] = useState(false);
     const [formData, setFormData] = useState<CreateStudentRequest>({
          cui: "",
          personalInfo: {
               names: "",
               lastNames: "",
               documentType: "DNI",
               documentNumber: "",
               gender: "MASCULINO",
               dateOfBirth: "",
          },
          address: "",
          photoPerfil: "",
          institutionId: "",
          classroomId: "",
          guardians: [
               {
                    relationship: "PADRE",
                    names: "",
                    lastNames: "",
                    phone: "",
                    documentType: "DNI",
                    documentNumber: "",
               },
          ],
          healthInfo: {
               healthStatus: "Bueno",
               illnesses: "",
               vaccines: "",
          },
          developmentInfo: {
               birthType: "normal",
               complications: "",
               hasAuditoryDisability: false,
               hasVisualDisability: false,
               hasMotorDisability: false,
               otherDisability: "",
          },
     });

     const handleChange = (
          e: React.ChangeEvent<
               HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
          >
     ) => {
          const { name, value, type } = e.target;

          if (name.startsWith("personalInfo.")) {
               const field = name.split(".")[1];
               setFormData((prev) => ({
                    ...prev,
                    personalInfo: { ...prev.personalInfo, [field]: value },
               }));
          } else if (name.startsWith("healthInfo.")) {
               const field = name.split(".")[1];
               setFormData((prev) => ({
                    ...prev,
                    healthInfo: { ...prev.healthInfo!, [field]: value },
               }));
          } else if (name.startsWith("developmentInfo.")) {
               const field = name.split(".")[1];
               const finalValue =
                    type === "checkbox"
                         ? (e.target as HTMLInputElement).checked
                         : value;
               setFormData((prev) => ({
                    ...prev,
                    developmentInfo: {
                         ...prev.developmentInfo!,
                         [field]: finalValue,
                    },
               }));
          } else {
               setFormData((prev) => ({ ...prev, [name]: value }));
          }
     };

     const handleGuardianChange = (
          index: number,
          field: string,
          value: string
     ) => {
          const newGuardians = [...formData.guardians];
          newGuardians[index] = { ...newGuardians[index], [field]: value };
          setFormData((prev) => ({ ...prev, guardians: newGuardians }));
     };

     const addGuardian = () => {
          setFormData((prev) => ({
               ...prev,
               guardians: [
                    ...prev.guardians,
                    {
                         relationship: "MADRE",
                         names: "",
                         lastNames: "",
                         phone: "",
                         documentType: "DNI",
                         documentNumber: "",
                    },
               ],
          }));
     };

     const removeGuardian = (index: number) => {
          if (formData.guardians.length > 1) {
               setFormData((prev) => ({
                    ...prev,
                    guardians: prev.guardians.filter((_, i) => i !== index),
               }));
          }
     };

     const handleSubmit = async (e: React.FormEvent) => {
          e.preventDefault();

          if (
               !formData.cui ||
               !formData.personalInfo.names ||
               !formData.personalInfo.lastNames
          ) {
               showErrorAlert(
                    "Campos requeridos",
                    "Complete todos los campos obligatorios"
               );
               return;
          }

          setLoading(true);
          showLoadingAlert("Creando estudiante...");

          try {
               // Convertir la fecha al formato esperado por el backend
               const dataToSend = {
                    ...formData,
                    personalInfo: {
                         ...formData.personalInfo,
                         dateOfBirth: formatDateForBackend(
                              formData.personalInfo.dateOfBirth
                         ),
                    },
               };

               await studentsService.create(dataToSend);
               closeAlert();
               await showSuccessAlert(
                    "¡Estudiante creado!",
                    "El estudiante se ha creado correctamente"
               );
               navigate("/estudiantes");
          } catch (error) {
               closeAlert();
               console.error("Error al crear estudiante:", error);
               showErrorAlert(
                    "Error al crear estudiante",
                    error instanceof Error ? error.message : "Error desconocido"
               );
          } finally {
               setLoading(false);
          }
     };

     const documentTypes: DocumentType[] = ["DNI", "CE", "PASAPORTE"];
     const genders: Gender[] = ["MASCULINO", "FEMENINO"];
     const guardianRoles: GuardianRole[] = ["PADRE", "MADRE", "TUTOR", "OTRO"];

     return (
          <div className="max-w-6xl mx-auto">
               <div className="mb-6">
                    <h1 className="text-3xl font-bold text-gray-900 flex items-center">
                         <User className="h-8 w-8 mr-3 text-indigo-600" />
                         Nuevo Estudiante
                    </h1>
                    <p className="mt-2 text-sm text-gray-600">
                         Complete el formulario para crear un nuevo estudiante
                    </p>
               </div>

               <div className="bg-white rounded-lg shadow">
                    <form onSubmit={handleSubmit} className="p-6 space-y-8">
                         {/* Información Personal */}
                         <div>
                              <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
                                   <User className="h-5 w-5 mr-2 text-gray-600" />
                                   Información Personal
                              </h3>
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                   <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                             CUI (Código Único) *
                                        </label>
                                        <input
                                             type="text"
                                             name="cui"
                                             value={formData.cui}
                                             onChange={handleChange}
                                             required
                                             className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                             placeholder="12345678"
                                        />
                                   </div>
                                   <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                             Nombres *
                                        </label>
                                        <input
                                             type="text"
                                             name="personalInfo.names"
                                             value={formData.personalInfo.names}
                                             onChange={handleChange}
                                             required
                                             className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                        />
                                   </div>
                                   <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                             Apellidos *
                                        </label>
                                        <input
                                             type="text"
                                             name="personalInfo.lastNames"
                                             value={
                                                  formData.personalInfo
                                                       .lastNames
                                             }
                                             onChange={handleChange}
                                             required
                                             className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                        />
                                   </div>
                                   <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                             Tipo de Documento *
                                        </label>
                                        <select
                                             name="personalInfo.documentType"
                                             value={
                                                  formData.personalInfo
                                                       .documentType
                                             }
                                             onChange={handleChange}
                                             className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                        >
                                             {documentTypes.map((type) => (
                                                  <option
                                                       key={type}
                                                       value={type}
                                                  >
                                                       {type}
                                                  </option>
                                             ))}
                                        </select>
                                   </div>
                                   <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                             Número de Documento *
                                        </label>
                                        <input
                                             type="text"
                                             name="personalInfo.documentNumber"
                                             value={
                                                  formData.personalInfo
                                                       .documentNumber
                                             }
                                             onChange={handleChange}
                                             required
                                             className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                        />
                                   </div>
                                   <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                             Género *
                                        </label>
                                        <select
                                             name="personalInfo.gender"
                                             value={
                                                  formData.personalInfo.gender
                                             }
                                             onChange={handleChange}
                                             className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                        >
                                             {genders.map((gender) => (
                                                  <option
                                                       key={gender}
                                                       value={gender}
                                                  >
                                                       {gender}
                                                  </option>
                                             ))}
                                        </select>
                                   </div>
                                   <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                             Fecha de Nacimiento *
                                        </label>
                                        <input
                                             type="date"
                                             name="personalInfo.dateOfBirth"
                                             value={
                                                  formData.personalInfo
                                                       .dateOfBirth
                                             }
                                             onChange={handleChange}
                                             required
                                             className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                        />
                                   </div>
                                   <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                             Dirección *
                                        </label>
                                        <input
                                             type="text"
                                             name="address"
                                             value={formData.address}
                                             onChange={handleChange}
                                             required
                                             className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                        />
                                   </div>
                                   <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                             ID Institución *
                                        </label>
                                        <input
                                             type="text"
                                             name="institutionId"
                                             value={formData.institutionId}
                                             onChange={handleChange}
                                             required
                                             className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                        />
                                   </div>
                                   <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                             ID Aula *
                                        </label>
                                        <input
                                             type="text"
                                             name="classroomId"
                                             value={formData.classroomId}
                                             onChange={handleChange}
                                             required
                                             className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                        />
                                   </div>
                                   <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                             Foto de Perfil (URL)
                                        </label>
                                        <input
                                             type="url"
                                             name="photoPerfil"
                                             value={formData.photoPerfil}
                                             onChange={handleChange}
                                             className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                        />
                                   </div>
                              </div>
                         </div>

                         {/* Tutores */}
                         <div>
                              <div className="flex justify-between items-center mb-4">
                                   <h3 className="text-lg font-medium text-gray-900 flex items-center">
                                        <Users className="h-5 w-5 mr-2 text-gray-600" />
                                        Tutores / Apoderados
                                   </h3>
                                   <button
                                        type="button"
                                        onClick={addGuardian}
                                        className="px-3 py-1 text-sm bg-indigo-600 text-white rounded-md hover:bg-indigo-700"
                                   >
                                        + Agregar Tutor
                                   </button>
                              </div>
                              {formData.guardians.map((guardian, index) => (
                                   <div
                                        key={index}
                                        className="mb-4 p-4 border border-gray-200 rounded-md"
                                   >
                                        <div className="flex justify-between items-center mb-2">
                                             <h4 className="text-sm font-medium text-gray-700">
                                                  Tutor {index + 1}
                                             </h4>
                                             {formData.guardians.length > 1 && (
                                                  <button
                                                       type="button"
                                                       onClick={() =>
                                                            removeGuardian(
                                                                 index
                                                            )
                                                       }
                                                       className="text-red-600 text-sm hover:text-red-800"
                                                  >
                                                       Eliminar
                                                  </button>
                                             )}
                                        </div>
                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                             <div>
                                                  <label className="block text-sm font-medium text-gray-700 mb-1">
                                                       Relación
                                                  </label>
                                                  <select
                                                       value={
                                                            guardian.relationship
                                                       }
                                                       onChange={(e) =>
                                                            handleGuardianChange(
                                                                 index,
                                                                 "relationship",
                                                                 e.target.value
                                                            )
                                                       }
                                                       className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                                  >
                                                       {guardianRoles.map(
                                                            (role) => (
                                                                 <option
                                                                      key={role}
                                                                      value={
                                                                           role
                                                                      }
                                                                 >
                                                                      {role}
                                                                 </option>
                                                            )
                                                       )}
                                                  </select>
                                             </div>
                                             <div>
                                                  <label className="block text-sm font-medium text-gray-700 mb-1">
                                                       Nombres
                                                  </label>
                                                  <input
                                                       type="text"
                                                       value={guardian.names}
                                                       onChange={(e) =>
                                                            handleGuardianChange(
                                                                 index,
                                                                 "names",
                                                                 e.target.value
                                                            )
                                                       }
                                                       required
                                                       className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                                  />
                                             </div>
                                             <div>
                                                  <label className="block text-sm font-medium text-gray-700 mb-1">
                                                       Apellidos
                                                  </label>
                                                  <input
                                                       type="text"
                                                       value={
                                                            guardian.lastNames
                                                       }
                                                       onChange={(e) =>
                                                            handleGuardianChange(
                                                                 index,
                                                                 "lastNames",
                                                                 e.target.value
                                                            )
                                                       }
                                                       required
                                                       className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                                  />
                                             </div>
                                             <div>
                                                  <label className="block text-sm font-medium text-gray-700 mb-1">
                                                       Teléfono
                                                  </label>
                                                  <input
                                                       type="tel"
                                                       value={guardian.phone}
                                                       onChange={(e) =>
                                                            handleGuardianChange(
                                                                 index,
                                                                 "phone",
                                                                 e.target.value
                                                            )
                                                       }
                                                       required
                                                       className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                                  />
                                             </div>
                                             <div>
                                                  <label className="block text-sm font-medium text-gray-700 mb-1">
                                                       Tipo Doc.
                                                  </label>
                                                  <select
                                                       value={
                                                            guardian.documentType
                                                       }
                                                       onChange={(e) =>
                                                            handleGuardianChange(
                                                                 index,
                                                                 "documentType",
                                                                 e.target.value
                                                            )
                                                       }
                                                       className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                                  >
                                                       {documentTypes.map(
                                                            (type) => (
                                                                 <option
                                                                      key={type}
                                                                      value={
                                                                           type
                                                                      }
                                                                 >
                                                                      {type}
                                                                 </option>
                                                            )
                                                       )}
                                                  </select>
                                             </div>
                                             <div>
                                                  <label className="block text-sm font-medium text-gray-700 mb-1">
                                                       N° Documento
                                                  </label>
                                                  <input
                                                       type="text"
                                                       value={
                                                            guardian.documentNumber
                                                       }
                                                       onChange={(e) =>
                                                            handleGuardianChange(
                                                                 index,
                                                                 "documentNumber",
                                                                 e.target.value
                                                            )
                                                       }
                                                       required
                                                       className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                                  />
                                             </div>
                                        </div>
                                   </div>
                              ))}
                         </div>

                         {/* Información de Salud */}
                         <div>
                              <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
                                   <Heart className="h-5 w-5 mr-2 text-gray-600" />
                                   Información de Salud
                              </h3>
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                   <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                             Estado de Salud
                                        </label>
                                        <input
                                             type="text"
                                             name="healthInfo.healthStatus"
                                             value={
                                                  formData.healthInfo
                                                       ?.healthStatus
                                             }
                                             onChange={handleChange}
                                             className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                        />
                                   </div>
                                   <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                             Enfermedades
                                        </label>
                                        <input
                                             type="text"
                                             name="healthInfo.illnesses"
                                             value={
                                                  formData.healthInfo?.illnesses
                                             }
                                             onChange={handleChange}
                                             className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                        />
                                   </div>
                                   <div className="md:col-span-2">
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                             Vacunas
                                        </label>
                                        <textarea
                                             name="healthInfo.vaccines"
                                             value={
                                                  formData.healthInfo?.vaccines
                                             }
                                             onChange={handleChange}
                                             rows={2}
                                             className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                        />
                                   </div>
                              </div>
                         </div>

                         {/* Información de Desarrollo */}
                         <div>
                              <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
                                   <Activity className="h-5 w-5 mr-2 text-gray-600" />
                                   Información de Desarrollo
                              </h3>
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                   <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                             Tipo de Nacimiento
                                        </label>
                                        <input
                                             type="text"
                                             name="developmentInfo.birthType"
                                             value={
                                                  formData.developmentInfo
                                                       ?.birthType
                                             }
                                             onChange={handleChange}
                                             className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                        />
                                   </div>
                                   <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                             Complicaciones
                                        </label>
                                        <input
                                             type="text"
                                             name="developmentInfo.complications"
                                             value={
                                                  formData.developmentInfo
                                                       ?.complications
                                             }
                                             onChange={handleChange}
                                             className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                        />
                                   </div>
                                   <div className="md:col-span-2">
                                        <div className="flex flex-wrap gap-4">
                                             <label className="flex items-center">
                                                  <input
                                                       type="checkbox"
                                                       name="developmentInfo.hasAuditoryDisability"
                                                       checked={
                                                            formData
                                                                 .developmentInfo
                                                                 ?.hasAuditoryDisability
                                                       }
                                                       onChange={handleChange}
                                                       className="mr-2"
                                                  />
                                                  <span className="text-sm text-gray-700">
                                                       Discapacidad Auditiva
                                                  </span>
                                             </label>
                                             <label className="flex items-center">
                                                  <input
                                                       type="checkbox"
                                                       name="developmentInfo.hasVisualDisability"
                                                       checked={
                                                            formData
                                                                 .developmentInfo
                                                                 ?.hasVisualDisability
                                                       }
                                                       onChange={handleChange}
                                                       className="mr-2"
                                                  />
                                                  <span className="text-sm text-gray-700">
                                                       Discapacidad Visual
                                                  </span>
                                             </label>
                                             <label className="flex items-center">
                                                  <input
                                                       type="checkbox"
                                                       name="developmentInfo.hasMotorDisability"
                                                       checked={
                                                            formData
                                                                 .developmentInfo
                                                                 ?.hasMotorDisability
                                                       }
                                                       onChange={handleChange}
                                                       className="mr-2"
                                                  />
                                                  <span className="text-sm text-gray-700">
                                                       Discapacidad Motora
                                                  </span>
                                             </label>
                                        </div>
                                   </div>
                              </div>
                         </div>

                         <div className="flex justify-end space-x-4 pt-6 border-t border-gray-200">
                              <button
                                   type="button"
                                   onClick={() => navigate("/estudiantes")}
                                   className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors duration-200"
                              >
                                   <X className="h-4 w-4 mr-2" />
                                   Cancelar
                              </button>
                              <button
                                   type="submit"
                                   disabled={loading}
                                   className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
                              >
                                   <Save className="h-4 w-4 mr-2" />
                                   {loading ? "Creando..." : "Crear Estudiante"}
                              </button>
                         </div>
                    </form>
               </div>
          </div>
     );
}
