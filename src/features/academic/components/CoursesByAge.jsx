import { useState } from "react";
import { AGE_LEVEL_LABELS, CURRICULAR_AREA_LABELS } from "../models/academicModel";
import CourseDetailModal from "./CourseDetailModal";
import { BookOpen, ChevronRight, Layers } from "lucide-react";

export default function CoursesByAge({ ageLevel, courses, loading, onRefresh }) {
     const [selectedCourse, setSelectedCourse] = useState(null);
     const [showModal, setShowModal] = useState(false);

     const handleCourseClick = (course) => {
          setSelectedCourse(course);
          setShowModal(true);
     };

     const handleCloseModal = () => {
          setShowModal(false);
          setSelectedCourse(null);
          onRefresh();
     };

     if (loading) {
          return (
               <div className="text-center py-16">
                    <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-500 border-t-transparent mx-auto"></div>
                    <p className="text-gray-500 mt-4 text-lg">Cargando cursos...</p>
               </div>
          );
     }

     if (courses.length === 0) {
          return (
               <div className="text-center py-16 bg-white rounded-xl border-2 border-dashed border-gray-300 shadow-sm">
                    <BookOpen className="w-20 h-20 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-600 text-lg font-medium">
                         No hay cursos disponibles
                    </p>
                    <p className="text-gray-400 text-sm mt-2">
                         para {AGE_LEVEL_LABELS[ageLevel]}
                    </p>
               </div>
          );
     }

     return (
          <>
               <div className="bg-white rounded-xl shadow-sm border border-gray-200">
                    <div className="p-6 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-indigo-50">
                         <div className="flex items-center justify-between">
                              <div>
                                   <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                                        <Layers className="w-6 h-6 text-blue-600" />
                                        Cursos para {AGE_LEVEL_LABELS[ageLevel]}
                                   </h2>
                                   <p className="text-sm text-gray-600 mt-1">
                                        Selecciona un curso para gestionar competencias, capacidades y desempeños
                                   </p>
                              </div>
                              <div className="bg-blue-600 text-white px-4 py-2 rounded-lg font-bold text-lg">
                                   {courses.length}
                              </div>
                         </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-6">
                         {courses.map((course) => (
                              <div
                                   key={course.id}
                                   onClick={() => handleCourseClick(course)}
                                   className="group relative bg-white border-2 border-gray-200 rounded-xl p-5 hover:border-blue-400 hover:shadow-lg transition-all cursor-pointer overflow-hidden"
                              >
                                   {/* Decorative gradient */}
                                   <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-blue-100 to-transparent rounded-bl-full opacity-0 group-hover:opacity-100 transition-opacity"></div>
                                   
                                   <div className="relative">
                                        <div className="flex items-start justify-between mb-3">
                                             <div className="flex items-center gap-2">
                                                  <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center group-hover:bg-blue-200 transition-colors">
                                                       <BookOpen className="w-5 h-5 text-blue-600" />
                                                  </div>
                                                  <span className="text-xs font-semibold bg-blue-100 text-blue-700 px-2 py-1 rounded">
                                                       {course.code}
                                                  </span>
                                             </div>
                                        </div>
                                        
                                        <h3 className="font-bold text-gray-800 mb-2 text-lg group-hover:text-blue-600 transition-colors">
                                             {course.name}
                                        </h3>
                                        
                                        <p className="text-sm text-gray-600 mb-3 flex items-center gap-1">
                                             <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                                             {CURRICULAR_AREA_LABELS[course.areaCurricular] || course.areaCurricular}
                                        </p>

                                        {course.description && (
                                             <p className="text-xs text-gray-500 line-clamp-2 mb-3">
                                                  {course.description}
                                             </p>
                                        )}

                                        <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                                             <span className="text-xs text-gray-400">
                                                  Click para gestionar
                                             </span>
                                             <ChevronRight className="w-5 h-5 text-blue-600 group-hover:translate-x-1 transition-transform" />
                                        </div>
                                   </div>
                              </div>
                         ))}
                    </div>
               </div>

               {showModal && selectedCourse && (
                    <CourseDetailModal
                         course={selectedCourse}
                         onClose={handleCloseModal}
                    />
               )}
          </>
     );
}
