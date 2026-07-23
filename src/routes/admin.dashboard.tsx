import { createFileRoute } from "@tanstack/react-router";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { StaffDashboardLayout } from "@/components/staff/StaffDashboardLayout";

export const Route = createFileRoute("/admin/dashboard")({
  head: () => ({
    meta: [
      { title: "Super Admin Control Center | Skyline Suites" },
      {
        name: "description",
        content:
          "System administration, RBAC role assignments, financial audits, user management, and analytics at Skyline Suites.",
      },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminDashboardPage,
});

function AdminDashboardPage() {
  return (
    <ProtectedRoute allowedRoles={["Super Admin"]}>
      <StaffDashboardLayout defaultTab="analytics" />
    </ProtectedRoute>
  );
}
