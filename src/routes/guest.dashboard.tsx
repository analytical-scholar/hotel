import { createFileRoute } from "@tanstack/react-router";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { GuestDashboardLayout } from "@/components/guest/GuestDashboardLayout";

export const Route = createFileRoute("/guest/dashboard")({
  head: () => ({
    meta: [
      { title: "Guest Portal & Dashboard | Skyline Suites Lagos" },
      {
        name: "description",
        content:
          "Manage active reservations, stay history, payments, profile details, and guest reviews at Skyline Suites Lagos.",
      },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: GuestDashboardPage,
});

function GuestDashboardPage() {
  return (
    <ProtectedRoute allowedRoles={["Guest", "Receptionist", "Super Admin"]}>
      <GuestDashboardLayout />
    </ProtectedRoute>
  );
}
