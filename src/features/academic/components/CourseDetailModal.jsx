import { X, BookOpen } from "lucide-react";
import CompetencyTreeView from "./CompetencyTreeView";

export default function CourseDetailModal({ course, onClose }) {
     return (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
               <div className="bg-white rounded-xl shadow-2xl w-full max-w-7xl max-h-[90vh] overflow-hidden flex flex-col">
                    {/* Header */}
                    <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-6">
                         <div className="flex items-start justify-between">
                              <div className="flex-1">
                                   <div className="flex items-center gap-3 mb-2">
                                        <BookOpen className="w-8 h-8" />
                                        <div>
                                             <h2 className="text-2xl font-bold">
                                                  {course.name}
                                             </h2>
                                             <p className="text-blue-100 text-sm mt-1">
                                                  Código: {course.code} • Área: {course.areaCurricular} • Edad: {course.ageLevel}
                                             </p>
                                        </div>
                                   </div>
                              </div>
                              <button
                                   onClick={onClose}
                                   className="text-white hover:bg-white/20 rounded-lg p-2 transition-colors"
                              >
                                   <X className="w-6 h-6" />
                              </button>
                         </div>
                    </div>

                    {/* Content */}
                    <div className="flex-1 overflow-y-auto p-6 bg-gray-50">
                         <CompetencyTreeView course={course} />
                    </div>
               </div>
          </div>
     );
}
