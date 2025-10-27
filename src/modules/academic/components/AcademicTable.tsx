import type { CatalogRegistration, UUID } from "../models/catalog";
import { Eye, Pencil, Trash2, RotateCcw } from "lucide-react";

interface Props {
  data: CatalogRegistration[];
  onView: (item: CatalogRegistration) => void;
  onEdit: (item: CatalogRegistration) => void;
  onDeactivate: (courseId: UUID) => void;
  onActivate: (courseId: UUID) => void;
}

export default function AcademicTable({ data, onView, onEdit, onDeactivate, onActivate }: Props) {
  return (
    <div className="overflow-x-auto bg-white rounded-lg shadow border border-gray-200">
      <table className="min-w-full text-sm">
        <thead className="bg-gray-100 text-gray-600 uppercase text-xs">
          <tr>
            <th className="px-4 py-3">Código</th>
            <th className="px-4 py-3">Nombre</th>
            <th className="px-4 py-3">Área</th>
            <th className="px-4 py-3">Nivel</th>
            <th className="px-4 py-3">Estado</th>
            <th className="px-4 py-3 text-center">Acciones</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200">
          {data.map((item) => {
            const c = item.course;
            return (
              <tr key={c.id ?? c.code} className="hover:bg-gray-50">
                <td className="px-4 py-3 text-gray-700">{c.code}</td>
                <td className="px-4 py-3 text-gray-700">{c.name}</td>
                <td className="px-4 py-3 text-gray-700">{c.areaCurricular}</td>
                <td className="px-4 py-3 text-gray-700">{c.ageLevel}</td>
                <td className="px-4 py-3">
                  <span
                    className={`px-2 py-1 rounded-full text-xs font-semibold ${
                      c.active ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
                    }`}
                  >
                    {c.active ? "Activo" : "Inactivo"}
                  </span>
                </td>
                <td className="px-4 py-3 text-center">
                  <div className="flex justify-center gap-2">
                    <button
                      onClick={() => onView(item)}
                      className="p-2 bg-gray-200 rounded hover:bg-gray-300 text-gray-700"
                      title="Ver"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => onEdit(item)}
                      className="p-2 bg-blue-600 rounded hover:bg-blue-700 text-white"
                      title="Editar"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    {c.active ? (
                      <button
                        onClick={() => c.id && onDeactivate(c.id)}
                        className="p-2 bg-red-600 rounded hover:bg-red-700 text-white"
                        title="Eliminar"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    ) : (
                      <button
                        onClick={() => c.id && onActivate(c.id)}
                        className="p-2 bg-green-600 rounded hover:bg-green-700 text-white"
                        title="Restaurar"
                      >
                        <RotateCcw className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
          {data.length === 0 && (
            <tr>
              <td colSpan={6} className="px-4 py-6 text-center text-gray-500">
                Sin registros
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
