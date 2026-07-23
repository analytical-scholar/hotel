-- ==========================================
-- Skyline Suites - Phase 3 Hotel & Room Management Migration
-- ==========================================

-- 1. Create rooms table
CREATE TABLE IF NOT EXISTS public.rooms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  room_number TEXT UNIQUE NOT NULL,
  room_name TEXT NOT NULL,
  room_type TEXT NOT NULL,
  description TEXT,
  price_per_night NUMERIC NOT NULL,
  capacity INTEGER NOT NULL DEFAULT 2,
  size TEXT DEFAULT '35 m²',
  bed_type TEXT DEFAULT '1 King Bed',
  bathrooms INTEGER NOT NULL DEFAULT 1,
  status TEXT NOT NULL DEFAULT 'Available' CHECK (status IN ('Available', 'Occupied', 'Maintenance')),
  featured BOOLEAN NOT NULL DEFAULT false,
  amenities TEXT[] DEFAULT '{}'::TEXT[],
  slug TEXT UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Index for room filtering and status checks
CREATE INDEX IF NOT EXISTS idx_rooms_status ON public.rooms(status);
CREATE INDEX IF NOT EXISTS idx_rooms_room_type ON public.rooms(room_type);
CREATE INDEX IF NOT EXISTS idx_rooms_featured ON public.rooms(featured);

-- 2. Create room_images table
CREATE TABLE IF NOT EXISTS public.room_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id UUID NOT NULL REFERENCES public.rooms(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_room_images_room_id ON public.room_images(room_id);

-- 3. Enable RLS
ALTER TABLE public.rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.room_images ENABLE ROW LEVEL SECURITY;

-- 4. RLS Policies for rooms
-- Guests/Public can view rooms
CREATE POLICY "Public can view rooms"
  ON public.rooms FOR SELECT
  USING (true);

-- Receptionist and Super Admin can create rooms
CREATE POLICY "Staff can create rooms"
  ON public.rooms FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role IN ('Receptionist', 'Super Admin')
    )
  );

-- Receptionist and Super Admin can edit rooms
CREATE POLICY "Staff can update rooms"
  ON public.rooms FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role IN ('Receptionist', 'Super Admin')
    )
  );

-- ONLY Super Admin can delete rooms
CREATE POLICY "Super Admins can delete rooms"
  ON public.rooms FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'Super Admin'
    )
  );

-- 5. RLS Policies for room_images
CREATE POLICY "Public can view room images"
  ON public.room_images FOR SELECT
  USING (true);

CREATE POLICY "Staff can insert room images"
  ON public.room_images FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role IN ('Receptionist', 'Super Admin')
    )
  );

CREATE POLICY "Staff can update room images"
  ON public.room_images FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role IN ('Receptionist', 'Super Admin')
    )
  );

CREATE POLICY "Staff can delete room images"
  ON public.room_images FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role IN ('Receptionist', 'Super Admin')
    )
  );

-- 6. Setup Storage Bucket for Room Images
INSERT INTO storage.buckets (id, name, public)
VALUES ('room-images', 'room-images', true)
ON CONFLICT (id) DO NOTHING;

-- Storage RLS Policies
CREATE POLICY "Public view room storage images"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'room-images');

CREATE POLICY "Staff upload room storage images"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'room-images' AND
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role IN ('Receptionist', 'Super Admin')
    )
  );

CREATE POLICY "Staff delete room storage images"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'room-images' AND
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role IN ('Receptionist', 'Super Admin')
    )
  );

-- Seed Initial Room Data
INSERT INTO public.rooms (id, room_number, room_name, room_type, description, price_per_night, capacity, size, bed_type, bathrooms, status, featured, amenities, slug)
VALUES
(
  'a0000000-0000-0000-0000-000000000001',
  '1001',
  'Presidential Sky Suite',
  'Presidential Suite',
  'Our flagship sanctuary on the highest floor, with panoramic views of the Lekki-Ikoyi Link Bridge and the Atlantic ocean coastline.',
  750000,
  4,
  '120 m²',
  '2 King Beds',
  2,
  'Available',
  true,
  ARRAY['High-speed WiFi', 'Climate Control', 'Premium Minibar', 'Smart Entertainment', 'Executive Desk', 'Nespresso Bar', '24/7 Butler', 'Valet Parking'],
  'presidential-sky-suite'
),
(
  'a0000000-0000-0000-0000-000000000002',
  '802',
  'Executive Business Suite',
  'Executive Room',
  'Designed for the modern executive, with a dedicated workspace, ergonomic seating, and panoramic Lagos skyline views.',
  185000,
  2,
  '60 m²',
  '1 King Bed',
  1,
  'Available',
  true,
  ARRAY['High-speed WiFi', 'Executive Desk', 'Business Lounge', 'Nespresso Bar', 'Climate Control', '4K Smart TV'],
  'executive-business-suite'
),
(
  'a0000000-0000-0000-0000-000000000003',
  '605',
  'Ocean View Deluxe',
  'Deluxe Room',
  'A serene deluxe room framed by the Atlantic Ocean, with light oak accents, gold details, and private balcony.',
  145000,
  2,
  '55 m²',
  '1 Queen Bed',
  1,
  'Available',
  true,
  ARRAY['Private Balcony', 'Nespresso', 'High-speed WiFi', 'Climate Control', 'Smart Entertainment', 'Marble Bath'],
  'ocean-view-deluxe'
),
(
  'a0000000-0000-0000-0000-000000000004',
  '404',
  'Family Royal Suite',
  'Family Suite',
  'Spacious interconnected family suite featuring two master bedrooms, children play corner, and expansive living lounge.',
  220000,
  5,
  '85 m²',
  '1 King & 2 Single Beds',
  2,
  'Available',
  false,
  ARRAY['High-speed WiFi', 'Living Room', 'Kids Area', 'Nespresso', 'Climate Control', 'Smart TV'],
  'family-royal-suite'
),
(
  'a0000000-0000-0000-0000-000000000005',
  '201',
  'Standard Luxury Room',
  'Standard Room',
  'Thoughtfully designed entry-level room for business travelers with Lagos city views, premium bed linens, and workspace.',
  85000,
  2,
  '32 m²',
  '1 King Bed',
  1,
  'Available',
  false,
  ARRAY['High-speed WiFi', 'Climate Control', 'Smart TV', 'Coffee Bar', 'Work Desk'],
  'standard-luxury-room'
)
ON CONFLICT (room_number) DO NOTHING;

-- Seed Images for Initial Rooms
INSERT INTO public.room_images (room_id, image_url, display_order)
VALUES
('a0000000-0000-0000-0000-000000000001', 'https://lh3.googleusercontent.com/aida-public/AB6AXuBkXvYsksdktTYgykwFp_ThJxE05P2kniMMLPJwinF2wK8yL6oLv5P0DA2z2D_QiaoUpIzmfjx8a42WqvXPU8vwYa5jxciM0_3E51_bBtWN7gPgIbFxOEk8acB92BEuFOcCuGqItCX2oXD2ygJ49qJjoeZmFrfXjpHosL4jNC7hK7YXzz2IiSt-FLUU6xPX4Ub4-jupNJ1r-YiqajlNlYfu6novmVhLq0JrwD8bnMYm1DuiUDpwWb37', 1),
('a0000000-0000-0000-0000-000000000001', 'https://lh3.googleusercontent.com/aida-public/AB6AXuD4oZ-Hi5mBRrdtCnDdlCM-v6eaFl_g8HnTGonTuffB6yy0E5CJ35VRAEOrbhTvQoxdqntz7v17T41hJObXj589GW1RJQaysGp9ybl6XxSEhmMckiw6eoyhcBU404zDoQyLuIwL8RHKZTjXprHMFePJEzpeI1qOdkrSI-SdGFkMAQn6Nx0YVhGuWjxrqDYS_2iLeKiO19Q9A8kPedzZBTYOpmlwT-O0AfT0n8NlgXmic0287M4J67O6', 2),
('a0000000-0000-0000-0000-000000000002', 'https://lh3.googleusercontent.com/aida-public/AB6AXuDubEOj7txNhAHq5RCqa0ehNefoQzeu18a2fQGonm8wEVmntVpTb6UF8pCQVDYIXki3qUSSkWkspkiMZ7f2Wkn4wHk8yFEffE4DPLA-VP5sgle5TNU3JCTuaXbSBhcHVKKoPRwkpY_71WKJqy3WnFklKw__GRXZow46W4IVn8CYDtPESuDsk3LnC4zUq26LG5M1EWsB0pS-9eu1r7LRN9TDsQxl9OIhNtCcWDpx4j7O5QLgzkTDQSX2', 1),
('a0000000-0000-0000-0000-000000000003', 'https://lh3.googleusercontent.com/aida-public/AB6AXuCraJdjajHHLtVQZRIS7oZGcsM873QbwEypHinfKP0SyvHaQac2B5XnqRL3mssgEgRoIk6dOhJsaW2PbLgZWUWiWDoOf9AehHreD6rCjXajLG8TVMVB4ZcQVxOPUJDz-S61cdqBZ4OjwaMUtOOOuLSnuRojyvN9nEmWF9O2nikC_T5k1yG3_9v72ndnNd8PHsIBYDGAksJqvpKtEjkkYm_addku3ojlIImlpHN18_z8WFq8TgYkQDnN', 1),
('a0000000-0000-0000-0000-000000000004', 'https://lh3.googleusercontent.com/aida-public/AB6AXuBVJoyV9XYGFBJQrze5TWuaY67MGywEyVvvn9MbJPkQKLX-A2bWzHFkV79ucGu8oN0Xo-IrKs1TEptlbkI7vQKha01mxZcEvEH-0rZIbMKl9l9sJPvr-3h1xfPXKyiIfmXMOsgx2sI7sxP3pgIEOftKSum9LoEJToJkABDEGdY1WH5PEX0rVeQV_uy2S50jnkpVswUPbnQNxE00tn6MWgYJs3ipkO4iL0Hkl1iCRXCkDDa5XTQ3zrNY', 1),
('a0000000-0000-0000-0000-000000000005', 'https://lh3.googleusercontent.com/aida-public/AB6AXuB9pIST0S7eT99GK4W7pwJ6rj3D6gz0w4PmMXuecqBLeFY6uo7OGx7UbVKX8iRi_kY-Iw1go_9tPsns5Xwg_lLEkpMKrXFANgAuNx62cCy4okztbFY0Fke4nfXFHysp7_taXqLzXoNkky7GoxUEzAwRRACBc-U3v22HfOZG4jdDfmSxhMe0YvV5N0hnlvJersHfO558Hl0GohfZDkPD9leN3YdrKlXTt5nsSRkr-viRth_VPapZTSco', 1)
ON CONFLICT DO NOTHING;
