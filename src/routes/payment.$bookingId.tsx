import { createFileRoute, notFound, Link } from "@tanstack/react-router";
import { SiteNav } from "@/components/site/SiteNav";
import { SiteFooter } from "@/components/site/SiteFooter";
import { PaymentCheckout } from "@/components/payment/PaymentCheckout";
import { getBookingByIdOrRef } from "@/services/bookingService";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";

export const Route = createFileRoute("/payment/$bookingId")({
  loader: async ({ params }) => {
    const booking = await getBookingByIdOrRef(params.bookingId);
    if (!booking) throw notFound();
    return { booking };
  },
  head: ({ loaderData }) => {
    return {
      meta: [
        {
          title: `Payment Checkout - Booking #${loaderData?.booking?.booking_reference || ""} | Skyline Suites`,
        },
        { name: "robots", content: "noindex" },
      ],
    };
  },
  notFoundComponent: () => (
    <div className="min-h-screen bg-background flex flex-col">
      <SiteNav transparent={false} />
      <div className="flex-1 pt-40 pb-32 text-center px-margin-mobile max-w-md mx-auto space-y-4">
        <h1 className="font-display text-4xl text-primary font-semibold">Booking Not Found</h1>
        <p className="text-xs text-on-surface-variant">
          We couldn't locate a reservation with the ID or reference provided.
        </p>
        <Link
          to="/guest/dashboard"
          className="inline-block px-6 py-2.5 bg-primary text-white rounded-lg text-xs font-semibold uppercase tracking-wider hover:bg-primary-container transition-colors"
        >
          Return to Dashboard
        </Link>
      </div>
      <SiteFooter />
    </div>
  ),
  component: PaymentCheckoutPage,
});

function PaymentCheckoutPage() {
  const { booking } = Route.useLoaderData();

  return (
    <ProtectedRoute allowedRoles={["Guest", "Receptionist", "Super Admin"]}>
      <div className="min-h-screen bg-background flex flex-col">
        <SiteNav transparent={false} />

        {/* Header */}
        <div className="pt-32 pb-8 bg-surface-container-low border-b border-outline-variant/30">
          <div className="max-w-[1000px] mx-auto px-margin-mobile md:px-margin-desktop text-center space-y-2">
            <span className="text-[11px] font-bold text-secondary uppercase tracking-widest block">
              Phase 5 Payment Gateway
            </span>
            <h1 className="font-display text-3xl md:text-4xl font-semibold text-primary">
              Secure Payment Checkout
            </h1>
            <p className="text-xs text-on-surface-variant max-w-md mx-auto">
              Complete your payment using Paystack or direct bank transfer to confirm your suite
              reservation.
            </p>
          </div>
        </div>

        <main className="flex-1 max-w-[1000px] w-full mx-auto px-margin-mobile md:px-margin-desktop py-12">
          <PaymentCheckout booking={booking} />
        </main>

        <SiteFooter />
      </div>
    </ProtectedRoute>
  );
}
