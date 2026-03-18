import { useState, useEffect } from "react";
import { useAuth } from "@/core/auth/AuthContext";
import { useNavigate, useParams } from "react-router-dom";
import { courseService } from "../services/academicService";
import { AGE_LEVELS, AGE_LEVEL_LABELS } from "../models/academicModel";
import CoursesByAge from "../components/CoursesByAge";
import { ArrowLeft, Filter } from "lucide-react";

export default function AcademicByAgePage() {
  const { age } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(false)
  const [statusFilter, setStatusFilter] = useState("ACTIVE")

  const ageMapping = {
    "3-anos": AGE_LEVELS.TRES_ANOS,
    "4-anos": AGE_LEVELS.CUATRO_ANOS,
    "5-anos": AGE_LEVELS.CINCO_ANOS,
  }

  const ageLevel = ageMapping[age]

  useEffect(() => {
    if (ageLevel && user?.institutionId) {
      loadCourses()
    }
  }, [ageLevel, statusFilter, user])

  const loadCourses = async () => {
    try {
      setLoading(true)
      // ✅ Filtra por institución del JWT — ya no trae todos los cursos
      const data = await courseService.getActiveByInstitution(user.institutionId)
      const list = Array.isArray(data) ? data : data?.data || []

      // Filtrar por nivel de edad del parámetro de la URL
      let filtered = list.filter(course => course.ageLevel === ageLevel)

      // Filtrar por estado
      if (statusFilter === "ACTIVE") {
        filtered = filtered.filter(c => c.status === "ACTIVE")
      } else if (statusFilter === "INACTIVE") {
        filtered = filtered.filter(c => c.status === "INACTIVE")
      }

      setCourses(filtered)
    } catch (error) {
      console.error("Error al cargar cursos:", error)
    } finally {
      setLoading(false)
    }
  }

  if (!ageLevel) {
    return (
      <div className="p-6">
        <div className="text-center py-12">
          <p className="text-red-600">Edad no válida</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header con botón volver */}
        <div className="mb-8">
          <button
            onClick={() => navigate("/docente/cursos")}
            className="flex items-center gap-2 text-indigo-600 hover:text-indigo-700 font-medium mb-6 transition-colors group"
          >
            <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
            Volver a niveles
          </button>

          <div className="bg-white rounded-3xl shadow-xl p-8 border-2 border-gray-100">
            <div className="flex items-center justify-between flex-wrap gap-6">
              <div className="flex items-center gap-4">
                <div className="p-4 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-2xl shadow-lg">
                  <span className="text-4xl">
                    {age === "3-anos" ? "👶" : age === "4-anos" ? "🧒" : "👦"}
                  </span>
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-gray-900 mb-1">
                    {AGE_LEVEL_LABELS[ageLevel]}
                  </h1>
                  <p className="text-gray-600">
                    Gestiona los cursos de este nivel educativo
                  </p>
                </div>
              </div>

              {/* Filtros mejorados */}
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 text-gray-500 text-sm font-medium">
                  <Filter className="w-4 h-4" />
                  <span>Filtrar:</span>
                </div>
                <div className="flex gap-2 bg-gray-100 p-1 rounded-xl">
                  {["ACTIVE", "INACTIVE", "ALL"].map(f => (
                    <button
                      key={f}
                      onClick={() => setStatusFilter(f)}
                      className={`px-5 py-2 rounded-lg text-sm font-semibold transition-all ${
                        statusFilter === f
                          ? f === "ACTIVE" 
                            ? "bg-gradient-to-r from-green-500 to-emerald-600 text-white shadow-lg" 
                            : f === "INACTIVE" 
                            ? "bg-gradient-to-r from-red-500 to-rose-600 text-white shadow-lg"
                            : "bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-lg"
                          : "text-gray-600 hover:bg-white hover:shadow-md"
                      }`}
                    >
                      {f === "ACTIVE" ? "✓ Activos" : f === "INACTIVE" ? "✗ Inactivos" : "Todos"}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Componente de cursos */}
        <CoursesByAge
          ageLevel={ageLevel}
          courses={courses}
          loading={loading}
          onRefresh={loadCourses}
          statusFilter={statusFilter}
        />
      </div>
    </div>
  )
}