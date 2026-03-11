import { useState, useEffect } from "react";
import { useAuth } from "@/core/auth/AuthContext";
import { useNavigate, useParams } from "react-router-dom";
import { courseService } from "../services/academicService";
import { AGE_LEVELS, AGE_LEVEL_LABELS } from "../models/academicModel";
import CoursesByAge from "../components/CoursesByAge";
import { ArrowLeft, Filter } from "lucide-react";

export default function AcademicByAgePage() {
     const { age } = useParams(); // "3-anos", "4-anos", "5-anos"
     const { user } = useAuth();
     const navigate = useNavigate();
     const [courses, setCourses] = useState([]);
     const [loading, setLoading] = useState(false);
     const [statusFilter, setStatusFilter] = useState("ACTIVE"); // "ACTIVE", "INACTIVE", "ALL"

     // Mapear la URL al valor de edad
     const ageMapping = {
          "3-anos": AGE_LEVELS.TRES_ANOS,
          "4-anos": AGE_LEVELS.CUATRO_ANOS,
          "5-anos": AGE_LEVELS.CINCO_ANOS,
     };

     const ageLevel = ageMapping[age];

     useEffect(() => {
          if (ageLevel) {
               loadCourses();
          }
     }, [ageLevel, statusFilter]);

     const loadCourses = async () => {
          try {
               setLoading(true);
               // TEMPORAL: Cargar TODOS los cursos (sin filtrar por institución)
               const data = await courseService.getAll();
               
               // Filtrar por edad
               let filtered = data.filter(course => course.ageLevel === ageLevel);
               
               // Filtrar por estado
               if (statusFilter === "ACTIVE") {
                    filtered = filtered.filter(course => course.status === "ACTIVE");
               } else if (statusFilter === "INACTIVE") {
                    filtered = filtered.filter(course => course.status === "INACTIVE");
               }
               // Si es "ALL", no filtramos por estado
               
               setCourses(filtered);
          } catch (error) {
               console.error("Error al cargar cursos:", error);
          } finally {
               setLoading(false);
          }
     };

     if (!ageLevel) {
          return (
               <div className="p-6">
                    <div className="text-center py-12">
                         <p className="text-red-600">Edad no válida</p>
                    </div>
               </div>
          );
     }

     return (
          <div className="p-6">
               {/* Header con navegación */}
               <div className="mb-6">
                    <button
                         onClick={() => navigate("/docente/cursos")}
                         className="flex items-center gap-2 text-blue-600 hover:text-blue-700 mb-4"
                    >
                         <ArrowLeft className="w-5 h-5" />
                         Volver a selección de edades
                    </button>

                    <div className="flex items-center justify-between">
                         <div>
                              <h1 className="text-2xl font-bold text-gray-800 mb-2">
                                   Gestión Académica - {AGE_LEVEL_LABELS[ageLevel]}
                              </h1>
                              <p className="text-gray-600">
                                   Gestiona cursos, competencias, capacidades y desempeños
                              </p>
                         </div>

                         {/* Filtro de estado */}
                         <div className="flex items-center gap-2 bg-white border border-gray-300 rounded-lg p-1">
                              <Filter className="w-4 h-4 text-gray-500 ml-2" />
                              <button
                                   onClick={() => setStatusFilter("ACTIVE")}
                                   className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                                        statusFilter === "ACTIVE"
                                             ? "bg-green-500 text-white"
                                             : "text-gray-600 hover:bg-gray-100"
                                   }`}
                              >
                                   Activos
                              </button>
                              <button
                                   onClick={() => setStatusFilter("INACTIVE")}
                                   className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                                        statusFilter === "INACTIVE"
                                             ? "bg-red-500 text-white"
                                             : "text-gray-600 hover:bg-gray-100"
                                   }`}
                              >
                                   Inactivos
                              </button>
                              <button
                                   onClick={() => setStatusFilter("ALL")}
                                   className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                                        statusFilter === "ALL"
                                             ? "bg-blue-500 text-white"
                                             : "text-gray-600 hover:bg-gray-100"
                                   }`}
                              >
                                   Todos
                              </button>
                         </div>
                    </div>
               </div>

               {/* Contenido */}
               <CoursesByAge
                    ageLevel={ageLevel}
                    courses={courses}
                    loading={loading}
                    onRefresh={loadCourses}
                    statusFilter={statusFilter}
               />
          </div>
     );
}
