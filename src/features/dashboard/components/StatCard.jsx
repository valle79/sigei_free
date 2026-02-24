import { motion } from "framer-motion";

export default function StatCard({ icon: Icon, label, value, color, delay = 0 }) {
     const colorClasses = {
          blue: "bg-primary-50 text-primary-600",
          purple: "bg-purple-50 text-purple-600",
          green: "bg-emerald-50 text-emerald-600",
          orange: "bg-orange-50 text-orange-600",
          red: "bg-red-50 text-red-600",
          cyan: "bg-cyan-50 text-cyan-600",
     };

     return (
          <motion.div
               initial={{ opacity: 0, y: 20 }}
               animate={{ opacity: 1, y: 0 }}
               transition={{ delay, duration: 0.4 }}
               className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow"
          >
               <div className="flex items-center justify-between">
                    <div>
                         <p className="text-sm text-gray-500">{label}</p>
                         <p className="text-2xl font-bold text-gray-800 mt-1">{value}</p>
                    </div>
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${colorClasses[color] || colorClasses.blue}`}>
                         <Icon className="w-6 h-6" />
                    </div>
               </div>
          </motion.div>
     );
}
