import { motion } from "framer-motion";
import { Building2, Users, Shield, Settings } from "lucide-react";
import StatCard from "../components/StatCard";

export default function AdminDashboard() {
     return (
          <div>
               <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-8"
               >
                    <h1 className="text-2xl font-bold text-gray-800">Panel de Administración</h1>
                    <p className="text-gray-500 text-sm mt-1">Gestión global del sistema SIGEI</p>
               </motion.div>

               <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    <StatCard icon={Building2} label="Instituciones" value="--" color="blue" delay={0.1} />
                    <StatCard icon={Users} label="Usuarios" value="--" color="green" delay={0.2} />
                    <StatCard icon={Shield} label="Roles Activos" value="10" color="purple" delay={0.3} />
                    <StatCard icon={Settings} label="Servicios" value="3" color="orange" delay={0.4} />
               </div>

               <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                    className="bg-white rounded-xl p-6 shadow-sm border border-gray-100"
               >
                    <h2 className="text-lg font-semibold text-gray-800 mb-4">Resumen del Sistema</h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                         <div className="p-4 bg-green-50 rounded-xl">
                              <p className="text-sm text-green-600 font-medium">Gateway</p>
                              <p className="text-xs text-green-500 mt-1">Puerto 8888 - Activo</p>
                         </div>
                         <div className="p-4 bg-blue-50 rounded-xl">
                              <p className="text-sm text-blue-600 font-medium">Auth Service</p>
                              <p className="text-xs text-blue-500 mt-1">Puerto 9082 - Activo</p>
                         </div>
                         <div className="p-4 bg-purple-50 rounded-xl">
                              <p className="text-sm text-purple-600 font-medium">User Management</p>
                              <p className="text-xs text-purple-500 mt-1">Puerto 9083 - Activo</p>
                         </div>
                    </div>
               </motion.div>
          </div>
     );
}
