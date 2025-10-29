import React, { useEffect, useState } from 'react';
import {
  getAllSupports,
  getAllSupportsIncludingInactive,
  deactivateSupport,
  activateSupport,
} from '../service/SpecialNeedsSupport.service';
import psychologyService from '../service/Psychology.service';
import type { SpecialNeedsSupport } from '../models/specialNeedSupport';
import { showErrorAlert, showSuccessAlert, showConfirmDialog } from '../../../shared/utils/sweetAlert';
import { useNavigate } from 'react-router-dom';

interface EnrichedSupport extends SpecialNeedsSupport {
  studentName?: string;
  classroomName?: string;
  institutionName?: string;
  diagnosedByName?: string;
}

interface SpecialNeedsSupportListProps {
  includeInactive?: boolean;
}

const SpecialNeedsSupportList: React.FC<SpecialNeedsSupportListProps> = ({ includeInactive = false }) => {
  const [supports, setSupports] = useState<EnrichedSupport[]>([]);
  const [filteredSupports, setFilteredSupports] = useState<EnrichedSupport[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'ACTIVE' | 'INACTIVE'>('all');
  const [supportTypeFilter, setSupportTypeFilter] = useState<string>('all');
  const navigate = useNavigate();

  useEffect(() => {
    loadSupports();
  }, [includeInactive]);

  useEffect(() => {
    applyFilters();
  }, [supports, searchTerm, statusFilter, supportTypeFilter]);

  // Enriquecer con nombres reales
  const enrichWithNames = async (supportsList: SpecialNeedsSupport[]): Promise<EnrichedSupport[]> => {
    const enrichedSupports = await Promise.all(
      supportsList.map(async (support) => {
        try {
          const [studentName, classroomName, institutionName, diagnosedByName] = await Promise.all([
            psychologyService.getStudentName(support.studentId),
            psychologyService.getClassroomName(support.classroomId),
            psychologyService.getInstitutionName(support.institutionId),
            psychologyService.getEvaluatorName(support.diagnosedBy),
          ]);

          return {
            ...support,
            studentName,
            classroomName,
            institutionName,
            diagnosedByName,
          };
        } catch {
          // Si falla, usar valores por defecto
          return {
            ...support,
            studentName: `Estudiante ${support.studentId.substring(0, 8)}`,
            classroomName: `Aula ${support.classroomId.substring(0, 8)}`,
            institutionName: `Institución ${support.institutionId.substring(0, 8)}`,
            diagnosedByName: `Evaluador ${support.diagnosedBy.substring(0, 8)}`,
          };
        }
      })
    );

    return enrichedSupports;
  };

  // Cargar todos los registros
  const loadSupports = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = includeInactive ? await getAllSupportsIncludingInactive() : await getAllSupports();
      const enrichedData = await enrichWithNames(data);
      setSupports(enrichedData);
    } catch (error) {
      console.error('Error al cargar los soportes:', error);
      setError('No se pudieron cargar los soportes');
      showErrorAlert('Error', 'No se pudieron cargar los soportes');
    } finally {
      setLoading(false);
    }
  };

  // Filtro de búsqueda y estado
  const applyFilters = () => {
    let filtered = [...supports];

    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter((support) =>
        support.studentName?.toLowerCase().includes(term) ||
        support.studentId.toLowerCase().includes(term) ||
        support.diagnosis.toLowerCase().includes(term) ||
        support.supportType.toLowerCase().includes(term) ||
        support.classroomName?.toLowerCase().includes(term) ||
        support.institutionName?.toLowerCase().includes(term)
      );
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter((support) => support.status === statusFilter);
    }

    if (supportTypeFilter !== 'all') {
      filtered = filtered.filter((support) => support.supportType === supportTypeFilter);
    }

    setFilteredSupports(filtered);
  };

  // Desactivar
  const handleDeactivate = async (id: string) => {
    const confirmResult = await showConfirmDialog('¿Desactivar este soporte?', '¿Está seguro que desea desactivar este soporte?');

    if (confirmResult.isConfirmed) {
      try {
        await deactivateSupport(id);
        showSuccessAlert('Desactivado', 'El soporte fue desactivado correctamente.');
        await loadSupports();
      } catch (error) {
        console.error('Error al desactivar el soporte:', error);
        showErrorAlert('Error', 'No se pudo desactivar el soporte');
      }
    }
  };

  // Activar
  const handleActivate = async (id: string) => {
    try {
      await activateSupport(id);
      showSuccessAlert('Reactivado', 'El soporte fue reactivado correctamente.');
      await loadSupports();
    } catch (error) {
      console.error('Error al reactivar el soporte:', error);
      showErrorAlert('Error', 'No se pudo reactivar el soporte');
    }
  };

  // Etiquetas legibles
  const getSupportTypeLabel = (type: string): string => {
    const labels: Record<string, string> = {
      MOTOR: 'Motor',
      COGNITIVO: 'Cognitivo',
      SENSORIAL: 'Sensorial',
      EMOCIONAL: 'Emocional',
      LENGUAJE: 'Lenguaje',
      CONDUCTUAL: 'Conductual',
      COGNITIVE: 'Cognitivo',
      VISUAL: 'Visual',
      AUDITORY: 'Auditivo',
      OTHER: 'Otro',
    };
    return labels[type] || type;
  };

  const getStatusBadge = (status: 'ACTIVE' | 'INACTIVE') => (
    status === 'ACTIVE' ? (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
        Activo
      </span>
    ) : (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
        Inactivo
      </span>
    )
  );

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
        <span className="ml-2 text-gray-600">Cargando soportes...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border-l-4 border-red-400 p-4">
        <div className="flex">
          <div className="flex-shrink-0">
            <svg className="h-5 w-5 text-red-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
          </div>
          <div className="ml-3">
            <p className="text-sm text-red-700">{error}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Filtros */}
      <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label htmlFor="search" className="block text-sm font-medium text-gray-700 mb-1">
              Buscar
            </label>
            <input
              type="text"
              id="search"
              placeholder="Buscar por estudiante, diagnóstico..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 border"
            />
          </div>

          <div>
            <label htmlFor="supportType" className="block text-sm font-medium text-gray-700 mb-1">
              Tipo de Soporte
            </label>
            <select
              id="supportType"
              value={supportTypeFilter}
              onChange={(e) => setSupportTypeFilter(e.target.value)}
              className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 border"
            >
              <option value="all">Todos</option>
              <option value="COGNITIVO">Cognitivo</option>
              <option value="MOTOR">Motor</option>
              <option value="SENSORIAL">Sensorial</option>
              <option value="EMOCIONAL">Emocional</option>
              <option value="LENGUAJE">Lenguaje</option>
              <option value="CONDUCTUAL">Conductual</option>
            </select>
          </div>

          <div>
            <label htmlFor="status" className="block text-sm font-medium text-gray-700 mb-1">
              Estado
            </label>
            <select
              id="status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'all' | 'ACTIVE' | 'INACTIVE')}
              className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 border"
            >
              <option value="all">Todos</option>
              <option value="ACTIVE">Activos</option>
              <option value="INACTIVE">Inactivos</option>
            </select>
          </div>

          <div className="flex items-end">
            <button
              onClick={loadSupports}
              className="w-full inline-flex justify-center items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              <svg className="mr-2 h-4 w-4 text-gray-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              Actualizar
            </button>
          </div>
        </div>

        {/* Indicador de resultados */}
        <div className="mt-3 text-sm text-gray-600">
          Mostrando {filteredSupports.length} de {supports.length} soportes
        </div>
      </div>

      {/* Tabla */}
      <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 md:rounded-lg">
        <table className="min-w-full divide-y divide-gray-300">
          <thead className="bg-gray-50">
            <tr>
              <th className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6">Estudiante</th>
              <th className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Aula</th>
              <th className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Diagnóstico</th>
              <th className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Tipo</th>
              <th className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Año</th>
              <th className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Estado</th>
              <th className="relative py-3.5 pl-3 pr-4 sm:pr-6"><span className="sr-only">Acciones</span></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 bg-white">
            {filteredSupports.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-8 text-center text-gray-500">
                  <div className="flex flex-col items-center">
                    <svg className="w-12 h-12 text-gray-400 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <p className="text-sm font-medium">No se encontraron soportes</p>
                    <p className="text-xs text-gray-400 mt-1">Intenta ajustar los filtros de búsqueda</p>
                  </div>
                </td>
              </tr>
            ) : (
              filteredSupports.map((support) => (
                <tr key={support.id} className="hover:bg-gray-50 transition-colors">
                  <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm sm:pl-6">
                    <div className="font-medium text-gray-900">{support.studentName || support.studentId}</div>
                    <div className="text-gray-500 text-xs">{support.institutionName}</div>
                  </td>
                  <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                    {support.classroomName || support.classroomId}
                  </td>
                  <td className="px-3 py-4 text-sm text-gray-900 max-w-xs">
                    <div className="line-clamp-2">{support.diagnosis}</div>
                  </td>
                  <td className="whitespace-nowrap px-3 py-4 text-sm">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                      {getSupportTypeLabel(support.supportType)}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                    {support.academicYear}
                  </td>
                  <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                    {getStatusBadge(support.status)}
                  </td>
                  <td className="relative whitespace-nowrap py-4 pl-3 pr-4 text-right text-sm font-medium sm:pr-6">
                    <div className="flex justify-end space-x-3">
                      <button
                        onClick={() => navigate(`/psychology/supports/${support.id}`)}
                        className="text-indigo-600 hover:text-indigo-900 hover:underline transition-colors"
                        title="Ver detalles"
                      >
                        Ver
                      </button>
                      <button
                        onClick={() => navigate(`/psychology/supports/edit/${support.id}`)}
                        className="text-blue-600 hover:text-blue-900 hover:underline transition-colors"
                        title="Editar soporte"
                      >
                        Editar
                      </button>
                      {support.status === 'ACTIVE' ? (
                        <button
                          onClick={() => handleDeactivate(support.id)}
                          className="text-red-600 hover:text-red-900 hover:underline transition-colors"
                          title="Desactivar soporte"
                        >
                          Desactivar
                        </button>
                      ) : (
                        <button
                          onClick={() => handleActivate(support.id)}
                          className="text-green-600 hover:text-green-900 hover:underline transition-colors"
                          title="Reactivar soporte"
                        >
                          Reactivar
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Resumen de estadísticas */}
      {filteredSupports.length > 0 && (
        <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-900">{filteredSupports.length}</div>
              <div className="text-xs text-gray-600">Total</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">
                {filteredSupports.filter(s => s.status === 'ACTIVE').length}
              </div>
              <div className="text-xs text-gray-600">Activos</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-red-600">
                {filteredSupports.filter(s => s.status === 'INACTIVE').length}
              </div>
              <div className="text-xs text-gray-600">Inactivos</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">
                {new Set(filteredSupports.map(s => s.studentId)).size}
              </div>
              <div className="text-xs text-gray-600">Estudiantes</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SpecialNeedsSupportList;