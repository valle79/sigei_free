import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { courseService } from "../services/academicService";
import { AGE_LEVELS, AGE_LEVEL_LABELS } from "../models/academicModel";
import { Eye, BookOpen, GraduationCap, ChevronRight } from "lucide-react";

export default function AcademicPage() {
     const navigate = useNavigate();
     const [selectedAge, setSelectedAge] = useState(null);
     const [courses, setCourses] = useState([]);
     const [loading, setLoading] = useState(false);

     useEffect(() => {
          if (selectedAge) {
               loadCourses();
          }
     }, [selectedAge]);

     const loadCourses = async () => {
          try {
               setLoading(true);
               const data = await courseService.getAll();
               const filtered = data.filter(course => course.ageLevel === selectedAge);
               setCourses(filtered);
          } catch (error) {
               console.error("Error al cargar cursos:", error);
          } finally {
               setLoading(false);
          }
     };

     const handleViewCourse = (courseId) => {
          navigate(`/docente/cursos/${courseId}`);
     };

     return (
          <div className="p-6">
               <div className="mb-6">
                    <h1 className="text-2xl font-bold text-gray-800 mb-2">Cursos</h1>
                    <p className="text-gray-600">
                         Selecciona una edad para ver los cursos disponibles
                    </p>
               </div>

               {/* Botones de selección de edad */}
               <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                    {Object.entries(AGE_LEVELS).map(([key, value]) => (
                         <button
                              key={key}
                              onClick={() => setSelectedAge(value)}
                              className={`group relative p-8 rounded-2xl border-2 transition-all duration-300 ${
                                   selectedAge === value
                                        ? "border-blue-500 bg-gradient-to-br from-blue-50 to-indigo-50 shadow-xl scale-105"
                                        : "border-gray-200 bg-white hover:border-blue-300 hover:shadow-lg hover:scale-102"
                              }`}
                         >
                              <div className="text-center">
                                   <div className="text-6xl mb-4 transform group-hover:scale-110 transition-transform">
                                        {value === AGE_LEVELS.TRES_ANOS && "👶"}
                                        {value === AGE_LEVELS.CUATRO_ANOS && "🧒"}
                                        {value === AGE_LEVELS.CINCO_ANOS && "👦"}
                                   </div>
                                   <h3 className="text-2xl font-bold text-gray-800 mb-2">
                                        {AGE_LEVEL_LABELS[value]}
                                   </h3>
                                   <p className="text-sm text-gray-500">Nivel Inicial</p>
                                   {selectedAge === value && (
                                        <div className="mt-3 text-blue-600 font-medium">
                                             ✓ Seleccionado
                                        </div>
                                   )}
                              </div>
                         </button>
                    ))}
               </div>

               {/* Grid de cursos */}
               {selectedAge && (
                    <div>
                         <div className="mb-4 flex items-center justify-between">
                              <h2 className="text-xl font-bold text-gray-800">
                                   Cursos para {AGE_LEVEL_LABELS[selectedAge]}
                              </h2>
                              <span className="text-sm text-gray-500">
                                   {courses.length} {courses.length === 1 ? 'curso' : 'cursos'}
                              </span>
                         </div>

                         {loading ? (
                              <div className="text-center py-16">
                                   <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-500 border-t-transparent mx-auto mb-4"></div>
                                   <p className="text-gray-500">Cargando cursos...</p>
                              </div>
                         ) : courses.length === 0 ? (
                              <div className="text-center py-16 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-300">
                                   <BookOpen className="w-20 h-20 text-gray-300 mx-auto mb-4" />
                                   <p className="text-gray-600 text-lg font-medium">No hay cursos disponibles</p>
                                   <p className="text-gray-400 text-sm mt-2">para {AGE_LEVEL_LABELS[selectedAge]}</p>
                              </div>
                         ) : (
                              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                   {courses.map((course) => (
                                        <div
                                             key={course.id}
                                             onClick={() => handleViewCourse(course.id)}
                                             className="group bg-white rounded-xl border-2 border-gray-200 hover:border-blue-400 hover:shadow-xl transition-all duration-300 cursor-pointer overflow-hidden"
                                        >
                                             {/* Header con gradiente */}
                                             <div className="bg-gradient-to-r from-blue-500 to-indigo-600 p-6 text-white">
                                                  <div className="flex items-start justify-between mb-3">
                                                       <div className="bg-white/20 backdrop-blur-sm rounded-lg px-3 py-1">
                                                            <span className="text-sm font-bold">{course.code}</span>
                                                       </div>
                                                       <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                                            course.status === "ACTIVE"
                                                                 ? "bg-green-400 text-green-900"
                                                                 : "bg-red-400 text-red-900"
                                                       }`}>
                                                            {course.status === "ACTIVE" ? "Activo" : "Inactivo"}
                                                       </span>
                                                  </div>
                                                  <h3 className="text-xl font-bold mb-2 line-clamp-2">
                                                       {course.name}
                                                  </h3>
                                             </div>

                                             {/* Contenido */}
                                             <div className="p-6">
                                                  <div className="flex items-center gap-2 text-gray-600 mb-4">
                                                       <GraduationCap className="w-5 h-5 text-blue-500" />
                                                       <span className="text-sm font-medium">{course.areaCurricular}</span>
                                                  </div>

                                                  {course.description && (
                                                       <p className="text-sm text-gray-600 mb-4 line-clamp-3">
                                                            {course.description}
                                                       </p>
                                                  )}

                                                  {/* Footer con botón */}
                                                  <div className="pt-4 border-t border-gray-100">
                                                       <div className="flex items-center justify-between text-blue-600 group-hover:text-blue-700">
                                                            <span className="font-medium flex items-center gap-2">
                                                                 <Eye className="w-4 h-4" />
                                                                 Ver competencias
                                                            </span>
                                                            <ChevronRight className="w-5 h-5 transform group-hover:translate-x-1 transition-transform" />
                                                       </div>
                                                  </div>
                                             </div>
                                        </div>
                                   ))}
                              </div>
                         )}
                    </div>
               )}

               {!selectedAge && (
                    <div className="text-center py-20 bg-gradient-to-br from-gray-50 to-blue-50 rounded-2xl border-2 border-dashed border-gray-300">
                         <div className="text-7xl mb-6">📚</div>
                         <p className="text-gray-600 text-xl font-medium mb-2">
                              Selecciona una edad para comenzar
                         </p>
                         <p className="text-gray-400">
                              Elige uno de los botones de arriba
                         </p>
                    </div>
               )}
          </div>
     );
}
