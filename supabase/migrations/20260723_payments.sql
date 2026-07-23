-- ==========================================
-- Skyline Suites - Phase 5 Payments Migration
-- ==========================================

-- 1. Create payments table
CREATE TABLE IF NOT EXISTS public.payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
  guest_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  payment_reference TEXT UNIQUE NOT NULL,
  transaction_reference TEXT,
  payment_method TEXT NOT NULL CHECK (payment_method IN ('Paystack', 'Bank Transfer')),
  amount NUMERIC NOT NULL,
  currency TEXT NOT NULL DEFAULT 'NGN',
  payment_status TEXT NOT NULL DEFAULT 'Pending' CHECK (payment_status IN ('Pending', 'Successful', 'Failed', 'Cancelled')),
  proof_url TEXT,
  notes TEXT,
  verified_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Indexes for fast lookup
CREATE INDEX IF NOT EXISTS idx_payments_booking_id ON public.payments(booking_id);
CREATE INDEX IF NOT EXISTS idx_payments_guest_id ON public.payments(guest_id);
CREATE INDEX IF NOT EXISTS idx_payments_status ON public.payments(payment_status);
CREATE INDEX IF NOT EXISTS idx_payments_reference ON public.payments(payment_reference);

-- 3. Enable RLS
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;

-- 4. RLS Policies
CREATE POLICY "Users can view own or staff view all payments"
  ON public.payments FOR SELECT
  USING (
    guest_id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role IN ('Receptionist', 'Super Admin')
    )
  );

CREATE POLICY "Users or staff can insert payments"
  ON public.payments FOR INSERT
  WITH CHECK (
    guest_id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role IN ('Receptionist', 'Super Admin')
    )
  );

CREATE POLICY "Users or staff can update payments"
  ON public.payments FOR UPDATE
  USING (
    guest_id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role IN ('Receptionist', 'Super Admin')
    )
  );

CREATE POLICY "Super Admins can delete payments"
  ON public.payments FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'Super Admin'
    )
  );
