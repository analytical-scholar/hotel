import { useState, useEffect } from "react";
import { Link } from "@tanstack/react-router";
import { useAuth } from "@/context/AuthContext";
import { PaymentWithDetails } from "@/integrations/supabase/types";
import { getGuestPayments } from "@/services/paymentService";
import { formatNaira } from "@/data/rooms";

export function PaymentHistory() {
  const { user } = useAuth();
  const [payments, setPayments] = useState<PaymentWithDetails[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadPayments() {
      if (!user) return;
      setIsLoading(true);
      try {
        const data = await getGuestPayments(user.id);
        setPayments(data);
      } catch (err) {
        console.error("Failed to load guest payments:", err);
      } finally {
        setIsLoading(false);
      }
    }
    loadPayments();
  }, [user]);

  if (isLoading) {
    return (
      <div className="py-12 text-center text-xs text-on-surface-variant flex items-center justify-center gap-2">
        <span className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        <span>Loading payment records...</span>
      </div>
    );
  }

  if (payments.length === 0) {
    return (
      <div className="py-12 text-center space-y-3">
        <div className="w-12 h-12 rounded-full bg-surface-container-low text-on-surface-variant flex items-center justify-center mx-auto text-xl">
          💳
        </div>
        <h3 className="font-display text-lg font-semibold text-primary">No Payment History</h3>
        <p className="text-xs text-on-surface-variant max-w-sm mx-auto">
          You have no transaction records on file. Payments for suite reservations will appear here.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b border-outline-variant/40 pb-4">
        <div>
          <h3 className="font-display text-xl font-semibold text-primary">My Payment History</h3>
          <p className="text-xs text-on-surface-variant">
            View transaction references, payment receipts, and status logs.
          </p>
        </div>
        <span className="px-3 py-1 bg-surface-container-low text-primary text-xs font-bold rounded-full">
          {payments.length} Transaction(s)
        </span>
      </div>

      <div className="overflow-x-auto border border-outline-variant/60 rounded-xl">
        <table className="w-full text-left text-xs">
          <thead className="bg-surface-container-low text-on-surface-variant uppercase tracking-wider text-[10px] border-b border-outline-variant/40 font-bold">
            <tr>
              <th className="p-3.5">Payment Ref</th>
              <th className="p-3.5">Booking Ref</th>
              <th className="p-3.5">Suite</th>
              <th className="p-3.5">Method</th>
              <th className="p-3.5">Amount</th>
              <th className="p-3.5">Date</th>
              <th className="p-3.5">Status</th>
              <th className="p-3.5 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-outline-variant/30 text-on-surface-variant">
            {payments.map((p) => {
              const isSuccess = p.payment_status === "Successful";
              const isPending = p.payment_status === "Pending";

              return (
                <tr key={p.id} className="hover:bg-surface-container-low/50 transition-colors">
                  <td className="p-3.5 font-mono font-bold text-primary">{p.payment_reference}</td>
                  <td className="p-3.5 font-mono text-secondary font-semibold">
                    {p.booking?.booking_reference || "N/A"}
                  </td>
                  <td className="p-3.5 font-semibold text-primary">
                    {p.booking?.room?.room_name || "Suite"}
                  </td>
                  <td className="p-3.5">{p.payment_method}</td>
                  <td className="p-3.5 font-mono font-bold text-primary">
                    {formatNaira(p.amount)}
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
                    <Link
                      to="/receipt/$paymentId"
                      params={{ paymentId: p.id }}
                      className="px-3 py-1 bg-secondary/10 text-secondary hover:bg-secondary/20 rounded-lg text-[11px] font-bold transition-colors inline-flex items-center gap-1"
                    >
                      <span>Receipt →</span>
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
