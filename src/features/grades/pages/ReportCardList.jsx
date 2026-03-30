import { useState, useEffect, useMemo } from 'react'
import { useAuth } from '@/core/auth/AuthContext'
import apiClient from '@/core/api/apiClient'
import { reportCardsService } from '../services/ReportCard.service'
import { generarBoletaIndividual, generarBoletasMasivas } from '../services/reportCardGenerator.service'
import { getCurrentPeriodNumber, getPeriodLabel } from '@/core/utils/periodUtils'
import { ENDPOINTS } from '@/core/api/endpoints'

const PAGE_SIZE = 10

const IconGenerar = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
  </svg>
)

const IconVer = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
  </svg>
)

const IconEditar = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
  </svg>
)

const IconEliminar = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
  </svg>
)

const IconPDF = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
  </svg>
)

async function cargarCursosConCompetencias(institutionId, classroomAge) {
  const encoded = encodeURIComponent(classroomAge)
  const url = '/api/v1/courses/institution/' + institutionId + '/age-level/' + encoded + '/active'
  const { data: coursesData } = await apiClient.get(url)
  const courses = Array.isArray(coursesData) ? coursesData : (coursesData?.data || [])

  console.log('[ReportCardList] Courses:', courses)

  const conComp = []
  for (const course of courses) {
    try {
      // ✅ Opción B: usar la ruta que el gateway ya enruta (/api/v1/bulk/)
      const { data: bulkData } = await apiClient.get('/api/v1/bulk/course/' + course.id)
      console.log('[ReportCardList] bulk para curso', course.id, ':', bulkData)
      conComp.push({
        id: course.id,
        name: course.name,
        competencies: bulkData?.competencies || []
      })
    } catch (e) {
      console.warn('[ReportCardList] No se pudo cargar bulk para curso', course.id, e.message)
    }
  }
  return conComp
}

export function ReportCardList() {
  const { user } = useAuth()

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [classroom, setClassroom] = useState(null)
  const [students, setStudents] = useState([])
  const [institution, setInstitution] = useState(null)
  const [cursosConCompetencias, setCursosConCompetencias] = useState([])
  const [boletasPorEstudiante, setBoletasPorEstudiante] = useState({})
  const [generando, setGenerando] = useState(false)
  const [generandoId, setGenerandoId] = useState(null)
  const [progreso, setProgreso] = useState({ current: 0, total: 0 })
  const [periodNumber] = useState(getCurrentPeriodNumber('BIMESTRE'))
  const [academicYear] = useState(new Date().getFullYear())

  useEffect(() => {
    if (user && user.institutionId) loadAll()
  }, [user])

  const loadAll = async () => {
    try {
      setLoading(true)
      setError(null)

      try {
        const { data } = await apiClient.get(ENDPOINTS.INSTITUTIONS.BY_ID(user.institutionId))
        setInstitution(data?.data || data)
      } catch (_e) {}

      let cl = null
      try {
        const { data: clData } = await apiClient.get(ENDPOINTS.CLASSROOMS.BY_INSTITUTION(user.institutionId))
        const classrooms = clData?.data || clData || []
        cl = Array.isArray(classrooms) ? classrooms[0] : null
        setClassroom(cl)
      } catch (err) {
        console.warn('[ReportCardList] Aulas:', err.message)
      }

      if (cl) {
        try {
          const { data: stData } = await apiClient.get(ENDPOINTS.STUDENTS.BY_CLASSROOM(cl.id))
          const list = stData?.data || stData || []
          setStudents(Array.isArray(list) ? list : [])
        } catch (err) {
          console.warn('[ReportCardList] Estudiantes:', err.message)
        }

        try {
          const conComp = await cargarCursosConCompetencias(user.institutionId, cl.classroomAge)
          console.log('[ReportCardList] CursosConCompetencias:', conComp.length)
          setCursosConCompetencias(conComp)
        } catch (err) {
          console.warn('[ReportCardList] Cursos:', err.message)
        }

        try {
          const boletas = await reportCardsService.getMyReportCards(cl.id)
          const arr = Array.isArray(boletas) ? boletas : []
          const idx = {}
          arr.forEach(b => {
            if (!idx[b.studentId]) idx[b.studentId] = []
            idx[b.studentId].push(b)
          })
          setBoletasPorEstudiante(idx)
        } catch (_e) {}
      }
    } catch (err) {
      console.error('[ReportCardList]', err)
      setError('Error al cargar los datos.')
    } finally {
      setLoading(false)
    }
  }

  const getCursos = async () => {
    if (cursosConCompetencias.length) return cursosConCompetencias
    if (!classroom) return []
    const conComp = await cargarCursosConCompetencias(user.institutionId, classroom.classroomAge)
    setCursosConCompetencias(conComp)
    return conComp
  }

  const handleGenerarIndividual = async (student) => {
    try {
      setGenerando(true)
      setGenerandoId(student.id)
      const cursos = await getCursos()
      if (!classroom) { alert('No se encontro el aula.'); return }
      if (!cursos.length) { alert('No se pudieron cargar los cursos.'); return }
      await generarBoletaIndividual({
        student, classroom, user, institution,
        cursosConCompetencias: cursos,
        periodNumber, academicYear, reportCardsService,
      })
      await loadAll()
    } catch (err) {
      console.error('[ReportCardList] Error generando:', err)
      alert('Error: ' + err.message)
    } finally {
      setGenerando(false)
      setGenerandoId(null)
    }
  }

  const handleGenerarMasivo = async () => {
    if (!students.length) { alert('No hay estudiantes'); return }
    if (!window.confirm('Generar boletas para ' + students.length + ' estudiantes?')) return
    try {
      setGenerando(true)
      setProgreso({ current: 0, total: students.length })
      const cursos = await getCursos()
      if (!cursos.length) { alert('No se pudieron cargar los cursos.'); return }
      const res = await generarBoletasMasivas({
        students, classroom, user, institution,
        cursosConCompetencias: cursos,
        periodNumber, academicYear, reportCardsService,
        onProgress: (c, t) => setProgreso({ current: c, total: t }),
      })
      const ok = res.filter(r => r.success).length
      const fail = res.filter(r => !r.success).length
      alert(ok + ' generadas, ' + fail + ' con error.')
      await loadAll()
    } catch (err) {
      alert('Error: ' + err.message)
    } finally {
      setGenerando(false)
      setProgreso({ current: 0, total: 0 })
    }
  }

  const filtered = useMemo(() => {
    if (!searchQuery.trim()) return students
    const q = searchQuery.toLowerCase()
    return students.filter(s =>
      (s.firstName + ' ' + s.lastName + ' ' + (s.motherLastName || '')).toLowerCase().includes(q) ||
      (s.cui || '').toLowerCase().includes(q)
    )
  }, [students, searchQuery])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const paginated = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600" />
      </div>
    )
  }

  const progresoWidth = progreso.total > 0 ? String(Math.round(progreso.current / progreso.total * 100)) + '%' : '0%'

  return (
    <div className="max-w-7xl mx-auto">

      <div className="mb-6 flex justify-between items-start flex-wrap gap-3">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Libretas de Notas</h1>
          <p className="mt-1 text-sm text-gray-500">
            Aula: <strong>{classroom ? classroom.classroomName : '—'}</strong>
            {' · '}
            {getPeriodLabel('BIMESTRE', periodNumber)} {academicYear}
            {' · '}
            {students.length} estudiantes
          </p>
        </div>
        <button
          onClick={handleGenerarMasivo}
          disabled={generando || !students.length}
          className="flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-green-600 hover:bg-green-700 rounded-lg shadow disabled:opacity-50 transition-colors"
        >
          <IconGenerar />
          {generando && progreso.total > 0 ? 'Generando ' + progreso.current + '/' + progreso.total + '...' : 'Generar Boletas Masivas'}
        </button>
      </div>

      {generando && progreso.total > 0 && (
        <div className="mb-4 p-4 bg-blue-50 border border-blue-200 rounded-xl">
          <div className="flex justify-between text-sm text-blue-700 mb-2">
            <span>Generando boletas...</span>
            <span>{progreso.current} / {progreso.total}</span>
          </div>
          <div className="w-full bg-blue-200 rounded-full h-2">
            <div className="bg-blue-600 h-2 rounded-full transition-all duration-300" style={{ width: progresoWidth }} />
          </div>
        </div>
      )}

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700 flex justify-between">
          <span>{error}</span>
          <button onClick={loadAll} className="underline">Reintentar</button>
        </div>
      )}

      <div className="flex gap-3 mb-4">
        <input
          type="text"
          placeholder="Buscar estudiante por nombre o codigo..."
          value={searchQuery}
          onChange={e => { setSearchQuery(e.target.value); setCurrentPage(1) }}
          className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
        />
        <button onClick={loadAll} className="px-4 py-2 border border-gray-300 text-gray-600 rounded-lg text-sm hover:bg-gray-50 transition-colors">
          Actualizar
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <table className="min-w-full divide-y divide-gray-100">
          <thead>
            <tr className="bg-gray-50">
              <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Estudiante</th>
              <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">CUI</th>
              <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Periodo</th>
              <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Estado</th>
              <th className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">PDF</th>
              <th className="px-5 py-3 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {paginated.length === 0 && (
              <tr>
                <td colSpan={6} className="px-6 py-16 text-center text-sm text-gray-400">
                  No hay estudiantes registrados en esta aula
                </td>
              </tr>
            )}
            {paginated.map(student => {
              const boletas = boletasPorEstudiante[student.id] || []
              const boletaActual = boletas.find(b => b.periodNumber === periodNumber && b.academicYear === academicYear)
              const tieneBoletaHoy = !!boletaActual
              const isGenerandoEste = generandoId === student.id
              const pdfUrl = boletaActual ? boletaActual.pdfUrl : null

              return (
                <tr key={student.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-semibold text-xs flex-shrink-0">
                        {student.firstName ? student.firstName[0] : ''}{student.lastName ? student.lastName[0] : ''}
                      </div>
                      <p className="text-sm font-medium text-gray-900">
                        {student.lastName} {student.motherLastName}, {student.firstName}
                      </p>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-sm text-gray-500 font-mono">{student.cui || '—'}</td>
                  <td className="px-5 py-4 text-sm text-gray-600">{getPeriodLabel('BIMESTRE', periodNumber)} {academicYear}</td>
                  <td className="px-5 py-4">
                    {tieneBoletaHoy ? (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-700">
                        <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
                        Generada
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-700">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                        Pendiente
                      </span>
                    )}
                  </td>
                  <td className="px-5 py-4">
                    {pdfUrl ? (
                      <a href={pdfUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-600 hover:text-blue-800 transition-colors">
                        <IconPDF />
                        Ver PDF
                      </a>
                    ) : (
                      <span className="text-xs text-gray-400">—</span>
                    )}
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => handleGenerarIndividual(student)}
                        disabled={generando}
                        title={tieneBoletaHoy ? 'Regenerar boleta' : 'Generar boleta'}
                        className={'p-1.5 rounded-lg transition-colors disabled:opacity-40 ' + (tieneBoletaHoy ? 'text-amber-600 hover:bg-amber-50' : 'text-green-600 hover:bg-green-50')}
                      >
                        {isGenerandoEste ? (
                          <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                        ) : (
                          <IconGenerar />
                        )}
                      </button>
                      {pdfUrl ? (
                        <a href={pdfUrl} target="_blank" rel="noopener noreferrer" title="Ver PDF" className="p-1.5 rounded-lg text-blue-600 hover:bg-blue-50 transition-colors">
                          <IconVer />
                        </a>
                      ) : (
                        <button disabled title="No hay PDF aun" className="p-1.5 rounded-lg text-blue-300 cursor-not-allowed opacity-30">
                          <IconVer />
                        </button>
                      )}
                      <button disabled title="Solo administrador puede editar" className="p-1.5 rounded-lg text-indigo-300 cursor-not-allowed opacity-30">
                        <IconEditar />
                      </button>
                      <button disabled title="Solo administrador puede eliminar" className="p-1.5 rounded-lg text-red-300 cursor-not-allowed opacity-30">
                        <IconEliminar />
                      </button>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>

        {filtered.length > PAGE_SIZE && (
          <div className="px-5 py-3 border-t border-gray-100 bg-gray-50 flex items-center justify-between">
            <p className="text-xs text-gray-500">
              Mostrando <span className="font-medium">{(currentPage - 1) * PAGE_SIZE + 1}</span> de <span className="font-medium">{filtered.length}</span> estudiantes
            </p>
            <div className="flex gap-1">
              <button onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1} className="px-3 py-1 text-xs text-gray-500 rounded-lg hover:bg-gray-200 disabled:opacity-30 transition-colors">
                Anterior
              </button>
              <button onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages} className="px-3 py-1 text-xs text-gray-500 rounded-lg hover:bg-gray-200 disabled:opacity-30 transition-colors">
                Siguiente
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}