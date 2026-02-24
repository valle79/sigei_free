import { useState, useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Sidebar from "./Sidebar";
import Header from "./Header";

export default function MainLayout() {
     const [collapsed, setCollapsed] = useState(false);
     const [mobileOpen, setMobileOpen] = useState(false);
     const location = useLocation();

     useEffect(() => {
          setMobileOpen(false);
     }, [location.pathname]);

     return (
          <div className="h-screen overflow-hidden bg-slate-100">
               {mobileOpen && (
                    <div
                         className="fixed inset-0 bg-black/50 z-30 lg:hidden"
                         onClick={() => setMobileOpen(false)}
                    />
               )}

               <Sidebar
                    collapsed={collapsed}
                    onToggle={() => setCollapsed(!collapsed)}
                    mobileOpen={mobileOpen}
                    onMobileClose={() => setMobileOpen(false)}
               />

               <div className={`flex flex-col h-screen transition-[margin] duration-300 ease-in-out ${collapsed ? "lg:ml-18" : "lg:ml-65"}`}>
                    <Header onMenuToggle={() => setMobileOpen(!mobileOpen)} />
                    <main className="flex-1 p-4 lg:p-6 overflow-y-auto">
                         <Outlet />
                    </main>
               </div>
          </div>
     );
}
