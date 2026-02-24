import { motion } from "framer-motion";
import { Users, GraduationCap, BarChart3, Bell } from "lucide-react";
import StatCard from "../components/StatCard";
import { useAuth } from "@/core/auth/AuthContext";
import { getRoleLabel } from "@/core/utils/constants";

export default function DireccionDashboard() {
     const { role } = useAuth();

     return (
          <div>
               <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-8"
               >
                    <h1 className="text-2xl font-bold text-gray-800">Panel de {getRoleLabel(role)}</h1>
                    <p className="text-gray-500 text-sm mt-1">Gestión institucional y supervisión académica</p>
               </motion.div>

               <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    <StatCard icon={Users} label="Personal" value="--" color="blue" delay={0.1} />
                    <StatCard icon={GraduationCap} label="Estudiantes" value="--" color="green" delay={0.2} />
                    <StatCard icon={BarChart3} label="Reportes" value="--" color="purple" delay={0.3} />
                    <StatCard icon={Bell} label="Comunicados" value="--" color="orange" delay={0.4} />
               </div>

               <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                    className="bg-white rounded-xl p-6 shadow-sm border border-gray-100"
               >
                    <h2 className="text-lg font-semibold text-gray-800 mb-2">Bienvenido</h2>
                    <p className="text-gray-500 text-sm">
                         Desde este panel podrás supervisar la gestión de tu institución educativa.
                    </p>
               </motion.div>
          </div>
     );
}
