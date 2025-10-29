/**
 * Componente: StudentCreate
 * Formulario para crear un nuevo estudiante
 */

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import type { CreateStudentRequest } from "../models/student.model";

interface StudentCreateProps {
     onSubmit: (data: CreateStudentRequest) => Promise<void>;
}

export function StudentCreate({ onSubmit }: StudentCreateProps) {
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
          guardians: [],
          developmentInfo: {},
          healthInfo: {
               healthStatus: "",
               illnesses: "",
               vaccines: "",
          },
     });

     const handleChange = (
          e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
     ) => {
          const { name, value } = e.target;

          if (name.startsWith("personalInfo.")) {
               const field = name.split(".")[1];
               setFormData((prev) => ({
                    ...prev,
                    personalInfo: {
                         ...prev.personalInfo,
                         [field]: value,
                    },
               }));
          } else {
               setFormData((prev) => ({ ...prev, [name]: value }));
          }
     };

     const handleSubmit = async (e: React.FormEvent) => {
          e.preventDefault();
          setLoading(true);
          try {
               await onSubmit(formData);
               navigate("/estudiantes");
          } catch (error) {
               console.error("Error al crear estudiante:", error);
          } finally {
               setLoading(false);
          }
     };

     return (
          <form onSubmit={handleSubmit} className="space-y-6">
               <div className="bg-white shadow rounded-lg p-6">
                    <h3 className="text-lg font-medium text-gray-900 mb-4">
                         Información Personal
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                         <div>
                              <label className="block text-sm font-medium text-gray-700">
                                   Nombres
                              </label>
                              <input
                                   type="text"
                                   name="personalInfo.names"
                                   value={formData.personalInfo.names}
                                   onChange={handleChange}
                                   required
                                   className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                              />
                         </div>

                         <div>
                              <label className="block text-sm font-medium text-gray-700">
                                   Apellidos
                              </label>
                              <input
                                   type="text"
                                   name="personalInfo.lastNames"
                                   value={formData.personalInfo.lastNames}
                                   onChange={handleChange}
                                   required
                                   className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                              />
                         </div>

                         <div>
                              <label className="block text-sm font-medium text-gray-700">
                                   CUI
                              </label>
                              <input
                                   type="text"
                                   name="cui"
                                   value={formData.cui}
                                   onChange={handleChange}
                                   required
                                   className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                              />
                         </div>

                         <div>
                              <label className="block text-sm font-medium text-gray-700">
                                   Tipo de Documento
                              </label>
                              <select
                                   name="personalInfo.documentType"
                                   value={formData.personalInfo.documentType}
                                   onChange={handleChange}
                                   className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                              >
                                   <option value="DNI">DNI</option>
                                   <option value="CE">CE</option>
                                   <option value="PASAPORTE">PASAPORTE</option>
                              </select>
                         </div>

                         <div>
                              <label className="block text-sm font-medium text-gray-700">
                                   Número de Documento
                              </label>
                              <input
                                   type="text"
                                   name="personalInfo.documentNumber"
                                   value={formData.personalInfo.documentNumber}
                                   onChange={handleChange}
                                   required
                                   className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                              />
                         </div>

                         <div>
                              <label className="block text-sm font-medium text-gray-700">
                                   Género
                              </label>
                              <select
                                   name="personalInfo.gender"
                                   value={formData.personalInfo.gender}
                                   onChange={handleChange}
                                   className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                              >
                                   <option value="MASCULINO">Masculino</option>
                                   <option value="FEMENINO">Femenino</option>
                              </select>
                         </div>

                         <div>
                              <label className="block text-sm font-medium text-gray-700">
                                   Fecha de Nacimiento
                              </label>
                              <input
                                   type="date"
                                   name="personalInfo.dateOfBirth"
                                   value={formData.personalInfo.dateOfBirth}
                                   onChange={handleChange}
                                   required
                                   className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                              />
                         </div>

                         <div>
                              <label className="block text-sm font-medium text-gray-700">
                                   ID Institución
                              </label>
                              <input
                                   type="text"
                                   name="institutionId"
                                   value={formData.institutionId}
                                   onChange={handleChange}
                                   required
                                   className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                              />
                         </div>

                         <div>
                              <label className="block text-sm font-medium text-gray-700">
                                   ID Aula
                              </label>
                              <input
                                   type="text"
                                   name="classroomId"
                                   value={formData.classroomId}
                                   onChange={handleChange}
                                   required
                                   className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                              />
                         </div>

                         <div className="md:col-span-2">
                              <label className="block text-sm font-medium text-gray-700">
                                   Dirección
                              </label>
                              <input
                                   type="text"
                                   name="address"
                                   value={formData.address}
                                   onChange={handleChange}
                                   className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                              />
                         </div>
                    </div>
               </div>

               <div className="flex justify-end space-x-3">
                    <button
                         type="button"
                         onClick={() => navigate("/estudiantes")}
                         className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                    >
                         Cancelar
                    </button>
                    <button
                         type="submit"
                         disabled={loading}
                         className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50"
                    >
                         {loading ? "Guardando..." : "Crear Estudiante"}
                    </button>
               </div>
          </form>
     );
}
