import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Save, Heart } from "lucide-react";
import { useAuth } from "@/core/auth/AuthContext";
import { useSpecialNeedsSupport } from "../hooks/useSpecialNeedsSupport";
import { createEmptySupport, formatSupportForApi } from "../models/specialNeedsSupportModel";
import SpecialNeedsSupportForm from "../components/SpecialNeedsSupportForm";
import Swal from "sweetalert2";

export default function NewSpecialNeedsSupportPage() {
     const { user } = useAuth();
     const navigate = useNavigate();
     const { 
          students, 
          classrooms, 
          institutions, 
          createSupport, 
          fetchAll 
     } = useSpecialNeedsSupport(user);

     const [formData, setFormData] = useState(() => createEmptySupport());
     const [submitting, setSubmitting] = useState(false);
     const [loadingData, setLoadingData] = useState(true); // 👈 1. Control de carga

     useEffect(() => {
          async function load() {
               await fetchAll();
               setLoadingData(false); // 👈 2. Terminó de cargar las aulas/alumnos
          }
          load();
     }, [fetchAll]);

     // 3. Sincroniza la institución y asigna valores por defecto cuando las listas estén listas
     useEffect(() => {
          if (!loadingData && user?.institutionId) {
               setFormData(prev => {
                    const updated = {
                         ...prev,
                         institutionId: String(user.institutionId)
                    };
                    
                    // 🌟 TRUCO: Si ya cargaron las aulas y no hay una seleccionada, 
                    // auto-selecciona la primera que pertenezca a esta institución
                    if (classrooms && classrooms.length > 0 && !prev.classroomId) {
                         const institutionClassrooms = classrooms.filter(
                              c => String(c.institutionId) === String(user.institutionId)
                         );
                         if (institutionClassrooms.length > 0) {
                              updated.classroomId = String(institutionClassrooms[0].id);
                         }
                    }
                    return updated;
               });
          }
     }, [user, loadingData, classrooms]);

     async function handleSubmit(e) {
          if (e) e.preventDefault();
          if (!formData.studentId) {
               Swal.fire({ icon: "warning", title: "Campos incompletos", text: "Por favor, seleccione un estudiante." });
               return;
          }
          if (!formData.supportType) {
               Swal.fire({ icon: "warning", title: "Campos incompletos", text: "Por favor, seleccione el tipo de soporte." });
               return;
          }

          setSubmitting(true);
          try {
               const payload = formatSupportForApi(formData);
               await createSupport(payload);
               navigate("/psicologo/atenciones");
          } catch (error) {
               console.error("Error creating support:", error);
               Swal.fire({
                    icon: "error",
                    title: "Error al guardar",
                    text: error.response?.data?.message || "No se pudo registrar el soporte de necesidades especiales"
               });
          } finally {
               setSubmitting(false);
          }
     }

     return (
          <div className="min-h-screen bg-gray-50/50 p-6">
               <div className="max-w-4xl mx-auto space-y-6">
                    {/* Header */}
                    <div className="flex items-center justify-between">
                         <div className="flex items-center gap-3">
                              <button
                                   onClick={() => navigate("/psicologo/atenciones")}
                                   className="p-2 hover:bg-gray-100 rounded-lg text-gray-500 hover:text-gray-700 transition-colors"
                              >
                                   <ArrowLeft className="w-5 h-5" />
                              </button>
                              <div>
                                   <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                                        <Heart className="w-5 h-5 text-emerald-600 animate-pulse" />
                                        Registrar Soporte Especial
                                   </h1>
                                   <p className="text-xs text-gray-500">Crea un plan de acompañamiento para un estudiante con necesidades especiales</p>
                              </div>
                         </div>
                         <button
                              type="button"
                              onClick={handleSubmit}
                              disabled={submitting || loadingData}
                              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-semibold flex items-center gap-2 shadow-sm transition-all disabled:opacity-50"
                         >
                              <Save className="w-4 h-4" />
                              {submitting ? "Guardando..." : "Guardar Soporte"}
                         </button>
                    </div>

                    {/* 4. Evitamos renderizar el formulario con listas vacías */}
                    {loadingData ? (
                         <div className="text-center p-12 bg-white rounded-xl shadow-sm">
                              <span className="text-sm text-gray-500 animate-pulse">Cargando datos escolares...</span>
                         </div>
                    ) : (
                         <form onSubmit={handleSubmit} className="space-y-6">
                              <SpecialNeedsSupportForm
                                   support={formData}
                                   onChange={setFormData}
                                   students={students}
                                   classrooms={classrooms}
                                   institutions={institutions}
                                   readOnly={false}
                              />
                              
                              {/* Action Buttons */}
                              <div className="flex items-center justify-end gap-3 pt-4 border-t">
                                   <button
                                        type="button"
                                        onClick={() => navigate("/psicologo/atenciones")}
                                        className="px-4 py-2 border border-gray-300 hover:bg-gray-50 text-gray-700 rounded-lg text-sm font-semibold transition-all"
                                   >
                                        Cancelar
                                   </button>
                                   <button
                                        type="submit"
                                        disabled={submitting}
                                        className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-semibold flex items-center gap-2 transition-all shadow-sm"
                                   >
                                        <Save className="w-4 h-4" />
                                        {submitting ? "Guardando..." : "Guardar"}
                                   </button>
                              </div>
                         </form>
                    )}
               </div>
          </div>
     );
}