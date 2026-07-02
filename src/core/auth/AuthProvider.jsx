import { useState, useCallback } from "react";
import { AuthContext } from "./AuthContext";

const DEFAULT_USER = {
  userId: 1,
  institutionId: 1,
  username: "admin",
  firstName: "Admin",
  lastName: "SIGEI",
  email: "admin@sigei.edu.pe",
  role: "ADMINISTRADOR",
  documentNumber: "00000000",
};

export function AuthProvider({ children }) {
  const [user] = useState(DEFAULT_USER);
  const [role] = useState(DEFAULT_USER.role);
  const [loading] = useState(false);

  const clearSession = useCallback(() => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    localStorage.removeItem("user_profile");
    localStorage.removeItem("sigei_institution_cache");
  }, []);

  const login = async () => {
    return { success: true, role: DEFAULT_USER.role, displayName: "Admin SIGEI" };
  };

  const logout = async () => {
    clearSession();
  };

  const hasRole = () => true;

  const updateProfile = useCallback(() => {}, []);

  const value = {
    user,
    role,
    loading,
    login,
    logout,
    hasRole,
    updateProfile,
    isAuthenticated: true,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
