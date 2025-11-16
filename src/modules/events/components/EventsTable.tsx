import { Trash2, Eye, Edit2, RotateCcw } from 'lucide-react';
import type { EventResponse } from '../models/EventResponse';

interface EventsTableProps {
  events: EventResponse[];
  onView: (event: EventResponse) => void;
  onEdit: (event: EventResponse) => void;
  onDelete: (eventId: number) => void;
  onRestore?: (eventId: number) => void;
  isInactive?: boolean;
  loading?: boolean;
}

export function EventsTable({
  events,
  onView,
  onEdit,
  onDelete,
  onRestore,
  isInactive = false,
  loading = false,
}: EventsTableProps) {
  if (loading) {
    return <div className="text-center py-8 text-gray-600 font-medium">Cargando eventos...</div>;
  }

  if (events.length === 0) {
    return <div className="text-center py-8 text-gray-400">No hay eventos</div>;
  }

  return (
    <div className="overflow-x-auto rounded-2xl border border-teal-100">
      <table className="w-full">
        <thead className="bg-gradient-to-r from-teal-600 to-teal-500 border-b border-teal-600">
          <tr>
            <th className="px-6 py-4 text-left text-sm font-bold text-white tracking-wide">Título</th>
            <th className="px-6 py-4 text-left text-sm font-bold text-white tracking-wide">Descripción</th>
            <th className="px-6 py-4 text-left text-sm font-bold text-white tracking-wide">Inicio</th>
            <th className="px-6 py-4 text-left text-sm font-bold text-white tracking-wide">Fin</th>
            <th className="px-6 py-4 text-left text-sm font-bold text-white tracking-wide">Tipo</th>
            <th className="px-6 py-4 text-center text-sm font-bold text-white tracking-wide">Acciones</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-teal-50 bg-white">
          {events.map((event) => (
            <tr key={event.eventId} className="hover:bg-teal-50/40 transition-colors duration-200">
              <td className="px-6 py-4 text-sm font-semibold text-gray-900">{event.title}</td>
              <td className="px-6 py-4 text-sm text-gray-600">{event.description || '-'}</td>
              <td className="px-6 py-4 text-sm text-gray-600">{event.startDate}</td>
              <td className="px-6 py-4 text-sm text-gray-600">{event.endDate}</td>
              <td className="px-6 py-4 text-sm">
                <span className="inline-block px-3 py-1 bg-teal-100 text-teal-700 rounded-full text-xs font-bold tracking-wide">
                  {event.eventType || '-'}
                </span>
              </td>
              <td className="px-6 py-4">
                <div className="flex gap-2 justify-center">
                  <button
                    onClick={() => onView(event)}
                    className="p-2 bg-teal-600 text-white rounded-xl hover:bg-teal-700 transition-colors shadow-md hover:shadow-lg"
                    title="Ver detalles"
                  >
                    <Eye size={16} />
                  </button>
                  {!isInactive && (
                    <button
                      onClick={() => onEdit(event)}
                      className="p-2 bg-orange-600 text-white rounded-xl hover:bg-orange-700 transition-colors shadow-md hover:shadow-lg"
                      title="Editar"
                    >
                      <Edit2 size={16} />
                    </button>
                  )}
                  
                  {isInactive && onRestore ? (
                    <button
                      onClick={() => onRestore(event.eventId)}
                      className="p-2 bg-cyan-600 text-white rounded-xl hover:bg-cyan-700 transition-colors shadow-md hover:shadow-lg"
                      title="Restaurar evento"
                    >
                      <RotateCcw size={16} />
                    </button>
                  ) : (
                    <button
                      onClick={() => onDelete(event.eventId)}
                      className="p-2 bg-red-600 text-white rounded-xl hover:bg-red-700 transition-colors shadow-md hover:shadow-lg"
                      title="Eliminar"
                    >
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
