import { useState, useEffect } from "react";
import { NavLink } from "react-router-dom";
import { X, PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { useAuth } from "@/core/auth/AuthContext";
import { getSidebarMenu } from "@/router/routeConfig";
import { getRoleLabel } from "@/core/utils/constants";
import { institutionService } from "@/features/institutions/services/institutionService";
import { parseInstitutionFromApi } from "@/features/institutions/models/institutionModel";
import { extractData, isSuccessResponse } from "@/core/api/apiResponse";

export default function Sidebar({ collapsed, onToggle, mobileOpen, onMobileClose }) {
     const { role, user } = useAuth();
     const menuItems = getSidebarMenu(role);
     const expanded = mobileOpen || !collapsed;

     const [institutionData, setInstitutionData] = useState(null);

     useEffect(() => {
          let isMounted = true;
          const fetchInstitution = async () => {
               if (user?.institutionId && role !== "ROLE_ADMIN") {
                    try {
                         const response = await institutionService.getById(user.institutionId);
                         const raw = isSuccessResponse(response) ? extractData(response) : response;
                         const data = parseInstitutionFromApi(raw);
                         if (isMounted) {
                              setInstitutionData(data);
                         }
                    } catch (error) {
                         console.error("Error fetching institution for sidebar:", error);
                    }
               } else {
                    if (isMounted) setInstitutionData(null);
               }
          };
          fetchInstitution();
          return () => { isMounted = false; };
     }, [user?.institutionId, role]);

     const bgColor = institutionData?.colorInstitution;
     const logoSrc = institutionData?.logoUrl || `${import.meta.env.BASE_URL}SigeiLogo.png`;
     const title = institutionData?.name || "SIGEI";
     const subtitle = getRoleLabel(role);

     return (
          <aside
               className={[
                    "fixed left-0 top-0 h-screen flex flex-col z-40",
                    "bg-sidebar transition-[width,transform] duration-300 ease-in-out overflow-hidden",
                    mobileOpen ? "translate-x-0 shadow-2xl" : "-translate-x-full",
                    "lg:translate-x-0",
                    "w-65",
                    collapsed ? "lg:w-18" : "lg:w-65",
               ].join(" ")}
               style={bgColor ? { backgroundColor: bgColor } : undefined}
          >
               <div className="flex items-center gap-3 h-16 px-4 shrink-0 border-b border-white/6 overflow-hidden">
                    <div className="w-8 h-8 shrink-0 rounded-lg overflow-hidden bg-white/10 flex items-center justify-center p-0.5">
                         <img src={logoSrc} alt={title} className="w-full h-full object-contain rounded-md" />
                    </div>
                    {expanded && (
                         <div className="flex flex-col min-w-0 flex-1">
                              <span className="block text-white font-semibold text-[14px] leading-tight tracking-wide truncate" title={title}>
                                   {title}
                              </span>
                              <span className={[
                                   "block text-[11px] mt-0.5 leading-none truncate",
                                   bgColor ? "text-white/80" : "text-slate-300"
                              ].join(" ")} title={subtitle}>
                                   {subtitle}
                              </span>
                         </div>
                    )}
                    <button
                         onClick={onMobileClose}
                         className={[
                              "lg:hidden ml-auto p-1.5 rounded-lg transition-colors cursor-pointer hover:text-white",
                              bgColor ? "text-white/80 hover:bg-white/20" : "text-slate-500 hover:bg-white/10"
                         ].join(" ")}
                    >
                         <X className="w-4 h-4" />
                    </button>
               </div>

               <nav className="flex-1 py-4 px-3 space-y-0.5 overflow-y-auto overflow-x-hidden scrollbar-none">
                    {menuItems.map((item) => (
                         <NavLink
                              key={item.path}
                              to={item.path}
                              end={item.path === menuItems[0]?.path}
                              title={!expanded ? item.label : undefined}
                              className={({ isActive }) =>
                                   [
                                        "relative flex items-center gap-3 rounded-lg text-[13.5px] font-medium",
                                        "transition-colors duration-150 select-none group",
                                        expanded ? "px-3 py-2.5" : "px-0 py-2.5 justify-center",
                                        isActive
                                             ? (bgColor ? "bg-white/20 text-white" : "bg-blue-600/20 text-blue-400")
                                             : (bgColor ? "text-white/80 hover:bg-white/20 hover:text-white" : "text-slate-400 hover:bg-white/6 hover:text-slate-100"),
                                   ].join(" ")
                              }
                         >
                              {({ isActive }) => (
                                   <>
                                        {isActive && (
                                             <span className={[
                                                  "absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 rounded-r-full",
                                                  bgColor ? "bg-white" : "bg-blue-500"
                                             ].join(" ")} />
                                        )}
                                        <item.icon
                                             className={[
                                                  "w-4.5 h-4.5 shrink-0 transition-colors",
                                                  isActive 
                                                       ? (bgColor ? "text-white" : "text-blue-400")
                                                       : (bgColor ? "text-white/80 group-hover:text-white" : "text-slate-500 group-hover:text-slate-200"),
                                             ].join(" ")}
                                        />
                                        {expanded && (
                                             <span className="truncate leading-none">{item.label}</span>
                                        )}
                                   </>
                              )}
                         </NavLink>
                    ))}
               </nav>

               <div className="hidden lg:block border-t border-white/6 shrink-0">
                    <button
                         onClick={onToggle}
                         className={[
                              "w-full flex items-center gap-2.5 px-4 py-3.5",
                              bgColor ? "text-white/80 hover:text-white hover:bg-white/20" : "text-slate-500 hover:text-slate-200 hover:bg-white/5",
                              "transition-colors cursor-pointer text-[13px]",
                              !expanded && "justify-center px-0",
                         ].join(" ")}
                    >
                         {collapsed
                              ? <PanelLeftOpen className="w-4 h-4 shrink-0" />
                              : (
                                   <>
                                        <PanelLeftClose className="w-4 h-4 shrink-0" />
                                        <span>Colapsar menú</span>
                                   </>
                              )
                         }
                    </button>
               </div>
          </aside>
     );
}
