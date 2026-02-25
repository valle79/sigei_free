import { Badge } from "@/shared/components/ui";
import { PaginatedTable } from "@/shared/components/ui";
import StatusSwitch from "../shared/StatusSwitch";
import { CLASSROOM_STATUS } from "../../models/classroomModel";
import { Pencil } from "lucide-react";

export default function ClassroomTable({
     classrooms,
     onEdit,
     onToggleStatus,
}) {
     const columns = [
          {
               key: "name",
               label: "Aula",
               render: (row) => (
                    <span className="font-semibold text-gray-800">{row.name}</span>
               ),
          },
          {
               key: "section",
               label: "Sección",
               width: "100px",
               render: (row) => (
                    <Badge variant="purple" size="sm">
                         {row.section || "—"}
                    </Badge>
               ),
          },
          {
               key: "age",
               label: "Edad",
               width: "80px",
               render: (row) => (
                    <span className="text-sm text-gray-600">
                         {row.age ? `${row.age} años` : "—"}
                    </span>
               ),
          },
          {
               key: "shift",
               label: "Turno",
               width: "100px",
               render: (row) => (
                    <Badge variant="info" size="sm">
                         {row.shift || "—"}
                    </Badge>
               ),
          },
          {
               key: "capacity",
               label: "Capacidad",
               width: "100px",
               render: (row) => (
                    <span className="text-sm text-gray-600">
                         {row.capacity || "—"} alumnos
                    </span>
               ),
          },
          {
               key: "status",
               label: "Estado",
               width: "120px",
               render: (row) => (
                    <div className="flex items-center gap-2">
                         <StatusSwitch
                              active={row.status === CLASSROOM_STATUS.ACTIVE}
                              onToggle={() => onToggleStatus(row)}
                         />
                         <Badge
                              variant={row.status === CLASSROOM_STATUS.ACTIVE ? "success" : "gray"}
                              size="sm"
                              dot
                         >
                              {row.status === CLASSROOM_STATUS.ACTIVE ? "Activa" : "Inactiva"}
                         </Badge>
                    </div>
               ),
          },
          {
               key: "actions",
               label: "",
               width: "60px",
               render: (row) => (
                    <button
                         onClick={(e) => {
                              e.stopPropagation();
                              onEdit(row);
                         }}
                         className="p-1.5 rounded-lg text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors cursor-pointer"
                         title="Editar aula"
                    >
                         <Pencil className="w-4 h-4" />
                    </button>
               ),
          },
     ];

     return (
          <PaginatedTable
               columns={columns}
               data={classrooms}
               emptyMessage="No se encontraron aulas"
               pageSize={10}
          />
     );
}
