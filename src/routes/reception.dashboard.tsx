import { createFileRoute } from "@tanstack/react-router";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { StaffDashboardLayout } from "@/components/staff/StaffDashboardLayout";

export const Route = createFileRoute("/reception/dashboard")({
  head: () => ({
    meta: [
      { title: "Front Desk & Reception Portal | Skyline Suites" },
      {
        name: "description",
        content:
          "Receptionist desk operations, guest check-ins, payment proof verifications, and room status management at Skyline Suites.",
      },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ReceptionDashboardPage,
});

function ReceptionDashboardPage() {
  return (
    <ProtectedRoute allowedRoles={["Receptionist", "Super Admin"]}>
      <StaffDashboardLayout defaultTab="bookings" />
    </ProtectedRoute>
  );
}
