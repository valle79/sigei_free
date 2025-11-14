import { Eye, LinkIcon, RotateCcw, Trash2 } from 'lucide-react';
import type { Calendar } from '../models/Calendar';

interface CalendarsTableProps {
  calendars: Calendar[];
  onViewEvents: (calendar: Calendar) => void;
  onAssignEvent: (calendar: Calendar) => void;
  onReactivate?: (calendarId: number) => void;
  isInactive?: boolean;
  loading?: boolean;
}

export function CalendarsTable({
  calendars,
  onViewEvents,
  onAssignEvent,
  onReactivate,
  isInactive = false,
  loading = false,
}: CalendarsTableProps) {
  if (loading) {
    return <div className="text-center py-8">Cargando calendarios...</div>;
  }

  if (calendars.length === 0) {
    return <div className="text-center py-8 text-gray-500">No hay calendarios</div>;
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse border border-gray-300">
        <thead className="bg-gray-100">
          <tr>
            <th className="border border-gray-300 px-4 py-2 text-left">ID</th>
            <th className="border border-gray-300 px-4 py-2 text-left">
              Año Académico
            </th>
            <th className="border border-gray-300 px-4 py-2 text-left">Inicio</th>
            <th className="border border-gray-300 px-4 py-2 text-left">Fin</th>
            <th className="border border-gray-300 px-4 py-2 text-center">Acciones</th>
          </tr>
        </thead>
        <tbody>
          {calendars.map((calendar) => (
            <tr key={calendar.calendarId} className="hover:bg-gray-50">
              <td className="border border-gray-300 px-4 py-2">
                {calendar.calendarId}
              </td>
              <td className="border border-gray-300 px-4 py-2">
                {calendar.academicYear}
              </td>
              <td className="border border-gray-300 px-4 py-2">
                {calendar.startDate}
              </td>
              <td className="border border-gray-300 px-4 py-2">{calendar.endDate}</td>
              <td className="border border-gray-300 px-4 py-2">
                <div className="flex gap-2 justify-center">
                  <button
                    onClick={() => onViewEvents(calendar)}
                    className="p-2 bg-blue-500 text-white rounded hover:bg-blue-600"
                    title="Ver eventos del calendario"
                  >
                    <Eye size={16} />
                  </button>
                  
                  {!isInactive && (
                    <button
                      onClick={() => onAssignEvent(calendar)}
                      className="p-2 bg-green-500 text-white rounded hover:bg-green-600"
                      title="Asignar evento"
                    >
                      <LinkIcon size={16} />
                    </button>
                  )}

                  {isInactive && onReactivate ? (
                    <button
                      onClick={() => onReactivate(calendar.calendarId)}
                      className="p-2 bg-green-500 text-white rounded hover:bg-green-600"
                      title="Reactivar calendario"
                    >
                      <RotateCcw size={16} />
                    </button>
                  ) : (
                    !isInactive && (
                      <button
                        onClick={() => {
                          if (confirm('¿Está seguro de que desea eliminar este calendario?')) {
                            // Add delete functionality from parent
                          }
                        }}
                        className="p-2 bg-red-500 text-white rounded hover:bg-red-600"
                        title="Eliminar calendario"
                      >
                        <Trash2 size={16} />
                      </button>
                    )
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
