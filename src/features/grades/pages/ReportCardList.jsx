import { useState, useEffect, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { reportCardsService } from '../services/ReportCard.service'
import { REPORT_CARD_STATUS_OPTIONS } from '../models/reportcards.model'

const PAGE_SIZE = 10

export function ReportCardList() {
  const navigate = useNavigate()
  const [reportCards, setReportCards] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [currentPage, setCurrentPage] = useState(1)

  useEffect(() => { loadReportCards() }, [])

  const loadReportCards = async () => {
    try {
      setLoading(true)
      setError(null)
      const data = await reportCardsService.getAll()
      setReportCards(Array.isArray(data) ? data : [])
    } catch {
      setError('Error al cargar las libretas de notas.')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('¿Estás seguro de eliminar esta libreta de notas?')) return
    try {
      await reportCardsService.delete(id)
      loadReportCards()
    } catch {
      setError('Error al eliminar la libreta de notas')
    }
  }

  const processedCards = useMemo(() => {
    let result = [...reportCards]
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase()
      result = result.filter(card =>
        (card.studentId || '').toLowerCase().includes(q) ||
        (card.status || '').toLowerCase().includes(q)
      )
    }
    if (statusFilter) result = result.filter(card => card.status === statusFilter)
    return result
  }, [reportCards, searchQuery, statusFilter])

  const totalPages = Math.max(1, Math.ceil(processedCards.length / PAGE_SIZE))
  const paginatedCards = processedCards.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)

  const getStatusClass = (status) => {
    switch (status) {
      case 'DRAFT':    return 'bg-gray-100 text-gray-800'
      case 'APPROVED': return 'bg-green-100 text-green-800'
      case 'SENT':     return 'bg-blue-100 text-blue-800'
      default:         return 'bg-gray-100 text-gray-800'
    }
  }

  const getStatusLabel = (status) =>
    REPORT_CARD_STATUS_OPTIONS.find(o => o.value === status)?.label || status

  if (loading) return (
    <div className="flex justify-center items-center h-64">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
    </div>
  )

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-6 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Libretas de Notas</h1>
          <p className="mt-2 text-sm text-gray-600">Gestiona las libretas de notas de los estudiantes</p>
        </div>
        <button
          onClick={() => navigate('/docente/BoletasNotas/nueva')}
          className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700"
        >
          Nueva Libreta
        </button>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">{error}</div>
      )}

      <div className="flex flex-wrap gap-3 mb-4">
        <input
          type="text"
          placeholder="Buscar por estudiante o estado..."
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          className="flex-1 min-w-[220px] px-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <select
          value={statusFilter}
          onChange={e => setStatusFilter(e.target.value)}
          className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
        >
          <option value="">Todos los estados</option>
          {REPORT_CARD_STATUS_OPTIONS.map(o => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
        <button
          onClick={loadReportCards}
          className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg text-sm hover:bg-gray-50"
        >
          Actualizar
        </button>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              {['Estudiante ID', 'Período', 'Año', 'Asistencia', 'Estado', 'Acciones'].map(h => (
                <th key={h} className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {paginatedCards.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-6 py-12 text-center text-sm text-gray-500">
                  No hay libretas de notas registradas
                </td>
              </tr>
            ) : (
              paginatedCards.map(card => (
                <tr key={card.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">{card.studentId?.slice(0, 12)}…</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {card.periodType === 'BIMESTRE' ? 'Bimestre' : 'Trimestre'} {card.periodNumber}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{card.academicYear}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {card.attendancePercentage ? `${card.attendancePercentage}%` : '—'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusClass(card.status)}`}>
                      {getStatusLabel(card.status)}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <button onClick={() => navigate(`/docente/BoletasNotas/${card.id}`)} className="text-blue-600 hover:text-blue-900 mr-3">Ver</button>
                    <button onClick={() => navigate(`/docente/BoletasNotas/editar/${card.id}`)} className="text-indigo-600 hover:text-indigo-900 mr-3">Editar</button>
                    <button onClick={() => handleDelete(card.id)} className="text-red-600 hover:text-red-900">Eliminar</button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>

        {processedCards.length > 0 && (
          <div className="px-6 py-3 border-t border-gray-200 bg-gray-50 flex items-center justify-between">
            <p className="text-sm text-gray-500">
              Mostrando <span className="font-medium">{(currentPage - 1) * PAGE_SIZE + 1}–{Math.min(currentPage * PAGE_SIZE, processedCards.length)}</span> de <span className="font-medium">{processedCards.length}</span> libretas
            </p>
            <div className="flex items-center gap-1">
              <button onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1} className="px-3 py-1 text-xs text-gray-500 rounded hover:bg-gray-200 disabled:opacity-30">Anterior</button>
              <button onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages} className="px-3 py-1 text-xs text-gray-500 rounded hover:bg-gray-200 disabled:opacity-30">Siguiente</button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}