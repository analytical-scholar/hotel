import { createFileRoute, notFound, Link } from "@tanstack/react-router";
import { SiteNav } from "@/components/site/SiteNav";
import { SiteFooter } from "@/components/site/SiteFooter";
import { PaymentReceiptView } from "@/components/payment/PaymentReceiptView";
import { getPaymentByIdOrRef } from "@/services/paymentService";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";

export const Route = createFileRoute("/receipt/$paymentId")({
  loader: async ({ params }) => {
    const payment = await getPaymentByIdOrRef(params.paymentId);
    if (!payment) throw notFound();
    return { payment };
  },
  head: ({ loaderData }) => {
    return {
      meta: [
        {
          title: `Official Receipt - #${loaderData?.payment?.payment_reference || ""} | Skyline Suites`,
        },
        { name: "robots", content: "noindex" },
      ],
    };
  },
  notFoundComponent: () => (
    <div className="min-h-screen bg-background flex flex-col">
      <SiteNav transparent={false} />
      <div className="flex-1 pt-40 pb-32 text-center px-margin-mobile max-w-md mx-auto space-y-4">
        <h1 className="font-display text-4xl text-primary font-semibold">Receipt Not Found</h1>
        <p className="text-xs text-on-surface-variant">
          We couldn't locate a payment record with the reference provided.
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
  component: PaymentReceiptPage,
});

function PaymentReceiptPage() {
  const { payment } = Route.useLoaderData();

  return (
    <ProtectedRoute allowedRoles={["Guest", "Receptionist", "Super Admin"]}>
      <div className="min-h-screen bg-background flex flex-col">
        <div className="print:hidden">
          <SiteNav transparent={false} />
        </div>

        <main className="flex-1 max-w-[1000px] w-full mx-auto px-margin-mobile md:px-margin-desktop pt-28 pb-12 print:pt-4 print:pb-0">
          <PaymentReceiptView payment={payment} />
        </main>

        <div className="print:hidden">
          <SiteFooter />
        </div>
      </div>
    </ProtectedRoute>
  );
}
