import { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { authService } from "../../../Services/AuthService";

type AdminRouteProps = {
    children: ReactNode;
};

/**
 * Allows access only to authenticated admins.
 */
export function AdminRoute(props: AdminRouteProps) {
    const user = authService.getUser();
    if (!authService.isAuthenticated()) return <Navigate to="/login" replace />;
    return user?.role === "admin" ? props.children : <Navigate to="/vacations" replace />;
}
