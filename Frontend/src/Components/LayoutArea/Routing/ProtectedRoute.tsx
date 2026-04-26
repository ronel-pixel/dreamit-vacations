import { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { authService } from "../../../Services/AuthService";

type ProtectedRouteProps = {
    children: ReactNode;
};

/**
 * Prevents guests from opening protected routes.
 */
export function ProtectedRoute(props: ProtectedRouteProps) {
    return authService.isAuthenticated() ? props.children : <Navigate to="/login" replace />;
}
