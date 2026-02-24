import { motion } from "framer-motion";
import { BookOpen, ClipboardList, FileText, CalendarDays } from "lucide-react";
import StatCard from "../components/StatCard";

export default function DocenteDashboard() {
     return (
          <div>
               <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-8"
               >
                    <h1 className="text-2xl font-bold text-gray-800">Panel Docente</h1>
                    <p className="text-gray-500 text-sm mt-1">Gestión de cursos, asistencia y calificaciones</p>
               </motion.div>

               <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    <StatCard icon={BookOpen} label="Mis Cursos" value="--" color="blue" delay={0.1} />
                    <StatCard icon={ClipboardList} label="Asistencia" value="--" color="green" delay={0.2} />
                    <StatCard icon={FileText} label="Calificaciones" value="--" color="purple" delay={0.3} />
                    <StatCard icon={CalendarDays} label="Horario" value="--" color="orange" delay={0.4} />
               </div>

               <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                    className="bg-white rounded-xl p-6 shadow-sm border border-gray-100"
               >
                    <h2 className="text-lg font-semibold text-gray-800 mb-2">Bienvenido</h2>
                    <p className="text-gray-500 text-sm">
                         Administra tus cursos, toma de asistencia y registro de calificaciones.
                    </p>
               </motion.div>
          </div>
     );
}
