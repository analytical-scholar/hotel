# Skyline Suites — Luxury Hotel Booking & Management System

An ultra-luxurious, enterprise-grade hotel reservation and property management platform crafted with React, Vite, TypeScript, Tailwind CSS, TanStack Router, Recharts, and Supabase.

---

## 🏛️ Executive System Overview

**Skyline Suites** provides a seamless, end-to-end luxury hospitality experience for guests, front-desk reception staff, and executive hotel administration:

1. **Guest Portal**: Interactive room browsing with filters, instant online reservation engine, Paystack inline checkout & manual bank transfer uploads, real-time notification hub, verified reviews system, and self-service booking management.
2. **Receptionist Portal**: Front-desk operations control center, manual payment verification workflow with proof image inspection, real-time check-in/check-out management, guest stay records, and live room occupancy status.
3. **Super Admin Intelligence Hub**: Full hotel suite inventory management (pricing, capacity, media, amenities, availability), staff user management & role assignment, security audit trail monitoring, hotel policy & bank configuration, and executive reports & analytics with CSV/PDF export and scheduled automated reporting.

---

## 🛠️ Technology Stack & Architecture

- **Frontend**: React 18, Vite, TypeScript, TanStack Router, Framer Motion
- **Styling**: Tailwind CSS, Lucide React Icons, Radix UI Primitives, shadcn/ui
- **Data Visualization**: Recharts (Revenue, Occupancy, Bookings, Payment Methods, Guest Ratings)
- **Backend & Persistence**: Supabase (PostgreSQL, Row Level Security, Realtime, Storage)
- **Authentication**: Supabase Auth (Email/Password, Session Persistence, Role Attacher)
- **Payment Processing**: Paystack Inline SDK & Verified Direct Bank Transfer with Receipt Verification
- **Reporting Engine**: CSV Export, HTML2Canvas / jsPDF PDF generation, Automated Scheduled Email Reports

---

## 🔑 User Roles & Access Control (RBAC)

| Role | Access Level & Permissions | Default Redirect |
| :--- | :--- | :--- |
| **Guest** | Search rooms, create reservations, make payments, submit reviews, view receipts & notifications, update personal profile. | `/guest/dashboard` |
| **Receptionist** | Front-desk management, check-in/out guests, verify bank payment receipts, view guest reservations & room inventory status. | `/reception/dashboard` |
| **Super Admin** | Full platform control, manage room inventory, assign staff roles, view security audit logs, edit hotel/bank settings, access executive analytics & scheduled reports. | `/admin/dashboard` |

---

## 🗄️ Supabase Database Schema

### `rooms`
- `id` (uuid, primary key)
- `room_number` (text, unique)
- `room_name` (text)
- `slug` (text, unique)
- `room_type` (text: 'Standard Room', 'Deluxe Room', 'Executive Suite', 'Presidential Suite', 'Family Suite')
- `description` (text)
- `price_per_night` (numeric)
- `capacity` (integer)
- `size_sqft` (integer)
- `bed_type` (text)
- `view_type` (text)
- `status` (text: 'Available', 'Occupied', 'Maintenance')
- `featured` (boolean)
- `amenities` (text[])

### `room_images`
- `id` (uuid, primary key)
- `room_id` (uuid, foreign key -> rooms.id)
- `image_url` (text)
- `is_primary` (boolean)
- `display_order` (integer)

### `bookings`
- `id` (uuid, primary key)
- `booking_reference` (text, unique)
- `guest_id` (uuid, foreign key -> profiles.id)
- `room_id` (uuid, foreign key -> rooms.id)
- `check_in_date` (date)
- `check_out_date` (date)
- `num_guests` (integer)
- `total_nights` (integer)
- `total_price` (numeric)
- `booking_status` (text: 'Pending', 'Confirmed', 'Checked-In', 'Checked-Out', 'Cancelled')
- `payment_status` (text: 'Unpaid', 'Pending Verification', 'Paid', 'Refunded', 'Rejected')
- `special_requests` (text)

### `payments`
- `id` (uuid, primary key)
- `payment_reference` (text, unique)
- `booking_id` (uuid, foreign key -> bookings.id)
- `guest_id` (uuid, foreign key -> profiles.id)
- `amount` (numeric)
- `payment_method` (text: 'Paystack', 'Bank Transfer', 'Cash')
- `payment_status` (text: 'Pending Verification', 'Verified', 'Rejected')
- `receipt_url` (text)
- `rejection_reason` (text)
- `verified_by` (uuid, foreign key -> profiles.id)
- `verified_at` (timestamp)

### `profiles`
- `id` (uuid, primary key)
- `email` (text)
- `full_name` (text)
- `phone` (text)
- `role` (text: 'Guest', 'Receptionist', 'Super Admin')
- `avatar_url` (text)

### `reviews`
- `id` (uuid, primary key)
- `guest_id` (uuid, foreign key -> profiles.id)
- `booking_id` (uuid, foreign key -> bookings.id)
- `room_name` (text)
- `rating` (integer, 1-5)
- `title` (text)
- `comment` (text)

---

## 🔒 Security & Row Level Security (RLS)

- **RLS Enabled**: All tables (`rooms`, `bookings`, `payments`, `profiles`, `reviews`) have active RLS policies.
- **Guest Protection**: Guests can only read and write their own bookings, payments, reviews, and profile data.
- **Staff Access**: Receptionists and Super Admins have read/write access to verify payments, update booking statuses, and manage rooms.
- **Strict Role Attacher**: Server-side and client-side middleware enforce protected routes based on authenticated session claims.

---

## ⚙️ Environment Variables

Copy `.env.example` to `.env` and fill in your Supabase and Paystack credentials:

```env
VITE_SUPABASE_URL=https://your-supabase-project.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=your-supabase-anon-key
VITE_PAYSTACK_PUBLIC_KEY=pk_test_xxxxxxxxxxxxxxxxxxxxxxxx
```

---

## 🚀 Local Development & Production Build

### 1. Install Dependencies
```bash
npm install
```

### 2. Start Development Server
```bash
npm run dev
```
The application will run at `http://localhost:3000`.

### 3. Verify Code Quality & Format
```bash
npm run lint
npm run format
```

### 4. Build for Production
```bash
npm run build
```

---

## 🌐 Production Deployment (Vercel & Supabase)

1. **Supabase Setup**:
   - Create a project on Supabase.
   - Run the SQL migration scripts located in `/supabase/migrations/` to generate all tables, foreign keys, and RLS policies.
   - Create public storage buckets: `room-images` and `avatars`.

2. **Vercel Deployment**:
   - Connect your GitHub repository to Vercel.
   - Set Build Command: `npm run build`
   - Set Output Directory: `dist`
   - Add Environment Variables: `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, and `VITE_PAYSTACK_PUBLIC_KEY`.
   - Deploy!

---

## 📄 License & Ownership

Copyright © 2026 Skyline Suites Hotel & Resorts. All rights reserved.
