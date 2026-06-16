import { useState, useEffect } from "react";
import PropTypes from "prop-types";
import { ChevronDown, User, Plus, Search, AlertCircle, CheckCircle, Info } from "lucide-react";
import { studentService } from "@/features/students/services/studentService";
import { enrollmentService } from "../../services/enrollmentService";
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
  const [searchResult, setSearchResult] = useState(null);
  const [searching, setSearching] = useState(false);
  const [docType, setDocType] = useState("DNI");

  useEffect(() => {
    if (institutionId) {
      fetchStudents(institutionId);
    } else {
      setStudents([]);
      setSearchTerm("");
      setSearchResult(null);
    }
  }, [institutionId]);

  const fetchStudents = async (instId) => {
    setLoading(true);
    setError(null);
    try {
      if (process.env.NODE_ENV === 'development') {
        console.log("📚 Cargando estudiantes para institución:", instId);
      }
      const response = await studentService.getByInstitution(instId);
      const data = isSuccessResponse(response) ? extractData(response) : response;
      const studentsList = Array.isArray(data) ? data : [];
      if (process.env.NODE_ENV === 'development') {
        console.log("📚 Estudiantes cargados:", studentsList.length);
      }
      setStudents(studentsList);
    } catch (err) {
      setError("Error al cargar los estudiantes");
      console.error("❌ Error fetching students:", err);
      setStudents([]);
    } finally {
      setLoading(false);
    }
  };

  // Buscar estudiante por documento cuando se presiona Enter
  const handleSearchKeyPress = async (e) => {
    if (e.key === 'Enter' && searchTerm.trim()) {
      e.preventDefault();
      await searchStudentByDocument(searchTerm.trim());
    }
  };

  const searchStudentByDocument = async (doc) => {
    if (docType === "DNI") {
      if (doc.length !== 8 || !/^\d+$/.test(doc)) {
        setSearchResult({
          type: 'error',
          message: 'El DNI debe tener exactamente 8 dígitos numéricos'
        });
        return;
      }
    } else {
      if (doc.length < 1 || doc.length > 16) {
        setSearchResult({
          type: 'error',
          message: 'El Carné de Extranjería debe tener entre 1 y 16 caracteres'
        });
        return;
      }
    }

    setSearching(true);
    setSearchResult(null);

    try {
      if (process.env.NODE_ENV === 'development') {
        console.log(`🔍 Buscando estudiante por ${docType}:`, doc);
      }
      
      // Buscar en la lista local primero
      const localStudent = students.find(s => s.documentNumber === doc);
      
      if (localStudent) {
        if (process.env.NODE_ENV === 'development') {
          console.log("✅ Estudiante encontrado:", localStudent.firstName, localStudent.lastName);
        }
        
        // Verificar si ya está matriculado
        try {
          const enrollmentsResponse = await enrollmentService.getByStudent(localStudent.id);
          const enrollments = isSuccessResponse(enrollmentsResponse) ? extractData(enrollmentsResponse) : enrollmentsResponse;
          
          const activeEnrollment = Array.isArray(enrollments) && enrollments.find(
            e => e.institutionId === institutionId && (e.enrollmentStatus === 'ACTIVE' || e.enrollmentStatus === 'PENDING')
          );

          if (activeEnrollment) {
            setSearchResult({
              type: 'warning',
              message: "Este estudiante ya cuenta con una matrícula activa",
              student: localStudent,
              enrollment: activeEnrollment
            });
          } else {
            // Estudiante encontrado y no matriculado
            setSearchResult({
              type: 'success',
              message: 'Estudiante encontrado y disponible para matrícula',
              student: localStudent
            });
            onChange(localStudent.id, localStudent);
          }
        } catch (err) {
          console.error("❌ Error al verificar matrículas:", err);
          // Si falla la verificación, permitir seleccionar el estudiante
          setSearchResult({
            type: 'success',
            message: 'Estudiante encontrado',
            student: localStudent
          });
          onChange(localStudent.id, localStudent);
        }
      } else {
        // No encontrado en lista local
        setSearchResult({
          type: 'info',
          message: `No se encontró estudiante con ${docType} ${doc} en esta institución`,
          showCreateButton: true
        });
      }
    } catch (err) {
      console.error("❌ Error en búsqueda:", err);
      setSearchResult({
        type: 'error',
        message: 'Error al buscar el estudiante'
      });
    } finally {
      setSearching(false);
    }
  };

  // Filtrar estudiantes basado en el término de búsqueda
  const filteredStudents = searchTerm.trim() 
    ? students.filter(student => {
        const searchLower = searchTerm.toLowerCase();
        const fullName = `${student.firstName || ''} ${student.lastName || ''} ${student.motherLastName || ''}`.toLowerCase();
        const documentNumber = student.documentNumber || '';
        const cui = student.cui || '';
        
        return fullName.includes(searchLower) || 
               documentNumber.includes(searchTerm) || 
               cui.includes(searchTerm);
      })
    : students;

  const selectedStudent = students.find(student => student.id === value);

  const handleCreateNew = () => {
    if (process.env.NODE_ENV === 'development') {
      console.log("➕ Abriendo modal para crear estudiante");
    }
    setShowCreateModal(true);
  };

  const handleStudentCreated = (newStudent) => {
    if (process.env.NODE_ENV === 'development') {
      console.log("✅ Estudiante creado:", newStudent.firstName, newStudent.lastName, "ID:", newStudent.id);
    }
    
    // Validar que el estudiante tenga los campos necesarios
    if (!newStudent.id) {
      console.error("❌ El estudiante creado no tiene ID:", newStudent);
      return;
    }
    
    // Agregar el nuevo estudiante al inicio de la lista
    setStudents(prev => {
      // Verificar que no exista ya en la lista (por si acaso)
      const exists = prev.some(s => s.id === newStudent.id);
      if (exists) {
        if (process.env.NODE_ENV === 'development') {
          console.log("⚠️ El estudiante ya existe en la lista, no se duplicará");
        }
        return prev;
      }
      
      const updatedList = [newStudent, ...prev];
      if (process.env.NODE_ENV === 'development') {
        console.log("📋 Lista de estudiantes actualizada. Total:", updatedList.length);
      }
      return updatedList;
    });
    
    // Seleccionar automáticamente el nuevo estudiante
    // Pasar tanto el ID como el objeto completo para que se auto-complete la edad
    onChange(newStudent.id, newStudent);
    
    if (process.env.NODE_ENV === 'development') {
      console.log("✅ Estudiante seleccionado automáticamente");
    }
    
    // Cerrar modal
    setShowCreateModal(false);
    
    // Limpiar búsqueda y resultados
    setSearchTerm("");
    setSearchResult({
      type: 'success',
      message: `Estudiante ${newStudent.firstName} ${newStudent.lastName} creado y seleccionado exitosamente`,
      student: newStudent
    });
    
    // Limpiar el mensaje de éxito después de 3 segundos
    setTimeout(() => {
      setSearchResult(null);
    }, 3000);
  };

  const getStatusLabel = (status) => {
    const labels = { ACTIVE: "Activo", INACTIVE: "Inactivo", PENDING: "Pendiente", CANCELLED: "Cancelado" };
    return labels[status] || status;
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
        {/* Buscador de estudiantes */}
        {students.length > 0 && (
          <div className="space-y-2">
            {/* Selector de tipo de documento */}
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-gray-500">Tipo de documento:</span>
              <div className="flex bg-gray-100 rounded-lg p-0.5">
                <button
                  type="button"
                  onClick={() => { setDocType("DNI"); setSearchResult(null); }}
                  className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${
                    docType === "DNI" ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-700"
                  }`}
                >
                  DNI
                </button>
                <button
                  type="button"
                  onClick={() => { setDocType("CE"); setSearchResult(null); }}
                  className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${
                    docType === "CE" ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-700"
                  }`}
                >
                  C. Extranjería
                </button>
              </div>
            </div>
            <div className="relative">
              <input
                type="text"
                placeholder={docType === "DNI" ? `🔍 Buscar por DNI (8 dígitos) o nombre...` : `🔍 Buscar por Carné de Extranjería o nombre...`}
                value={searchTerm}
                maxLength={docType === "DNI" ? 8 : 16}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setSearchResult(null);
                }}
                onKeyPress={handleSearchKeyPress}
                className="w-full px-3 py-2 pl-10 text-sm border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                disabled={disabled || searching}
              />
              <Search className={`absolute left-3 top-2.5 h-4 w-4 ${searching ? 'animate-pulse text-blue-500' : 'text-gray-400'}`} />
              {searchTerm && !searching && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchTerm("");
                    setSearchResult(null);
                  }}
                  className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-600"
                >
                  ✕
                </button>
              )}
            </div>
          </div>
        )}

        {/* Resultado de búsqueda por DNI */}
        {searchResult && (
          <div className={`rounded-md p-3 text-sm border ${
            searchResult.type === 'success' ? 'bg-green-50 border-green-200' :
            searchResult.type === 'warning' ? 'bg-yellow-50 border-yellow-200' :
            searchResult.type === 'error' ? 'bg-red-50 border-red-200' :
            'bg-blue-50 border-blue-200'
          }`}>
            <div className="flex items-start gap-2">
              {searchResult.type === 'success' && <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0 mt-0.5" />}
              {searchResult.type === 'warning' && <AlertCircle className="w-4 h-4 text-yellow-500 flex-shrink-0 mt-0.5" />}
              {searchResult.type === 'error' && <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />}
              {searchResult.type === 'info' && <Info className="w-4 h-4 text-blue-500 flex-shrink-0 mt-0.5" />}
              <div className="flex-1 min-w-0">
                <p className={`font-medium ${
                  searchResult.type === 'success' ? 'text-green-800' :
                  searchResult.type === 'warning' ? 'text-yellow-800' :
                  searchResult.type === 'error' ? 'text-red-800' :
                  'text-blue-800'
                }`}>
                  {searchResult.message}
                </p>
                {searchResult.student && (
                  <p className="text-xs mt-1 text-gray-700">
                    {searchResult.student.firstName} {searchResult.student.lastName} {searchResult.student.motherLastName}
                  </p>
                )}
                {searchResult.showCreateButton && (
                  <button
                    type="button"
                    onClick={handleCreateNew}
                    className="mt-2 text-blue-600 hover:text-blue-800 font-medium text-xs"
                  >
                    ➕ Crear nuevo estudiante con este {docType}
                  </button>
                )}
              </div>
            </div>
            {searchResult.type === 'warning' && searchResult.enrollment && (
              <div className="mt-3 pt-3 border-t border-yellow-200">
                <p className="text-xs font-semibold text-yellow-700 mb-2 uppercase tracking-wider">Matrícula existente</p>
                <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs">
                  <div>
                    <span className="text-yellow-600">Institución:</span>
                    <p className="font-medium text-yellow-800 truncate">{searchResult.enrollment.institutionName || '—'}</p>
                  </div>
                  <div>
                    <span className="text-yellow-600">Aula:</span>
                    <p className="font-medium text-yellow-800">{searchResult.enrollment.classroomName || '—'}</p>
                  </div>
                  <div>
                    <span className="text-yellow-600">Año:</span>
                    <p className="font-medium text-yellow-800">{searchResult.enrollment.academicYear || '—'}</p>
                  </div>
                  <div>
                    <span className="text-yellow-600">Turno:</span>
                    <p className="font-medium text-yellow-800">{searchResult.enrollment.shift || '—'}</p>
                  </div>
                  <div>
                    <span className="text-yellow-600">Estado:</span>
                    <p className="font-medium text-yellow-800">{getStatusLabel(searchResult.enrollment.enrollmentStatus)}</p>
                  </div>
                  {searchResult.enrollment.section && (
                    <div>
                      <span className="text-yellow-600">Sección:</span>
                      <p className="font-medium text-yellow-800">{searchResult.enrollment.section}</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Mostrar resultados de búsqueda si hay término de búsqueda */}
        {searchTerm && filteredStudents.length > 0 && !searchResult && (
          <div className="bg-blue-50 border border-blue-200 rounded-md p-2 text-sm text-blue-800">
            <p className="font-medium">
              {filteredStudents.length} estudiante{filteredStudents.length !== 1 ? 's' : ''} encontrado{filteredStudents.length !== 1 ? 's' : ''}
            </p>
            <p className="text-xs mt-1">
              💡 Presione Enter para buscar por {docType} exacto
            </p>
          </div>
        )}

        {/* Mensaje si no hay resultados */}
        {searchTerm && filteredStudents.length === 0 && students.length > 0 && !searchResult && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-md p-3 text-sm text-yellow-800">
            <p className="font-medium">No se encontraron estudiantes con "{searchTerm}"</p>
            <p className="text-xs mt-1">
              💡 Presione Enter para buscar por {docType} exacto
            </p>
            <button
              type="button"
              onClick={handleCreateNew}
              className="mt-2 text-blue-600 hover:text-blue-800 font-medium"
            >
              ➕ ¿Desea crear un nuevo estudiante?
            </button>
          </div>
        )}

        {/* Selector principal */}
        <div className="relative">
          <select
            value={value || ""}
            onChange={(e) => {
              const selectedValue = e.target.value;
              
              if (selectedValue === "CREATE_NEW") {
                // Resetear el select
                e.target.value = "";
                handleCreateNew();
              } else if (selectedValue) {
                // Encontrar el estudiante seleccionado y pasar sus datos completos
                const selectedStudent = students.find(s => s.id === selectedValue);
                
                // IMPORTANTE: Siempre pasar ambos parámetros (studentId y studentData)
                // Esto permite que el formulario auto-complete la edad y otros campos
                onChange(selectedValue, selectedStudent || null);
                setSearchResult(null);
              } else {
                // Si se deselecciona (valor vacío), pasar null para ambos
                onChange("", null);
                setSearchResult(null);
              }
            }}
            disabled={disabled || loading || !institutionId}
            className="w-full px-3 py-2 pr-10 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed appearance-none"
          >
            <option value="">
              {loading ? "Cargando estudiantes..." : 
               !institutionId ? "Seleccione una institución primero" : 
               students.length === 0 ? "No hay estudiantes disponibles" :
               searchTerm ? `Seleccione de ${filteredStudents.length} resultado(s)` :
               "Seleccione un estudiante"}
            </option>
            
            {filteredStudents.map((student) => (
              <option key={student.id} value={student.id}>
                {student.firstName} {student.lastName} {student.motherLastName} - DNI: {student.documentNumber}
              </option>
            ))}
            
            {/* Opción para crear nuevo estudiante */}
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
                  {selectedStudent.dateOfBirth && ` • Edad: ${getStudentAge(selectedStudent.dateOfBirth)} años`}
                </p>
                {selectedStudent.dateOfBirth && (
                  <p className="text-xs text-blue-600">
                    Nacimiento: {new Date(selectedStudent.dateOfBirth).toLocaleDateString()}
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
            onClick={handleCreateNew}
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
        onClose={() => setShowCreateModal(false)}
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