import { useAuth } from "@/core/auth/AuthContext";
import { ROLES } from "@/core/utils/constants";
import AdminInstitutionsPage from "./AdminInstitutionsPage";
import DirectorInstitutionPage from "./DirectorInstitutionPage";

/**
 * InstitutionsPage - RBAC wrapper that renders the correct view
 * based on the authenticated user's role.
 *
 * ROLE_ADMINISTRADOR  → Admin CRUD view (list, create, edit director, toggle status)
 * ROLE_DIRECTOR       → Director profile + classrooms management
 * ROLE_SUBDIRECTOR    → Same as director
 */
export default function InstitutionsListPage() {
     const { role } = useAuth();

     if (role === ROLES.ADMINISTRADOR) {
          return <AdminInstitutionsPage />;
     }

     if (role === ROLES.DIRECTOR || role === ROLES.SUBDIRECTOR) {
          return <DirectorInstitutionPage />;
     }

     return (
          <div className="flex flex-col items-center justify-center py-20 text-center">
               <p className="text-gray-500 text-sm">
                    No tiene permisos para acceder a esta sección.
               </p>
          </div>
     );
}
