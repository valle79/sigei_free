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
    return <div className="text-center py-8">Cargando eventos...</div>;
  }

  if (events.length === 0) {
    return <div className="text-center py-8 text-gray-500">No hay eventos</div>;
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse border border-gray-300">
        <thead className="bg-gray-100">
          <tr>
            <th className="border border-gray-300 px-4 py-2 text-left">Título</th>
            <th className="border border-gray-300 px-4 py-2 text-left">Descripción</th>
            <th className="border border-gray-300 px-4 py-2 text-left">Inicio</th>
            <th className="border border-gray-300 px-4 py-2 text-left">Fin</th>
            <th className="border border-gray-300 px-4 py-2 text-left">Tipo</th>
            <th className="border border-gray-300 px-4 py-2 text-center">Acciones</th>
          </tr>
        </thead>
        <tbody>
          {events.map((event) => (
            <tr key={event.eventId} className="hover:bg-gray-50">
              <td className="border border-gray-300 px-4 py-2">{event.title}</td>
              <td className="border border-gray-300 px-4 py-2">{event.description || '-'}</td>
              <td className="border border-gray-300 px-4 py-2">{event.startDate}</td>
              <td className="border border-gray-300 px-4 py-2">{event.endDate}</td>
              <td className="border border-gray-300 px-4 py-2">{event.eventType || '-'}</td>
              <td className="border border-gray-300 px-4 py-2">
                <div className="flex gap-2 justify-center">
                  <button
                    onClick={() => onView(event)}
                    className="p-2 bg-blue-500 text-white rounded hover:bg-blue-600"
                    title="Ver detalles"
                  >
                    <Eye size={16} />
                  </button>
                  {!isInactive && (
                    <button
                      onClick={() => onEdit(event)}
                      className="p-2 bg-yellow-500 text-white rounded hover:bg-yellow-600"
                      title="Editar"
                    >
                      <Edit2 size={16} />
                    </button>
                  )}
                  
                  {isInactive && onRestore ? (
                    <button
                      onClick={() => onRestore(event.eventId)}
                      className="p-2 bg-green-500 text-white rounded hover:bg-green-600"
                      title="Restaurar evento"
                    >
                      <RotateCcw size={16} />
                    </button>
                  ) : (
                    <button
                      onClick={() => onDelete(event.eventId)}
                      className="p-2 bg-red-500 text-white rounded hover:bg-red-600"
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
