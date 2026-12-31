import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { AppRoutes } from "../enums/routes";
import type { User } from "../interface/auth";

interface ProtectedRouteProps {
  user: User | null;
  children: ReactNode;
}

export function ProtectedRoute({ user, children }: ProtectedRouteProps) {
  if (!user) {
    return <Navigate to={AppRoutes.Login} replace />;
  }
  return <>{children}</>;
}