import React from "react";
import { Navigate } from "react-router-dom";

const AdminRoute = ({ children, redirectTo = "/admin/login" }) => {
  const token = localStorage.getItem("adminToken");
  const isAuthenticated = token && token.trim() !== "";

  const isTokenValid = () => {
    if (!token) return false;
    try {
      const payload = JSON.parse(atob(token.split(".")[1]));
      const currentTime = Date.now() / 1000;
      if (payload.exp && payload.exp < currentTime) {
        localStorage.removeItem("adminToken");
        return false;
      }
      return true;
    } catch {
      return false;
    }
  };

  const authenticated = isAuthenticated && isTokenValid();

  if (!authenticated) return <Navigate to={redirectTo} replace />;

  return <>{children}</>;
};

// HOC wrapper
export const withAdminAuth = (WrappedComponent) => (props) => (
  <AdminRoute>
    <WrappedComponent {...props} />
  </AdminRoute>
);

// Hook
export const useAdminAuth = () => {
  const [isAuthenticated, setIsAuthenticated] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(true);

  React.useEffect(() => {
    const token = localStorage.getItem("adminToken");
    if (!token) {
      setIsAuthenticated(false);
      setIsLoading(false);
      return;
    }

    try {
      const payload = JSON.parse(atob(token.split(".")[1]));
      const currentTime = Date.now() / 1000;
      setIsAuthenticated(!payload.exp || payload.exp > currentTime);
    } catch {
      setIsAuthenticated(false);
    } finally {
      setIsLoading(false);
    }
  }, []);

  return { isAuthenticated, isLoading };
};

export default AdminRoute;
