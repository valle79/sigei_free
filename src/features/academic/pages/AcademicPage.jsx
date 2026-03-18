import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/core/auth/AuthContext";
import { courseService } from "../services/academicService";
import { AGE_LEVELS, AGE_LEVEL_LABELS } from "../models/academicModel";
import { BookOpen } from "lucide-react";

export default function AcademicPage() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [courseCounts, setCourseCounts] = useState({})
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (user?.institutionId) {
      loadCourseCounts()
    }
  }, [user])

  const loadCourseCounts = async () => {
    try {
      setLoading(true)
      const data = await courseService.getActiveByInstitution(user.institutionId)
      const list = Array.isArray(data) ? data : data?.data || []

      const counts = {}
      Object.values(AGE_LEVELS).forEach(level => {
        counts[level] = list.filter(c => c.ageLevel === level && c.status === "ACTIVE").length
      })
      setCourseCounts(counts)
    } catch (error) {
      console.error("Error al cargar cursos:", error)
    } finally {
      setLoading(false)
    }
  }

  // Solo mostrar 4 años
  const availableLevels = Object.entries(AGE_LEVELS).filter(([key, value]) => value === "4 años")

  const ageRouteMapping = {
    [AGE_LEVELS.TRES_ANOS]: "3-anos",
    [AGE_LEVELS.CUATRO_ANOS]: "4-anos",
    [AGE_LEVELS.CINCO_ANOS]: "5-anos",
  }

  const ageEmojis = {
    [AGE_LEVELS.TRES_ANOS]: "👶",
    [AGE_LEVELS.CUATRO_ANOS]: "🧒",
    [AGE_LEVELS.CINCO_ANOS]: "👦",
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-10">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-3 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-xl shadow-lg">
              <BookOpen className="text-white" size={32} />
            </div>
            <div>
              <h1 className="text-4xl font-bold text-gray-900">Gestión Académica</h1>
              <p className="text-gray-600 mt-1">
                Administra cursos, competencias y desempeños por nivel de edad
              </p>
            </div>
          </div>
        </div>

        {/* Cards de niveles */}
        {loading ? (
          <div className="flex justify-center items-center py-20">
            <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-indigo-600" />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-1 max-w-2xl mx-auto gap-8 mb-10">
            {availableLevels.map(([key, value]) => (
            <button
              key={key}
              onClick={() => navigate(`/docente/cursos/${ageRouteMapping[value]}`)}
              className="group relative overflow-hidden rounded-3xl bg-white shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2"
            >
              {/* Gradiente superior */}
              <div className="h-3 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500" />
              
              <div className="p-8 text-center">
                {/* Emoji con animación */}
                <div className="text-7xl mb-6 transform group-hover:scale-125 group-hover:rotate-12 transition-all duration-300">
                  {ageEmojis[value]}
                </div>
                
                {/* Título */}
                <h3 className="text-3xl font-bold text-gray-900 mb-2 group-hover:text-indigo-600 transition-colors">
                  {AGE_LEVEL_LABELS[value]}
                </h3>
                
                <p className="text-gray-500 text-sm font-medium mb-4">Educación Inicial</p>
                
                {/* Badge de cursos */}
                {!loading && (
                  <div className="inline-flex items-center gap-2 bg-gradient-to-r from-indigo-100 to-purple-100 text-indigo-700 px-5 py-2 rounded-full font-bold text-lg shadow-md">
                    <BookOpen size={20} />
                    <span>{courseCounts[value] || 0} cursos</span>
                  </div>
                )}
                
                {loading && (
                  <div className="inline-block">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600" />
                  </div>
                )}
              </div>

              {/* Efecto hover */}
              <div className="absolute inset-0 bg-gradient-to-br from-indigo-600/0 to-purple-600/0 group-hover:from-indigo-600/5 group-hover:to-purple-600/5 transition-all duration-300" />
            </button>
          ))}
          </div>
        )}

        {/* Info card */}
        <div className="bg-white rounded-3xl shadow-xl p-10 text-center border-2 border-gray-100">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-indigo-100 to-purple-100 rounded-full mb-6">
            <span className="text-4xl">📚</span>
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-3">
            Gestión Curricular Completa
          </h2>
          <p className="text-gray-600 max-w-2xl mx-auto leading-relaxed">
            Selecciona un nivel de edad para gestionar cursos, competencias, capacidades y desempeños. 
            Organiza el contenido académico de forma estructurada y eficiente.
          </p>
          
          {/* Features */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-8">
            {[
              { icon: "📖", label: "Cursos" },
              { icon: "🎯", label: "Competencias" },
              { icon: "💡", label: "Capacidades" },
              { icon: "⭐", label: "Desempeños" }
            ].map((item, idx) => (
              <div key={idx} className="p-4 bg-gradient-to-br from-gray-50 to-indigo-50 rounded-xl">
                <div className="text-3xl mb-2">{item.icon}</div>
                <p className="text-sm font-semibold text-gray-700">{item.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}