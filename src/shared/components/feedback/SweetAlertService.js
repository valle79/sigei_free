import Swal from "sweetalert2";

const BASE_STYLES = {
     confirmButtonColor: "#6366f1",
     cancelButtonColor: "#ef4444",
     customClass: {
          popup: "rounded-2xl",
          confirmButton: "rounded-lg px-6 py-2 font-medium",
          cancelButton: "rounded-lg px-6 py-2 font-medium",
     },
};

export function alertSuccess(message, title = "¡Éxito!") {
     return Swal.fire({
          ...BASE_STYLES,
          icon: "success",
          title,
          text: message,
          timer: 2500,
          showConfirmButton: false,
          timerProgressBar: true,
     });
}

export function alertError(message, title = "Error") {
     return Swal.fire({
          ...BASE_STYLES,
          icon: "error",
          title,
          text: message,
     });
}

export function alertWarning(message, title = "Advertencia") {
     return Swal.fire({
          ...BASE_STYLES,
          icon: "warning",
          title,
          text: message,
     });
}

export function alertInfo(message, title = "Información") {
     return Swal.fire({
          ...BASE_STYLES,
          icon: "info",
          title,
          text: message,
     });
}

export function alertConfirmCreate(entityName = "registro") {
     return Swal.fire({
          ...BASE_STYLES,
          icon: "question",
          title: "Confirmar creación",
          text: `¿Está seguro de crear este ${entityName}?`,
          showCancelButton: true,
          confirmButtonText: "Sí, crear",
          cancelButtonText: "Cancelar",
          reverseButtons: true,
     });
}

export function alertConfirmUpdate(entityName = "registro") {
     return Swal.fire({
          ...BASE_STYLES,
          icon: "question",
          title: "Confirmar actualización",
          text: `¿Está seguro de actualizar este ${entityName}?`,
          showCancelButton: true,
          confirmButtonText: "Sí, actualizar",
          cancelButtonText: "Cancelar",
          reverseButtons: true,
     });
}

export function alertConfirmDelete(entityName = "registro") {
     return Swal.fire({
          ...BASE_STYLES,
          icon: "warning",
          title: "Confirmar eliminación",
          html: `¿Está seguro de eliminar este ${entityName}?<br/><small class="text-gray-500">Esta acción cambiará el estado a inactivo.</small>`,
          showCancelButton: true,
          confirmButtonText: "Sí, eliminar",
          confirmButtonColor: "#ef4444",
          cancelButtonText: "Cancelar",
          reverseButtons: true,
     });
}

export function alertConfirmRestore(entityName = "registro") {
     return Swal.fire({
          ...BASE_STYLES,
          icon: "question",
          title: "Confirmar restauración",
          text: `¿Está seguro de restaurar este ${entityName}?`,
          showCancelButton: true,
          confirmButtonText: "Sí, restaurar",
          confirmButtonColor: "#10b981",
          cancelButtonText: "Cancelar",
          reverseButtons: true,
     });
}

export function alertConfirmLogout() {
     return Swal.fire({
          ...BASE_STYLES,
          icon: "question",
          title: "Cerrar sesión",
          text: "¿Está seguro de que desea cerrar sesión?",
          showCancelButton: true,
          confirmButtonText: "Sí, cerrar sesión",
          confirmButtonColor: "#ef4444",
          cancelButtonText: "Cancelar",
          reverseButtons: true,
     });
}

export function alertLoginSuccess(userName = "") {
     const greeting = userName ? `Bienvenido, ${userName}` : "Bienvenido";
     return Swal.fire({
          ...BASE_STYLES,
          icon: "success",
          title: greeting,
          text: "Sesión iniciada correctamente",
          timer: 2000,
          showConfirmButton: false,
          timerProgressBar: true,
     });
}

export function alertLoginError(message = "Credenciales incorrectas") {
     return Swal.fire({
          ...BASE_STYLES,
          icon: "error",
          title: "Error de autenticación",
          text: message,
     });
}

export function alertCreated(entityName = "registro") {
     return alertSuccess(`${entityName} creado exitosamente`, "¡Creado!");
}

export function alertUpdated(entityName = "registro") {
     return alertSuccess(`${entityName} actualizado exitosamente`, "¡Actualizado!");
}

export function alertDeleted(entityName = "registro") {
     return alertSuccess(`${entityName} eliminado exitosamente`, "¡Eliminado!");
}

export function alertRestored(entityName = "registro") {
     return alertSuccess(`${entityName} restaurado exitosamente`, "¡Restaurado!");
}

export function alertApiError(error) {
     const response = error?.response?.data;

     if (response?.success === false) {
          const details = response.details;
          if (details && details.length > 0) {
               const listHtml = details.map((d) => `<li>${d}</li>`).join("");
               return Swal.fire({
                    ...BASE_STYLES,
                    icon: "error",
                    title: response.message || "Error",
                    html: `<ul class="text-left text-sm space-y-1 list-disc pl-4">${listHtml}</ul>`,
               });
          }

          return alertError(response.message || "Ocurrió un error", `Error ${response.status || ""}`);
     }

     if (error?.code === "ECONNABORTED") {
          return alertError("La solicitud tardó demasiado. Intente nuevamente.", "Tiempo agotado");
     }

     if (!error?.response) {
          return alertError("No se pudo conectar con el servidor. Verifique su conexión.", "Sin conexión");
     }

     return alertError(error?.message || "Ocurrió un error inesperado");
}

export function alertLoading(message = "Procesando...") {
     Swal.fire({
          title: message,
          allowOutsideClick: false,
          allowEscapeKey: false,
          showConfirmButton: false,
          didOpen: () => {
               Swal.showLoading();
          },
     });
}

export function alertCloseLoading() {
     Swal.close();
}

const SweetAlertService = {
     success: alertSuccess,
     error: alertError,
     warning: alertWarning,
     info: alertInfo,
     confirmCreate: alertConfirmCreate,
     confirmUpdate: alertConfirmUpdate,
     confirmDelete: alertConfirmDelete,
     confirmRestore: alertConfirmRestore,
     confirmLogout: alertConfirmLogout,
     loginSuccess: alertLoginSuccess,
     loginError: alertLoginError,
     created: alertCreated,
     updated: alertUpdated,
     deleted: alertDeleted,
     restored: alertRestored,
     apiError: alertApiError,
     loading: alertLoading,
     closeLoading: alertCloseLoading,
};

export default SweetAlertService;
