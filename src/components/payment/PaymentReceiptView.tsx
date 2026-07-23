import { motion } from "framer-motion";
import { Link } from "@tanstack/react-router";
import { PaymentWithDetails } from "@/integrations/supabase/types";
import { formatNaira } from "@/data/rooms";
import { Icon } from "@/components/site/Icon";

interface PaymentReceiptViewProps {
  payment: PaymentWithDetails;
}

export function PaymentReceiptView({ payment }: PaymentReceiptViewProps) {
  const booking = payment.booking;
  const room = booking?.room;
  const guest = payment.guest || booking?.guest;

  const handlePrint = () => {
    window.print();
  };

  const formattedDate = payment.created_at
    ? new Date(payment.created_at).toLocaleDateString("en-NG", {
        weekday: "short",
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "N/A";

  const isSuccess = payment.payment_status === "Successful";
  const isPending = payment.payment_status === "Pending";
  const isFailed = payment.payment_status === "Failed";

  return (
    <div className="max-w-[850px] mx-auto space-y-6">
      {/* Top Action Bar (Print / Download / Navigation) - Hidden on Print */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 print:hidden">
        <Link
          to="/guest/dashboard"
          className="text-xs font-semibold text-secondary hover:underline flex items-center gap-1 uppercase tracking-wider"
        >
          <Icon name="arrow_back" size={16} /> Back to Guest Dashboard
        </Link>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handlePrint}
            className="px-5 py-2.5 bg-primary text-white rounded-xl text-xs font-bold uppercase tracking-wider hover:bg-primary-container transition-colors shadow-md flex items-center gap-2"
          >
            <span>🖨️ Print / Download PDF Receipt</span>
          </button>
        </div>
      </div>

      {/* Printable Receipt Card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white border border-outline-variant/60 rounded-2xl p-8 md:p-12 shadow-lg space-y-8 print:border-none print:shadow-none print:p-0"
      >
        {/* Receipt Header Banner */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 pb-8 border-b border-outline-variant/40">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="font-display font-bold text-2xl tracking-tight text-primary">
                SKYLINE SUITES
              </span>
              <span className="px-2 py-0.5 bg-secondary/10 text-secondary text-[10px] font-bold rounded uppercase tracking-widest">
                Lekki Luxury
              </span>
            </div>
            <p className="text-xs text-on-surface-variant">
              Plot 12, Admiralty Way, Lekki Phase 1, Lagos, Nigeria
            </p>
            <p className="text-[11px] text-on-surface-variant/80">
              Tel: +234 (0) 1 800 7595 • Email: reservations@skylinesuites.ng
            </p>
          </div>

          <div className="text-left sm:text-right space-y-2">
            <span className="text-xs font-bold text-secondary uppercase tracking-widest block">
              Official Payment Receipt
            </span>

            {/* Status Stamp */}
            <div
              className={`inline-block px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest border ${
                isSuccess
                  ? "bg-emerald-100 text-emerald-900 border-emerald-300"
                  : isPending
                    ? "bg-amber-100 text-amber-900 border-amber-300"
                    : "bg-rose-100 text-rose-900 border-rose-300"
              }`}
            >
              {isSuccess
                ? "✓ PAYMENT CONFIRMED"
                : isPending
                  ? "⏳ PENDING VERIFICATION"
                  : "✕ PAYMENT FAILED"}
            </div>
          </div>
        </div>

        {/* References Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 bg-surface-container-low p-5 rounded-xl border border-outline-variant/40 text-xs">
          <div>
            <span className="text-[10px] font-semibold text-on-surface-variant uppercase tracking-wider block">
              Payment Reference
            </span>
            <span className="font-mono font-bold text-primary text-sm">
              {payment.payment_reference}
            </span>
          </div>

          <div>
            <span className="text-[10px] font-semibold text-on-surface-variant uppercase tracking-wider block">
              Booking Ref
            </span>
            <span className="font-mono font-bold text-secondary text-sm">
              {booking?.booking_reference || "N/A"}
            </span>
          </div>

          <div>
            <span className="text-[10px] font-semibold text-on-surface-variant uppercase tracking-wider block">
              Payment Method
            </span>
            <span className="font-semibold text-primary">{payment.payment_method}</span>
          </div>

          <div>
            <span className="text-[10px] font-semibold text-on-surface-variant uppercase tracking-wider block">
              Payment Date
            </span>
            <span className="font-semibold text-primary">{formattedDate}</span>
          </div>
        </div>

        {/* Guest & Reservation Details Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 text-xs">
          {/* Guest Info */}
          <div className="space-y-3">
            <span className="text-[11px] font-bold text-secondary uppercase tracking-widest block pb-1 border-b border-outline-variant/30">
              Guest Information
            </span>

            <div className="space-y-1.5 text-on-surface-variant">
              <div className="flex justify-between">
                <span>Guest Name:</span>
                <span className="font-semibold text-primary">
                  {guest?.full_name || "Valued Guest"}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Email Address:</span>
                <span className="font-semibold text-primary">{guest?.email || "N/A"}</span>
              </div>
              <div className="flex justify-between">
                <span>Phone Number:</span>
                <span className="font-semibold text-primary">{guest?.phone_number || "N/A"}</span>
              </div>
              <div className="flex justify-between">
                <span>Transaction Ref:</span>
                <span className="font-mono text-primary font-semibold">
                  {payment.transaction_reference || "Pending"}
                </span>
              </div>
            </div>
          </div>

          {/* Stay Info */}
          <div className="space-y-3">
            <span className="text-[11px] font-bold text-secondary uppercase tracking-widest block pb-1 border-b border-outline-variant/30">
              Stay Itinerary
            </span>

            <div className="space-y-1.5 text-on-surface-variant">
              <div className="flex justify-between">
                <span>Reserved Suite:</span>
                <span className="font-semibold text-primary">
                  {room?.room_name || "Skyline Suite"}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Check-In Date:</span>
                <span className="font-semibold text-primary">{booking?.check_in_date}</span>
              </div>
              <div className="flex justify-between">
                <span>Check-Out Date:</span>
                <span className="font-semibold text-primary">{booking?.check_out_date}</span>
              </div>
              <div className="flex justify-between">
                <span>Duration / Guests:</span>
                <span className="font-semibold text-primary">
                  {booking?.total_nights} Night(s) • {booking?.number_of_guests} Guest(s)
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Payment Proof / Notes if Bank Transfer */}
        {payment.payment_method === "Bank Transfer" && (
          <div className="p-4 bg-surface-container-low rounded-xl border border-outline-variant/40 space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-bold text-primary uppercase tracking-wider text-[11px]">
                🏦 Bank Transfer Proof Attachment
              </span>
              <span
                className={`font-semibold px-2 py-0.5 rounded text-[10px] ${
                  isSuccess
                    ? "bg-emerald-100 text-emerald-800"
                    : isPending
                      ? "bg-amber-100 text-amber-800"
                      : "bg-rose-100 text-rose-800"
                }`}
              >
                {isSuccess
                  ? "Approved by Reception"
                  : isPending
                    ? "Pending Staff Review"
                    : "Rejected"}
              </span>
            </div>

            {payment.proof_url && (
              <div className="flex items-center gap-3">
                <a
                  href={payment.proof_url}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3 py-1.5 bg-white border border-outline-variant/60 rounded-lg text-secondary font-semibold hover:underline flex items-center gap-1"
                >
                  <span>📷 View Uploaded Receipt Proof</span>
                </a>
              </div>
            )}

            {payment.notes && (
              <p className="text-on-surface-variant italic">Staff Notes: "{payment.notes}"</p>
            )}
          </div>
        )}

        {/* Amount Table */}
        <div className="border border-outline-variant/60 rounded-xl overflow-hidden text-xs">
          <div className="bg-surface-container-low px-4 py-3 font-bold text-primary uppercase tracking-wider flex justify-between border-b border-outline-variant/40">
            <span>Description</span>
            <span>Amount</span>
          </div>

          <div className="p-4 space-y-2 text-on-surface-variant">
            <div className="flex justify-between">
              <span>
                {room?.room_name} ({booking?.total_nights} Night
                {booking && booking.total_nights > 1 ? "s" : ""})
              </span>
              <span className="font-semibold text-primary">
                {formatNaira(Number(booking?.room_price || 0) * (booking?.total_nights || 1))}
              </span>
            </div>

            <div className="flex justify-between text-[11px] text-on-surface-variant/80">
              <span>Lagos State Hospitality VAT (7.5%)</span>
              <span>
                {formatNaira(
                  Math.round(
                    Number(booking?.room_price || 0) * (booking?.total_nights || 1) * 0.075,
                  ),
                )}
              </span>
            </div>

            <div className="pt-3 border-t border-outline-variant/40 flex justify-between items-baseline text-base font-bold text-primary">
              <span className="uppercase tracking-wider text-xs">Total Amount Paid</span>
              <span className="font-display text-2xl text-secondary">
                {formatNaira(payment.amount)}
              </span>
            </div>
          </div>
        </div>

        {/* Footer Guarantee */}
        <div className="pt-6 border-t border-outline-variant/30 text-center text-[11px] text-on-surface-variant space-y-1">
          <p className="font-bold text-primary">Thank you for choosing Skyline Suites Lagos.</p>
          <p>
            This electronic receipt serves as official proof of payment. For check-in inquiries or
            concierge assistance, please present your booking reference code at the front desk.
          </p>
        </div>
      </motion.div>
    </div>
  );
}
