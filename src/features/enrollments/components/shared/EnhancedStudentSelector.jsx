import { useState, useEffect } from "react";
import PropTypes from "prop-types";
import { ChevronDown, User, Plus, Search } from "lucide-react";
import { studentService } from "@/features/students/services/studentService";
import { extractData, isSuccessResponse } from "@/core/api/apiResponse";
import { CreateStudentModal } from "../modals/CreateStudentModal";

/**
 * Selector mejorado de estudiantes con opción de crear nuevo
 */
export function EnhancedStudentSelector({ value, onChange, institutionId, disabled = false }) {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    if (institutionId) {
      fetchStudents(institutionId);
    } else {
      setStudents([]);
    }
  }, [institutionId]);

  const fetchStudents = async (instId) => {
    setLoading(true);
    setError(null);
    try {
      const response = await studentService.getByInstitution(instId);
      const data = isSuccessResponse(response) ? extractData(response) : response;
      setStudents(Array.isArray(data) ? data : []);
    } catch (err) {
      setError("Error al cargar los estudiantes");
      console.error("Error fetching students:", err);
      setStudents([]);
    } finally {
      setLoading(false);
    }
  };

  const filteredStudents = students.filter(student => 
    student.firstName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.lastName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.motherLastName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.documentNumber?.includes(searchTerm) ||
    student.cui?.includes(searchTerm)
  );

  const selectedStudent = students.find(student => student.id === value);

  const handleCreateNew = () => {
    console.log("🔍 handleCreateNew called");
    console.log("🔍 Current showCreateModal:", showCreateModal);
    console.log("🔍 institutionId:", institutionId);
    setShowCreateModal(true);
    console.log("🔍 Modal should be opening...");
    
    // Verificar el estado después de un pequeño delay
    setTimeout(() => {
      console.log("🔍 showCreateModal after setState:", showCreateModal);
    }, 100);
  };

  const handleStudentCreated = (newStudent) => {
    console.log("🔍 Student created callback:", newStudent);
    
    // Agregar el nuevo estudiante a la lista
    setStudents(prev => {
      const updatedStudents = [newStudent, ...prev];
      console.log("🔍 Updated students list:", updatedStudents);
      return updatedStudents;
    });
    
    // Seleccionar automáticamente el nuevo estudiante
    console.log("🔍 Selecting new student with ID:", newStudent.id);
    onChange(newStudent.id);
    
    // Cerrar modal
    setShowCreateModal(false);
    
    console.log("🔍 Student creation process completed");
  };

  const getStudentAge = (birthDate) => {
    if (!birthDate) return null;
    const today = new Date();
    const birth = new Date(birthDate);
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    return age;
  };

  return (
    <>
      <div className="space-y-3">
        {/* Selector principal */}
        <div className="relative">
          <select
            value={value || ""}
            onChange={(e) => {
              e.preventDefault();
              e.stopPropagation();
              
              if (e.target.value === "CREATE_NEW") {
                // Resetear el select inmediatamente
                e.target.value = "";
                handleCreateNew();
                return false;
              } else {
                onChange(e.target.value);
              }
            }}
            disabled={disabled || loading || !institutionId}
            className="w-full px-3 py-2 pr-10 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed appearance-none"
          >
            <option value="">
              {loading ? "Cargando estudiantes..." : 
               !institutionId ? "Seleccione una institución primero" : 
               students.length === 0 ? "No hay estudiantes disponibles" :
               "Seleccione un estudiante"}
            </option>
            
            {filteredStudents.map((student) => (
              <option key={student.id} value={student.id}>
                {student.firstName} {student.lastName} {student.motherLastName} - DNI: {student.documentNumber}
              </option>
            ))}
            
            {/* Opción para crear nuevo estudiante al final */}
            {institutionId && (
              <option value="CREATE_NEW" className="font-medium text-blue-600">
                ➕ Crear nuevo estudiante
              </option>
            )}
          </select>
          
          <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
            <ChevronDown className="h-4 w-4 text-gray-400" />
          </div>
        </div>

        {/* Buscador de estudiantes */}
        {students.length > 0 && (
          <div className="relative">
            <input
              type="text"
              placeholder="Buscar estudiante por nombre, apellido o DNI..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-3 py-2 pl-10 text-sm border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              disabled={disabled}
            />
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
          </div>
        )}

        {/* Información del estudiante seleccionado */}
        {selectedStudent && (
          <div className="p-3 bg-blue-50 rounded-md border border-blue-200">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                <User className="h-5 w-5 text-blue-600" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-blue-900">
                  {selectedStudent.firstName} {selectedStudent.lastName} {selectedStudent.motherLastName}
                </p>
                <p className="text-xs text-blue-700">
                  DNI: {selectedStudent.documentNumber}
                  {selectedStudent.cui && ` • CUI: ${selectedStudent.cui}`}
                  {selectedStudent.birthDate && ` • Edad: ${getStudentAge(selectedStudent.birthDate)} años`}
                </p>
                {selectedStudent.birthDate && (
                  <p className="text-xs text-blue-600">
                    Nacimiento: {new Date(selectedStudent.birthDate).toLocaleDateString()}
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Botón para crear nuevo estudiante (alternativo y más visible) */}
        {institutionId && (
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              handleCreateNew();
            }}
            disabled={disabled}
            className="w-full px-3 py-2 text-sm font-medium text-blue-600 bg-blue-50 border border-blue-200 rounded-md hover:bg-blue-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
          >
            <Plus className="h-4 w-4" />
            ¿No encuentra al estudiante? Crear nuevo
          </button>
        )}

        {error && (
          <p className="text-sm text-red-600">{error}</p>
        )}
      </div>

      {/* Modal para crear estudiante */}
      <CreateStudentModal
        isOpen={showCreateModal}
        onClose={() => {
          console.log("🔍 Modal onClose called");
          setShowCreateModal(false);
        }}
        onStudentCreated={handleStudentCreated}
        institutionId={institutionId}
      />

    </>
  );
}

EnhancedStudentSelector.propTypes = {
  value: PropTypes.string,
  onChange: PropTypes.func.isRequired,
  institutionId: PropTypes.string,
  disabled: PropTypes.bool,
};