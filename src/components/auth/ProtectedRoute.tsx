import React from "react";
import { Navigate, useNavigate } from "@tanstack/react-router";
import { useAuth } from "@/context/AuthContext";
import type { UserRole } from "@/integrations/supabase/types";
import { toast } from "sonner";

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: UserRole[];
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, allowedRoles }) => {
  const { user, role, loading } = useAuth();
  const navigate = useNavigate();

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background p-4">
        <div className="relative w-12 h-12">
          <div className="absolute inset-0 rounded-full border-2 border-primary/20 animate-ping" />
          <div className="w-12 h-12 rounded-full border-2 border-secondary border-t-primary animate-spin" />
        </div>
        <p className="mt-4 font-display text-sm text-primary tracking-widest uppercase">
          Verifying Session...
        </p>
      </div>
    );
  }

  if (!user) {
    toast.error("Please sign in to access this page");
    return <Navigate to="/auth" />;
  }

  if (allowedRoles && !allowedRoles.includes(role)) {
    const defaultDashboard =
      role === "Super Admin"
        ? "/admin/dashboard"
        : role === "Receptionist"
          ? "/reception/dashboard"
          : "/guest/dashboard";

    return (
      <div className="min-h-[80vh] flex items-center justify-center bg-background px-4">
        <div className="max-w-md w-full bg-surface-container-low border border-outline-variant p-8 rounded-xl text-center space-y-5">
          <div className="w-14 h-14 bg-error/10 text-error rounded-full flex items-center justify-center mx-auto">
            <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
          </div>
          <div>
            <h2 className="font-display text-2xl text-primary">Access Restricted</h2>
            <p className="text-sm text-on-surface-variant mt-2">
              Your account role (<span className="font-semibold text-secondary">{role}</span>) does
              not have permission to view this section.
            </p>
          </div>
          <button
            onClick={() =>
              navigate({
                to: defaultDashboard as
                  | "/admin/dashboard"
                  | "/reception/dashboard"
                  | "/guest/dashboard",
              })
            }
            className="w-full bg-primary text-white py-3 rounded-md font-semibold text-xs uppercase tracking-widest hover:bg-primary-container transition-colors"
          >
            Go to My Dashboard
          </button>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};
