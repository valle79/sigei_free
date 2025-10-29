/**
 * Componente: StudentDetail
 * Muestra los detalles completos de un estudiante
 */

import type { Student } from "../models/student.model";

interface StudentDetailProps {
     student: Student;
}

export function StudentDetail({ student }: StudentDetailProps) {
     const getStatusClass = (status: string) => {
          return status === "ACTIVE"
               ? "bg-green-100 text-green-800"
               : "bg-red-100 text-red-800";
     };

     const getStatusText = (status: string) => {
          return status === "ACTIVE" ? "Activo" : "Inactivo";
     };

     return (
          <div className="bg-white rounded-lg shadow overflow-hidden">
               <div className="px-6 py-4 border-b border-gray-200">
                    <div className="flex justify-between items-center">
                         <h2 className="text-2xl font-bold text-gray-900">
                              {student.personalInfo.names}{" "}
                              {student.personalInfo.lastNames}
                         </h2>
                         <span
                              className={`px-3 py-1 inline-flex text-sm leading-5 font-semibold rounded-full ${getStatusClass(
                                   student.status
                              )}`}
                         >
                              {getStatusText(student.status)}
                         </span>
                    </div>
               </div>

               <div className="px-6 py-4">
                    <dl className="grid grid-cols-1 md:grid-cols-2 gap-6">
                         <div>
                              <dt className="text-sm font-medium text-gray-500">
                                   CUI
                              </dt>
                              <dd className="mt-1 text-sm text-gray-900">
                                   {student.cui}
                              </dd>
                         </div>

                         <div>
                              <dt className="text-sm font-medium text-gray-500">
                                   Tipo de Documento
                              </dt>
                              <dd className="mt-1 text-sm text-gray-900">
                                   {student.personalInfo.documentType}
                              </dd>
                         </div>

                         <div>
                              <dt className="text-sm font-medium text-gray-500">
                                   Número de Documento
                              </dt>
                              <dd className="mt-1 text-sm text-gray-900">
                                   {student.personalInfo.documentNumber}
                              </dd>
                         </div>

                         <div>
                              <dt className="text-sm font-medium text-gray-500">
                                   Género
                              </dt>
                              <dd className="mt-1 text-sm text-gray-900">
                                   {student.personalInfo.gender}
                              </dd>
                         </div>

                         <div>
                              <dt className="text-sm font-medium text-gray-500">
                                   Fecha de Nacimiento
                              </dt>
                              <dd className="mt-1 text-sm text-gray-900">
                                   {new Date(
                                        student.personalInfo.dateOfBirth
                                   ).toLocaleDateString()}
                              </dd>
                         </div>

                         <div>
                              <dt className="text-sm font-medium text-gray-500">
                                   Edad
                              </dt>
                              <dd className="mt-1 text-sm text-gray-900">
                                   {student.personalInfo.age} años
                              </dd>
                         </div>

                         <div className="md:col-span-2">
                              <dt className="text-sm font-medium text-gray-500">
                                   Dirección
                              </dt>
                              <dd className="mt-1 text-sm text-gray-900">
                                   {student.address || "No especificada"}
                              </dd>
                         </div>

                         {student.guardians && student.guardians.length > 0 && (
                              <div className="md:col-span-2">
                                   <dt className="text-sm font-medium text-gray-500 mb-2">
                                        Tutores
                                   </dt>
                                   <dd className="mt-1">
                                        <div className="space-y-2">
                                             {student.guardians.map(
                                                  (guardian, index) => (
                                                       <div
                                                            key={index}
                                                            className="p-3 bg-gray-50 rounded-md"
                                                       >
                                                            <div className="text-sm font-medium text-gray-900">
                                                                 {guardian.names}{" "}
                                                                 {
                                                                      guardian.lastNames
                                                                 }{" "}
                                                                 -{" "}
                                                                 {
                                                                      guardian.relationship
                                                                 }
                                                            </div>
                                                            <div className="text-sm text-gray-500">
                                                                 {
                                                                      guardian.documentType
                                                                 }
                                                                 :{" "}
                                                                 {
                                                                      guardian.documentNumber
                                                                 }
                                                            </div>
                                                            <div className="text-sm text-gray-500">
                                                                 Teléfono:{" "}
                                                                 {guardian.phone}
                                                            </div>
                                                       </div>
                                                  )
                                             )}
                                        </div>
                                   </dd>
                              </div>
                         )}

                    </dl>

               </div>
          </div>

     );

}
