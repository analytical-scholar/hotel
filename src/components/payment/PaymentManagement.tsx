import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { PaymentWithDetails, PaymentStatus } from "@/integrations/supabase/types";
import { getAllPayments, reviewBankTransferPayment } from "@/services/paymentService";
import { formatNaira } from "@/data/rooms";

export function PaymentManagement() {
  const [payments, setPayments] = useState<PaymentWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeStatus, setActiveStatus] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedPayment, setSelectedPayment] = useState<PaymentWithDetails | null>(null);
  const [rejectionNote, setRejectionNote] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  const fetchPayments = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getAllPayments({
        status: activeStatus,
        searchQuery,
      });
      setPayments(data);
    } catch (err) {
      console.error("Failed to load payments:", err);
      toast.error("Failed to fetch payment records");
    } finally {
      setLoading(false);
    }
  }, [activeStatus, searchQuery]);

  useEffect(() => {
    fetchPayments();
  }, [fetchPayments]);

  const handleReview = async (paymentId: string, isApproved: boolean) => {
    setIsProcessing(true);
    try {
      toast.loading(isApproved ? "Approving bank transfer payment..." : "Rejecting payment...", {
        id: "review-toast",
      });

      await reviewBankTransferPayment(paymentId, isApproved, rejectionNote);

      toast.success(
        isApproved
          ? "Payment Approved & Reservation Confirmed!"
          : "Payment Rejected and set to Failed.",
        { id: "review-toast" },
      );

      setSelectedPayment(null);
      setRejectionNote("");
      fetchPayments();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Review operation failed";
      toast.error("Action Failed", { id: "review-toast", description: msg });
    } finally {
      setIsProcessing(false);
    }
  };

  // Metrics
  const totalRevenue = payments
    .filter((p) => p.payment_status === "Successful")
    .reduce((sum, p) => sum + Number(p.amount || 0), 0);

  const pendingVerificationCount = payments.filter(
    (p) => p.payment_status === "Pending" && p.payment_method === "Bank Transfer",
  ).length;

  const successfulCount = payments.filter((p) => p.payment_status === "Successful").length;

  return (
    <div className="space-y-8">
      {/* Metrics Banner */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-emerald-50/80 border border-emerald-200/80 rounded-2xl p-5 space-y-1">
          <span className="text-[11px] font-bold text-emerald-900 uppercase tracking-widest block">
            Confirmed Revenue
          </span>
          <p className="font-display text-2xl font-bold text-emerald-950">
            {formatNaira(totalRevenue)}
          </p>
          <span className="text-[10px] text-emerald-800 font-semibold">
            {successfulCount} Successful Payment(s)
          </span>
        </div>

        <div className="bg-amber-50/80 border border-amber-200/80 rounded-2xl p-5 space-y-1">
          <span className="text-[11px] font-bold text-amber-900 uppercase tracking-widest block">
            Pending Proof Reviews
          </span>
          <p className="font-display text-2xl font-bold text-amber-950">
            {pendingVerificationCount}
          </p>
          <span className="text-[10px] text-amber-800 font-semibold">
            Bank Transfers Awaiting Verification
          </span>
        </div>

        <div className="bg-white border border-outline-variant/60 rounded-2xl p-5 space-y-1">
          <span className="text-[11px] font-bold text-secondary uppercase tracking-widest block">
            Total Transactions
          </span>
          <p className="font-display text-2xl font-bold text-primary">{payments.length}</p>
          <span className="text-[10px] text-on-surface-variant font-semibold">
            Paystack & Bank Transfer Logs
          </span>
        </div>
      </div>

      {/* Header & Controls */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 border-b border-outline-variant/40 pb-4">
        <div>
          <h2 className="font-display text-2xl font-semibold text-primary">
            Payment & Financial Audits
          </h2>
          <p className="text-xs text-on-surface-variant mt-0.5">
            Verify bank transfer receipts, audit Paystack transaction logs, and manage revenue
            records.
          </p>
        </div>

        {/* Search */}
        <div className="relative min-w-[280px]">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search ref, guest name, or tx..."
            className="w-full pl-9 pr-4 py-2 bg-white border border-outline-variant/60 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-secondary text-primary"
          />
          <span className="absolute left-3 top-2.5 text-on-surface-variant">🔍</span>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        {["All", "Pending", "Successful", "Failed", "Cancelled"].map((status) => (
          <button
            key={status}
            onClick={() => setActiveStatus(status)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
              activeStatus === status
                ? "bg-primary text-white shadow-sm"
                : "bg-white border border-outline-variant/60 text-on-surface-variant hover:bg-surface-container-low"
            }`}
          >
            {status}
          </button>
        ))}
      </div>

      {/* Payments Table */}
      {loading ? (
        <div className="py-12 text-center text-xs text-on-surface-variant flex items-center justify-center gap-2">
          <span className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          <span>Fetching payment records...</span>
        </div>
      ) : payments.length === 0 ? (
        <div className="py-12 text-center space-y-2 bg-surface-container-low rounded-2xl border border-outline-variant/40">
          <p className="text-sm font-semibold text-primary">No payments found</p>
          <p className="text-xs text-on-surface-variant">
            There are no payment records matching the selected status filter or query.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto border border-outline-variant/60 rounded-xl">
          <table className="w-full text-left text-xs">
            <thead className="bg-surface-container-low text-on-surface-variant uppercase tracking-wider text-[10px] border-b border-outline-variant/40 font-bold">
              <tr>
                <th className="p-3.5">Payment Ref</th>
                <th className="p-3.5">Guest Name</th>
                <th className="p-3.5">Booking Ref</th>
                <th className="p-3.5">Method</th>
                <th className="p-3.5">Amount</th>
                <th className="p-3.5">Proof / Tx Ref</th>
                <th className="p-3.5">Date</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5 text-right">Review Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/30 text-on-surface-variant">
              {payments.map((p) => {
                const isSuccess = p.payment_status === "Successful";
                const isPending = p.payment_status === "Pending";

                return (
                  <tr key={p.id} className="hover:bg-surface-container-low/50 transition-colors">
                    <td className="p-3.5 font-mono font-bold text-primary">
                      {p.payment_reference}
                    </td>
                    <td className="p-3.5 font-semibold text-primary">
                      {p.guest?.full_name || p.booking?.guest?.full_name || "Guest"}
                    </td>
                    <td className="p-3.5 font-mono text-secondary font-semibold">
                      {p.booking?.booking_reference || "N/A"}
                    </td>
                    <td className="p-3.5 font-medium">{p.payment_method}</td>
                    <td className="p-3.5 font-mono font-bold text-primary">
                      {formatNaira(p.amount)}
                    </td>
                    <td className="p-3.5">
                      {p.proof_url ? (
                        <a
                          href={p.proof_url}
                          target="_blank"
                          rel="noreferrer"
                          className="text-secondary font-semibold hover:underline flex items-center gap-1"
                        >
                          <span>📷 Proof Receipt</span>
                        </a>
                      ) : (
                        <span className="font-mono text-[11px]">
                          {p.transaction_reference || "N/A"}
                        </span>
                      )}
                    </td>
                    <td className="p-3.5 text-[11px]">
                      {new Date(p.created_at).toLocaleDateString("en-NG", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </td>
                    <td className="p-3.5">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                          isSuccess
                            ? "bg-emerald-100 text-emerald-900 border border-emerald-300"
                            : isPending
                              ? "bg-amber-100 text-amber-900 border border-amber-300"
                              : "bg-rose-100 text-rose-900 border border-rose-300"
                        }`}
                      >
                        {p.payment_status}
                      </span>
                    </td>
                    <td className="p-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedPayment(p)}
                        className="px-3 py-1 bg-primary text-white rounded-lg text-[11px] font-bold hover:bg-primary-container transition-colors"
                      >
                        Details & Verification
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Payment Details & Approval Modal */}
      <AnimatePresence>
        {selectedPayment && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl border border-outline-variant/60 p-6 max-w-lg w-full space-y-6 shadow-2xl overflow-y-auto max-h-[90vh]"
            >
              <div className="flex items-center justify-between pb-4 border-b border-outline-variant/40">
                <div>
                  <span className="text-[10px] font-bold text-secondary uppercase tracking-widest block">
                    Payment Verification Detail
                  </span>
                  <h3 className="font-display text-xl font-bold text-primary font-mono">
                    {selectedPayment.payment_reference}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedPayment(null)}
                  className="w-8 h-8 rounded-full bg-surface-container-low text-on-surface-variant font-bold hover:bg-surface-container-high flex items-center justify-center"
                >
                  ✕
                </button>
              </div>

              {/* Grid details */}
              <div className="space-y-4 text-xs">
                <div className="grid grid-cols-2 gap-3 bg-surface-container-low p-4 rounded-xl border border-outline-variant/40">
                  <div>
                    <span className="text-[10px] text-on-surface-variant font-semibold uppercase block">
                      Guest Name
                    </span>
                    <span className="font-bold text-primary">
                      {selectedPayment.guest?.full_name ||
                        selectedPayment.booking?.guest?.full_name ||
                        "Guest"}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-on-surface-variant font-semibold uppercase block">
                      Amount Due
                    </span>
                    <span className="font-bold text-secondary font-mono text-sm">
                      {formatNaira(selectedPayment.amount)}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-on-surface-variant font-semibold uppercase block">
                      Method
                    </span>
                    <span className="font-bold text-primary">{selectedPayment.payment_method}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-on-surface-variant font-semibold uppercase block">
                      Status
                    </span>
                    <span className="font-bold text-primary">{selectedPayment.payment_status}</span>
                  </div>
                </div>

                {/* Uploaded Proof Receipt if Bank Transfer */}
                {selectedPayment.proof_url && (
                  <div className="space-y-2">
                    <span className="font-bold text-primary uppercase tracking-wider text-[11px] block">
                      📷 Uploaded Bank Transfer Receipt Proof
                    </span>
                    <div className="border border-outline-variant/60 rounded-xl overflow-hidden max-h-64 bg-black/5 flex items-center justify-center">
                      <img
                        src={selectedPayment.proof_url}
                        alt="Transfer Receipt Proof"
                        className="max-h-60 object-contain mx-auto"
                      />
                    </div>
                    <a
                      href={selectedPayment.proof_url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-secondary text-[11px] font-bold hover:underline block text-center"
                    >
                      Open Full Receipt Image in New Tab ↗
                    </a>
                  </div>
                )}

                {/* Rejection Note input */}
                {selectedPayment.payment_status === "Pending" && (
                  <div className="space-y-1 pt-2">
                    <label className="font-semibold text-primary block text-[11px]">
                      Rejection Notes / Audit Reason (Optional if rejecting):
                    </label>
                    <textarea
                      value={rejectionNote}
                      onChange={(e) => setRejectionNote(e.target.value)}
                      placeholder="e.g., Transfer receipt unreadable or incomplete amount..."
                      className="w-full p-2.5 bg-white border border-outline-variant/60 rounded-xl text-xs text-primary focus:outline-none focus:ring-1 focus:ring-secondary"
                      rows={2}
                    />
                  </div>
                )}
              </div>

              {/* Modal Footer Actions */}
              <div className="pt-4 border-t border-outline-variant/40 flex items-center justify-end gap-3">
                {selectedPayment.payment_status === "Pending" ? (
                  <>
                    <button
                      type="button"
                      disabled={isProcessing}
                      onClick={() => handleReview(selectedPayment.id, false)}
                      className="px-4 py-2.5 bg-rose-100 text-rose-900 border border-rose-300 rounded-xl text-xs font-bold uppercase tracking-wider hover:bg-rose-200 transition-colors disabled:opacity-50"
                    >
                      Reject Payment
                    </button>
                    <button
                      type="button"
                      disabled={isProcessing}
                      onClick={() => handleReview(selectedPayment.id, true)}
                      className="px-6 py-2.5 bg-emerald-800 text-white rounded-xl text-xs font-bold uppercase tracking-wider hover:bg-emerald-900 transition-colors shadow-md disabled:opacity-50"
                    >
                      Approve & Confirm Stay
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => setSelectedPayment(null)}
                    className="px-6 py-2.5 bg-primary text-white rounded-xl text-xs font-bold uppercase tracking-wider hover:bg-primary-container transition-colors"
                  >
                    Close
                  </button>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
