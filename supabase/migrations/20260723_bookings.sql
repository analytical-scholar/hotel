-- ==========================================
-- Skyline Suites - Phase 4 Bookings Migration
-- ==========================================

-- 1. Create bookings table
CREATE TABLE IF NOT EXISTS public.bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_reference TEXT UNIQUE NOT NULL,
  guest_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  room_id UUID NOT NULL REFERENCES public.rooms(id) ON DELETE CASCADE,
  check_in_date DATE NOT NULL,
  check_out_date DATE NOT NULL,
  number_of_guests INTEGER NOT NULL DEFAULT 1,
  total_nights INTEGER NOT NULL DEFAULT 1,
  room_price NUMERIC NOT NULL,
  total_amount NUMERIC NOT NULL,
  booking_status TEXT NOT NULL DEFAULT 'Pending Payment' CHECK (booking_status IN ('Pending Payment', 'Confirmed', 'Cancelled', 'Completed')),
  special_requests TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Indexes for performance
CREATE INDEX IF NOT EXISTS idx_bookings_guest_id ON public.bookings(guest_id);
CREATE INDEX IF NOT EXISTS idx_bookings_room_id ON public.bookings(room_id);
CREATE INDEX IF NOT EXISTS idx_bookings_status ON public.bookings(booking_status);
CREATE INDEX IF NOT EXISTS idx_bookings_check_in ON public.bookings(check_in_date);
CREATE INDEX IF NOT EXISTS idx_bookings_check_out ON public.bookings(check_out_date);

-- 3. Enable Row Level Security
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;

-- 4. RLS Policies for bookings
CREATE POLICY "Users can view own or staff view all bookings"
  ON public.bookings FOR SELECT
  USING (
    guest_id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role IN ('Receptionist', 'Super Admin')
    )
  );

CREATE POLICY "Users or staff can insert bookings"
  ON public.bookings FOR INSERT
  WITH CHECK (
    guest_id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role IN ('Receptionist', 'Super Admin')
    )
  );

CREATE POLICY "Users or staff can update bookings"
  ON public.bookings FOR UPDATE
  USING (
    guest_id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role IN ('Receptionist', 'Super Admin')
    )
  );

CREATE POLICY "Super Admins can delete bookings"
  ON public.bookings FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'Super Admin'
    )
  );
