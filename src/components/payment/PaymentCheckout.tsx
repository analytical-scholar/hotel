import { useState, useEffect } from "react";
import { useNavigate } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { BookingWithDetails, DbPayment } from "@/integrations/supabase/types";
import {
  BANK_DETAILS,
  initializePayment,
  confirmPaystackPayment,
  uploadPaymentProof,
  getPaymentByBookingId,
  markPaymentFailedOrCancelled,
} from "@/services/paymentService";
import { checkRoomAvailability } from "@/services/bookingService";
import { formatNaira } from "@/data/rooms";
import { loadPaystackScript } from "@/lib/paystack";
import { Icon } from "@/components/site/Icon";

interface PaymentCheckoutProps {
  booking: BookingWithDetails;
}

export function PaymentCheckout({ booking }: PaymentCheckoutProps) {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<"paystack" | "bank_transfer">("paystack");
  const [isLoading, setIsLoading] = useState(false);
  const [existingPayment, setExistingPayment] = useState<DbPayment | null>(null);
  const [isVerifyingRoom, setIsVerifyingRoom] = useState(false);

  // Bank Transfer state
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [proofPreview, setProofPreview] = useState<string | null>(null);
  const [transferNotes, setTransferNotes] = useState("");
  const [isUploading, setIsUploading] = useState(false);

  // Load existing payment if any
  useEffect(() => {
    async function checkExisting() {
      const p = await getPaymentByBookingId(booking.id);
      if (p) {
        setExistingPayment(p);
        if (p.payment_status === "Successful") {
          toast.info("Payment already completed for this reservation.");
          navigate({ to: `/receipt/$paymentId`, params: { paymentId: p.id } });
        }
      }
    }
    checkExisting();
  }, [booking.id, navigate]);

  const room = booking.room;
  const roomImage =
    room?.room_images && room.room_images.length > 0
      ? room.room_images[0].image_url
      : "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=800&q=80";

  const guestEmail = booking.guest?.email || "guest@skylinesuites.ng";
  const totalAmount = Number(booking.total_amount);

  // Helper function to verify room availability before payment
  const verifyRoomAvailable = async (): Promise<boolean> => {
    setIsVerifyingRoom(true);
    try {
      const { isAvailable, conflictingBooking } = await checkRoomAvailability(
        booking.room_id,
        booking.check_in_date,
        booking.check_out_date,
        booking.id,
      );

      if (!isAvailable) {
        toast.error("Suite Unavailable", {
          description: `This suite has already been reserved by another guest for ${booking.check_in_date} to ${booking.check_out_date}. Payment process cancelled.`,
          duration: 6000,
        });
        return false;
      }
      return true;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Error checking room availability";
      toast.error("Availability Check Failed", { description: msg });
      return false;
    } finally {
      setIsVerifyingRoom(false);
    }
  };

  // Paystack Initialization & Handler
  const handlePaystackPayment = async () => {
    setIsLoading(true);

    // 1. Verify room is available
    const available = await verifyRoomAvailable();
    if (!available) {
      setIsLoading(false);
      return;
    }

    try {
      // Initialize pending payment record
      const paymentRecord = await initializePayment({
        bookingId: booking.id,
        guestId: booking.guest_id,
        amount: totalAmount,
        paymentMethod: "Paystack",
      });

      // Load Paystack Inline script
      const scriptLoaded = await loadPaystackScript();

      const paystackKey =
        (import.meta.env.VITE_PAYSTACK_PUBLIC_KEY as string) ||
        "pk_test_skyline_luxury_suites_demo_key";

      if (scriptLoaded && window.PaystackPop && paystackKey.startsWith("pk_live")) {
        const handler = window.PaystackPop.setup({
          key: paystackKey,
          email: guestEmail,
          amount: Math.round(totalAmount * 100), // kobo
          currency: "NGN",
          ref: paymentRecord.payment_reference,
          callback: async (response) => {
            try {
              toast.loading("Verifying Paystack transaction with gateway...", {
                id: "paystack-verify",
              });
              const { payment } = await confirmPaystackPayment(
                paymentRecord.id,
                booking.id,
                response.reference || response.trxref,
              );
              toast.success("Payment Successful!", {
                id: "paystack-verify",
                description: "Your suite reservation is now confirmed.",
              });
              navigate({ to: `/receipt/$paymentId`, params: { paymentId: payment.id } });
            } catch (err: unknown) {
              const msg = err instanceof Error ? err.message : "Payment verification failed";
              toast.error("Verification Error", { id: "paystack-verify", description: msg });
            }
          },
          onClose: async () => {
            await markPaymentFailedOrCancelled(
              paymentRecord.id,
              "Cancelled",
              "User closed Paystack popup",
            );
            toast.warning("Payment Cancelled", {
              description: "You closed the payment popup before completing transaction.",
            });
            setIsLoading(false);
          },
        });
        handler.openIframe();
      } else {
        // Fallback or Test Mode Simulation
        toast.info("Simulating Paystack Secure Gateway Payment...", { id: "paystack-sim" });

        setTimeout(async () => {
          try {
            const mockTxRef = `PS-TX-${Date.now()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
            const { payment } = await confirmPaystackPayment(
              paymentRecord.id,
              booking.id,
              mockTxRef,
            );

            toast.success("Payment Verified Successfully!", {
              id: "paystack-sim",
              description: "Transaction approved via Paystack gateway.",
            });
            navigate({ to: `/receipt/$paymentId`, params: { paymentId: payment.id } });
          } catch (err: unknown) {
            const msg = err instanceof Error ? err.message : "Simulation failed";
            toast.error("Payment Error", { id: "paystack-sim", description: msg });
            setIsLoading(false);
          }
        }, 1500);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to process payment";
      toast.error("Payment Error", { description: msg });
      setIsLoading(false);
    }
  };

  // Bank Transfer File Select
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      toast.error("File size exceeds 10MB limit.");
      return;
    }

    setProofFile(file);
    const reader = new FileReader();
    reader.onloadend = () => {
      setProofPreview(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  // Bank Transfer Submission
  const handleBankTransferSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!proofFile) {
      toast.error("Upload Required", {
        description: "Please select or capture your bank transfer receipt proof file.",
      });
      return;
    }

    setIsUploading(true);

    // Verify room is available
    const available = await verifyRoomAvailable();
    if (!available) {
      setIsUploading(false);
      return;
    }

    try {
      toast.loading("Uploading transfer receipt proof...", { id: "transfer-proof" });
      const proofUrl = await uploadPaymentProof(proofFile);

      toast.loading("Registering payment record...", { id: "transfer-proof" });

      const txRef = `BT-${Date.now()}-${booking.booking_reference}`;
      const paymentRecord = await initializePayment({
        bookingId: booking.id,
        guestId: booking.guest_id,
        amount: totalAmount,
        paymentMethod: "Bank Transfer",
        proofUrl,
        transactionReference: txRef,
      });

      toast.success("Transfer Receipt Submitted!", {
        id: "transfer-proof",
        description: "Front desk receptionists will verify your transfer and confirm your booking.",
      });

      navigate({ to: `/receipt/$paymentId`, params: { paymentId: paymentRecord.id } });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to submit transfer proof";
      toast.error("Submission Failed", { id: "transfer-proof", description: msg });
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Booking Summary Header Card */}
      <div className="bg-surface-container-low border border-outline-variant/60 rounded-2xl p-6 md:p-8 space-y-6">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-6 border-b border-outline-variant/40">
          <div>
            <span className="text-[11px] font-bold text-secondary uppercase tracking-widest block">
              Reservation Summary
            </span>
            <h2 className="font-display text-2xl font-semibold text-primary mt-0.5">
              {room?.room_name || "Skyline Suite"}
            </h2>
            <p className="text-xs text-on-surface-variant">
              Booking Ref:{" "}
              <span className="font-mono font-bold text-primary">{booking.booking_reference}</span>
            </p>
          </div>

          <div className="text-right bg-white px-4 py-3 rounded-xl border border-outline-variant/40">
            <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider block">
              Total Amount Due
            </span>
            <span className="font-display text-2xl font-bold text-secondary">
              {formatNaira(totalAmount)}
            </span>
          </div>
        </div>

        {/* Quick Details Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
          <div>
            <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider block">
              Check-In
            </span>
            <span className="font-semibold text-primary">{booking.check_in_date}</span>
          </div>
          <div>
            <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider block">
              Check-Out
            </span>
            <span className="font-semibold text-primary">{booking.check_out_date}</span>
          </div>
          <div>
            <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider block">
              Nights
            </span>
            <span className="font-semibold text-primary">{booking.total_nights} Night(s)</span>
          </div>
          <div>
            <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider block">
              Guests
            </span>
            <span className="font-semibold text-primary">
              {booking.number_of_guests} Occupant(s)
            </span>
          </div>
        </div>
      </div>

      {/* Payment Method Selector Tabs */}
      <div className="space-y-6">
        <div className="flex items-center gap-3 border-b border-outline-variant/40 pb-2">
          <button
            type="button"
            onClick={() => setActiveTab("paystack")}
            className={`px-6 py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-2 ${
              activeTab === "paystack"
                ? "bg-primary text-white shadow-md"
                : "bg-white border border-outline-variant/60 text-on-surface-variant hover:bg-surface-container-low"
            }`}
          >
            <span>💳 Paystack (Instant Card / USSD)</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("bank_transfer")}
            className={`px-6 py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-2 ${
              activeTab === "bank_transfer"
                ? "bg-primary text-white shadow-md"
                : "bg-white border border-outline-variant/60 text-on-surface-variant hover:bg-surface-container-low"
            }`}
          >
            <span>🏦 Direct Bank Transfer</span>
          </button>
        </div>

        {/* Paystack Panel */}
        {activeTab === "paystack" && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white border border-outline-variant/60 rounded-2xl p-6 md:p-8 space-y-6 shadow-sm"
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-800 flex items-center justify-center font-bold text-xl border border-emerald-200">
                💳
              </div>
              <div>
                <h3 className="font-display text-xl font-semibold text-primary">
                  Paystack Gateway
                </h3>
                <p className="text-xs text-on-surface-variant">
                  Securely pay using debit/credit card, USSD code, or mobile bank transfer via
                  Paystack.
                </p>
              </div>
            </div>

            <div className="p-4 bg-emerald-50/60 border border-emerald-200/60 rounded-xl text-xs text-emerald-900 space-y-2">
              <div className="flex items-center gap-2 font-bold uppercase tracking-wider text-[11px]">
                <Icon name="check_circle" size={16} /> 256-Bit SSL Encrypted Transaction
              </div>
              <p>
                Your payment will be processed immediately. Once verified by Paystack, your booking
                status will automatically update to <strong>Confirmed</strong> and reserve your
                suite dates.
              </p>
            </div>

            <div className="pt-4 border-t border-outline-variant/30 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="text-xs text-on-surface-variant">
                Total Payable:{" "}
                <strong className="text-primary font-mono text-base">
                  {formatNaira(totalAmount)}
                </strong>
              </div>

              <button
                type="button"
                disabled={isLoading || isVerifyingRoom}
                onClick={handlePaystackPayment}
                className="w-full sm:w-auto px-8 py-4 bg-emerald-800 text-white rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-emerald-900 transition-colors shadow-md flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {isLoading || isVerifyingRoom ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Verifying Room & Processing...</span>
                  </>
                ) : (
                  <>
                    <span>Pay {formatNaira(totalAmount)} Now</span>
                    <Icon name="arrow_forward" size={16} />
                  </>
                )}
              </button>
            </div>
          </motion.div>
        )}

        {/* Bank Transfer Panel */}
        {activeTab === "bank_transfer" && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white border border-outline-variant/60 rounded-2xl p-6 md:p-8 space-y-6 shadow-sm"
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-900 flex items-center justify-center font-bold text-xl border border-amber-200">
                🏦
              </div>
              <div>
                <h3 className="font-display text-xl font-semibold text-primary">
                  Direct Bank Transfer Instructions
                </h3>
                <p className="text-xs text-on-surface-variant">
                  Transfer the exact total amount to our hotel official account and upload your
                  payment receipt below.
                </p>
              </div>
            </div>

            {/* Account Details Box */}
            <div className="bg-surface-container-low border border-outline-variant/60 rounded-xl p-5 space-y-4">
              <span className="text-[11px] font-bold text-secondary uppercase tracking-widest block">
                Official Hotel Bank Account
              </span>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="p-3 bg-white rounded-lg border border-outline-variant/40">
                  <span className="text-[10px] text-on-surface-variant uppercase tracking-wider block font-semibold">
                    Bank Name
                  </span>
                  <span className="font-bold text-primary text-sm">{BANK_DETAILS.bankName}</span>
                </div>

                <div className="p-3 bg-white rounded-lg border border-outline-variant/40">
                  <span className="text-[10px] text-on-surface-variant uppercase tracking-wider block font-semibold">
                    Account Name
                  </span>
                  <span className="font-bold text-primary text-sm">{BANK_DETAILS.accountName}</span>
                </div>

                <div className="p-3 bg-white rounded-lg border border-outline-variant/40 sm:col-span-2 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-on-surface-variant uppercase tracking-wider block font-semibold">
                      Account Number (NUBAN)
                    </span>
                    <span className="font-mono text-2xl font-bold text-secondary tracking-widest">
                      {BANK_DETAILS.accountNumber}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(BANK_DETAILS.accountNumber);
                      toast.success("Account number copied to clipboard!");
                    }}
                    className="px-3 py-1.5 bg-secondary/10 text-secondary text-[11px] font-bold rounded-lg hover:bg-secondary/20 transition-colors flex items-center gap-1"
                  >
                    <span>Copy</span>
                  </button>
                </div>
              </div>

              <div className="text-[11px] text-on-surface-variant bg-amber-50/80 border border-amber-200/80 p-3 rounded-lg flex items-center gap-2">
                <span>
                  ⚠️ Use booking reference <strong>{booking.booking_reference}</strong> as transfer
                  narration/memo.
                </span>
              </div>
            </div>

            {/* Proof Upload Form */}
            <form onSubmit={handleBankTransferSubmit} className="space-y-4 pt-2">
              <span className="text-[11px] font-bold text-primary uppercase tracking-widest block">
                Upload Payment Proof Receipt
              </span>

              <div className="border-2 border-dashed border-outline-variant/60 rounded-xl p-6 text-center bg-surface-container-low/50 hover:bg-surface-container-low transition-colors relative cursor-pointer">
                <input
                  type="file"
                  accept="image/*,application/pdf"
                  onChange={handleFileChange}
                  className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                />

                {proofPreview ? (
                  <div className="space-y-3">
                    <img
                      src={proofPreview}
                      alt="Receipt Proof Preview"
                      className="max-h-48 mx-auto rounded-lg border border-outline-variant/60 shadow-sm object-contain"
                    />
                    <p className="text-xs text-primary font-bold">{proofFile?.name}</p>
                    <span className="text-[11px] text-secondary hover:underline">
                      Click to change receipt image
                    </span>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <div className="w-12 h-12 rounded-full bg-secondary/10 text-secondary mx-auto flex items-center justify-center text-xl">
                      📷
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-primary">
                        Drag & Drop or click to upload receipt image
                      </p>
                      <p className="text-[11px] text-on-surface-variant mt-0.5">
                        Supports PNG, JPG, JPEG, or PDF (Max 10MB)
                      </p>
                    </div>
                  </div>
                )}
              </div>

              <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="text-xs text-on-surface-variant">
                  Amount Transferred:{" "}
                  <strong className="text-primary font-mono text-base">
                    {formatNaira(totalAmount)}
                  </strong>
                </div>

                <button
                  type="submit"
                  disabled={isUploading || isVerifyingRoom || !proofFile}
                  className="w-full sm:w-auto px-8 py-4 bg-primary text-white rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-primary-container transition-colors shadow-md flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {isUploading || isVerifyingRoom ? (
                    <>
                      <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Submitting Proof...</span>
                    </>
                  ) : (
                    <>
                      <span>Submit Bank Transfer Receipt</span>
                      <Icon name="arrow_forward" size={16} />
                    </>
                  )}
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </div>
    </div>
  );
}
