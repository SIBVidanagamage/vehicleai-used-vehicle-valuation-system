import { Navigate, Outlet } from "react-router";
import { getAdminAuthUser, getClientAuthUser, type AuthRole } from "../auth";

type ProtectedRouteProps = {
  role: AuthRole;
};

export default function ProtectedRoute({ role }: ProtectedRouteProps) {
  const user = role === "admin" ? getAdminAuthUser() : getClientAuthUser();

  if (!user) {
    return <Navigate to={role === "admin" ? "/admin/login" : "/login"} replace />;
  }

  return <Outlet />;
}
