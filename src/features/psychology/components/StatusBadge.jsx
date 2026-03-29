const STATUS_CONFIG = {
     ACTIVE: {
          label: "Activa",
          bg: "bg-emerald-50",
          text: "text-emerald-700",
          dot: "bg-emerald-500",
          border: "border-emerald-200"
     },
     INACTIVE: {
          label: "Inactiva",
          bg: "bg-gray-50",
          text: "text-gray-600",
          dot: "bg-gray-400",
          border: "border-gray-200"
     },
     SCHEDULED: {
          label: "Programada",
          bg: "bg-blue-50",
          text: "text-blue-700",
          dot: "bg-blue-500",
          border: "border-blue-200"
     }
};

export default function StatusBadge({ status }) {
     const config = STATUS_CONFIG[status] || STATUS_CONFIG.ACTIVE;

     return (
          <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-semibold border ${config.bg} ${config.text} ${config.border}`}>
               <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${config.dot}`} />
               {config.label}
          </span>
     );
}
