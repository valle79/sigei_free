import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { LogOut, Menu, ChevronDown, User } from "lucide-react";
import { alertConfirmLogout, alertSuccess } from "@/shared/components/feedback";
import { useAuth } from "@/core/auth/AuthContext";
import { getRoleLabel } from "@/core/utils/constants";

export default function Header({ onMenuToggle }) {
     const { user, role, logout } = useAuth();
     const navigate = useNavigate();
     const [dropdownOpen, setDropdownOpen] = useState(false);
     const dropdownRef = useRef(null);

     useEffect(() => {
          const handler = (e) => {
               if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
                    setDropdownOpen(false);
               }
          };
          document.addEventListener("mousedown", handler);
          return () => document.removeEventListener("mousedown", handler);
     }, []);

     const handleLogout = async () => {
          setDropdownOpen(false);
          const result = await alertConfirmLogout();
          if (!result.isConfirmed) return;
          await logout();
          await alertSuccess("Sesión cerrada correctamente", "¡Hasta pronto!");
          navigate("/login", { replace: true });
     };

     const displayName = user?.first_name
          ? `${user.first_name} ${user.last_name || ""}`.trim()
          : user?.firstName
               ? `${user.firstName} ${user.lastName || ""}`.trim()
               : user?.username || "Usuario";

     const initials = displayName
          .split(" ")
          .slice(0, 2)
          .map((n) => n[0]?.toUpperCase() || "")
          .join("");

     return (
          <header className="h-16 bg-white border-b border-gray-100 flex items-center justify-between px-4 lg:px-6 z-20 shrink-0">
               {/* Left */}
               <div className="flex items-center gap-3">
                    <button
                         onClick={onMenuToggle}
                         className="p-2 rounded-xl hover:bg-gray-100 transition-colors text-gray-500 lg:hidden cursor-pointer"
                    >
                         <Menu className="w-5 h-5" />
                    </button>
                    <div className="hidden sm:block">
                         <p className="text-xs text-gray-400 leading-none mb-0.5">Panel de control</p>
                         <h1 className="text-sm font-semibold text-gray-800 leading-none">
                              {getRoleLabel(role)}
                         </h1>
                    </div>
               </div>

               {/* Right — profile dropdown */}
               <div className="relative" ref={dropdownRef}>
                    <button
                         onClick={() => setDropdownOpen(!dropdownOpen)}
                         className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl hover:bg-gray-100 transition-colors cursor-pointer"
                    >
                         <div className="w-8 h-8 rounded-full bg-primary-600 flex items-center justify-center text-white text-xs font-bold shrink-0">
                              {initials || <User className="w-4 h-4" />}
                         </div>
                         <div className="hidden sm:block text-left">
                              <p className="text-sm font-medium text-gray-800 leading-tight max-w-32.5 truncate">
                                   {displayName}
                              </p>
                              <p className="text-xs text-gray-400 leading-tight">{getRoleLabel(role)}</p>
                         </div>
                         <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform duration-200 hidden sm:block ${dropdownOpen ? "rotate-180" : ""}`} />
                    </button>

                    {dropdownOpen && (
                         <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden z-50">
                              {/* User info */}
                              <div className="px-4 py-4 border-b border-gray-100">
                                   <div className="flex items-center gap-3">
                                        <div className="w-11 h-11 rounded-full bg-primary-600 flex items-center justify-center text-white font-bold text-sm shrink-0">
                                             {initials || <User className="w-5 h-5" />}
                                        </div>
                                        <div className="overflow-hidden">
                                             <p className="text-sm font-semibold text-gray-900 truncate">{displayName}</p>
                                             <p className="text-xs text-gray-400 truncate">{user?.email || ""}</p>
                                             <span className="inline-block mt-1 px-2 py-0.5 bg-primary-50 text-primary-700 text-xs font-medium rounded-full">
                                                  {getRoleLabel(role)}
                                             </span>
                                        </div>
                                   </div>
                              </div>

                              {/* Actions */}
                              <div className="p-2">
                                   <button
                                        onClick={handleLogout}
                                        className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-red-600 hover:bg-red-50 transition-colors cursor-pointer font-medium"
                                   >
                                        <LogOut className="w-4 h-4" />
                                        Cerrar sesión
                                   </button>
                              </div>
                         </div>
                    )}
               </div>
          </header>
     );
}
