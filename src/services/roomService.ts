import { supabase } from "@/integrations/supabase/client";
import { DbRoom, RoomWithImages } from "@/integrations/supabase/types";
import { ROOMS as FALLBACK_ROOMS } from "@/data/rooms";
import { z } from "zod";

export const ROOM_TYPES = [
  "Standard Room",
  "Deluxe Room",
  "Executive Room",
  "Family Suite",
  "Presidential Suite",
] as const;

export const ROOM_STATUSES = ["Available", "Occupied", "Maintenance"] as const;

export const roomFormSchema = z.object({
  room_number: z.string().min(1, "Room number is required"),
  room_name: z.string().min(2, "Room name must be at least 2 characters"),
  room_type: z.enum(ROOM_TYPES, {
    errorMap: () => ({ message: "Please select a valid room type" }),
  }),
  description: z.string().min(10, "Description should be at least 10 characters"),
  price_per_night: z.coerce.number().min(1000, "Price per night must be at least ₦1,000"),
  capacity: z.coerce.number().min(1, "Capacity must be at least 1 guest").max(15, "Max 15 guests"),
  size: z.string().min(1, "Room size is required (e.g. 45 m²)"),
  bed_type: z.string().min(1, "Bed type is required (e.g. 1 King Bed)"),
  bathrooms: z.coerce.number().min(1, "Bathrooms count required").max(10),
  status: z.enum(ROOM_STATUSES),
  featured: z.boolean().default(false),
  amenities: z.array(z.string()).default([]),
});

export type RoomFormData = z.infer<typeof roomFormSchema>;

export function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Convert static FALLBACK_ROOMS to RoomWithImages shape if database is empty/unreachable
 */
function getFallbackRooms(): RoomWithImages[] {
  return FALLBACK_ROOMS.map((r, index) => ({
    id: `fallback-${r.slug}`,
    room_number: `${(index + 1) * 101}`,
    room_name: r.name,
    room_type: r.slug.includes("presidential")
      ? "Presidential Suite"
      : r.slug.includes("executive")
        ? "Executive Room"
        : r.slug.includes("family")
          ? "Family Suite"
          : r.slug.includes("deluxe")
            ? "Deluxe Room"
            : "Standard Room",
    description: r.long || r.short,
    price_per_night: r.price,
    capacity: parseInt(r.guests) || 2,
    size: r.size,
    bed_type: r.bed,
    bathrooms: r.slug.includes("presidential") || r.slug.includes("family") ? 2 : 1,
    status: "Available",
    featured: index < 3,
    amenities: r.amenities.map((a) => a.label),
    slug: r.slug,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    room_images: [r.hero, ...(r.images || [])].map((url, i) => ({
      id: `img-${r.slug}-${i}`,
      room_id: `fallback-${r.slug}`,
      image_url: url,
      display_order: i,
      created_at: new Date().toISOString(),
    })),
  }));
}

/**
 * Fetch all rooms with their images from Supabase
 */
export async function getRoomsFromSupabase(): Promise<RoomWithImages[]> {
  try {
    const { data, error } = await supabase
      .from("rooms")
      .select("*, room_images(*)")
      .order("created_at", { ascending: false });

    if (error) {
      console.warn("Supabase rooms query warning:", error.message);
      return getFallbackRooms();
    }

    if (!data || data.length === 0) {
      return getFallbackRooms();
    }

    return data.map((room) => ({
      ...room,
      room_images: (room.room_images || []).sort(
        (a: { display_order: number }, b: { display_order: number }) =>
          a.display_order - b.display_order,
      ),
    })) as RoomWithImages[];
  } catch (err) {
    console.warn("Failed to fetch rooms from Supabase, using fallback:", err);
    return getFallbackRooms();
  }
}

/**
 * Get room by slug or ID
 */
export async function getRoomBySlugOrId(identifier: string): Promise<RoomWithImages | null> {
  try {
    const { data, error } = await supabase
      .from("rooms")
      .select("*, room_images(*)")
      .or(`slug.eq.${identifier},id.eq.${identifier}`)
      .maybeSingle();

    if (error || !data) {
      const fallback = getFallbackRooms().find((r) => r.slug === identifier || r.id === identifier);
      return fallback || null;
    }

    return {
      ...data,
      room_images: (data.room_images || []).sort(
        (a: { display_order: number }, b: { display_order: number }) =>
          a.display_order - b.display_order,
      ),
    } as RoomWithImages;
  } catch (err) {
    const fallback = getFallbackRooms().find((r) => r.slug === identifier || r.id === identifier);
    return fallback || null;
  }
}

/**
 * Upload single image file to Supabase Storage 'room-images' bucket
 */
export async function uploadRoomImage(file: File): Promise<string> {
  const fileExt = file.name.split(".").pop();
  const fileName = `${Date.now()}-${Math.random().toString(36).substring(2, 9)}.${fileExt}`;
  const filePath = `rooms/${fileName}`;

  const { error: uploadError } = await supabase.storage.from("room-images").upload(filePath, file, {
    cacheControl: "3600",
    upsert: false,
  });

  if (uploadError) {
    throw new Error(`Failed to upload image: ${uploadError.message}`);
  }

  const { data } = supabase.storage.from("room-images").getPublicUrl(filePath);
  return data.publicUrl;
}

/**
 * Create a new room with image URLs or file uploads
 */
export async function createRoom(
  data: RoomFormData,
  imageFilesOrUrls: (File | string)[] = [],
): Promise<DbRoom> {
  const slug = generateSlug(data.room_name);

  // Check duplicate room_number first
  const { data: existing } = await supabase
    .from("rooms")
    .select("id")
    .eq("room_number", data.room_number)
    .maybeSingle();

  if (existing) {
    throw new Error(`Room number "${data.room_number}" already exists. Please choose another.`);
  }

  // Insert room record
  const { data: insertedRoom, error: roomError } = await supabase
    .from("rooms")
    .insert({
      room_number: data.room_number,
      room_name: data.room_name,
      room_type: data.room_type,
      description: data.description,
      price_per_night: data.price_per_night,
      capacity: data.capacity,
      size: data.size,
      bed_type: data.bed_type,
      bathrooms: data.bathrooms,
      status: data.status,
      featured: data.featured,
      amenities: data.amenities,
      slug: slug,
    })
    .select()
    .single();

  if (roomError) {
    if (roomError.code === "23505") {
      throw new Error(`Room number "${data.room_number}" is already registered.`);
    }
    throw new Error(`Failed to create room: ${roomError.message}`);
  }

  // Handle images upload/insert
  if (imageFilesOrUrls.length > 0 && insertedRoom) {
    const uploadedUrls: string[] = [];
    for (const item of imageFilesOrUrls) {
      if (typeof item === "string") {
        uploadedUrls.push(item);
      } else {
        const url = await uploadRoomImage(item);
        uploadedUrls.push(url);
      }
    }

    const imageRecords = uploadedUrls.map((url, index) => ({
      room_id: insertedRoom.id,
      image_url: url,
      display_order: index,
    }));

    const { error: imgError } = await supabase.from("room_images").insert(imageRecords);
    if (imgError) {
      console.warn("Room created, but failed to link images:", imgError.message);
    }
  }

  return insertedRoom;
}

/**
 * Update an existing room
 */
export async function updateRoom(
  roomId: string,
  data: Partial<RoomFormData>,
  newImages: (File | string)[] = [],
): Promise<DbRoom> {
  const updates: Record<string, unknown> = {
    ...data,
    updated_at: new Date().toISOString(),
  };

  if (data.room_name) {
    updates.slug = generateSlug(data.room_name);
  }

  const { data: updatedRoom, error } = await supabase
    .from("rooms")
    .update(updates)
    .eq("id", roomId)
    .select()
    .single();

  if (error) {
    if (error.code === "23505") {
      throw new Error(`Room number "${data.room_number}" is already registered to another suite.`);
    }
    throw new Error(`Failed to update room: ${error.message}`);
  }

  if (newImages.length > 0) {
    const uploadedUrls: string[] = [];
    for (const item of newImages) {
      if (typeof item === "string") {
        uploadedUrls.push(item);
      } else {
        const url = await uploadRoomImage(item);
        uploadedUrls.push(url);
      }
    }

    const imageRecords = uploadedUrls.map((url, index) => ({
      room_id: roomId,
      image_url: url,
      display_order: index,
    }));

    await supabase.from("room_images").insert(imageRecords);
  }

  return updatedRoom;
}

/**
 * Update room status quickly (Available, Occupied, Maintenance)
 */
export async function updateRoomStatus(
  roomId: string,
  status: "Available" | "Occupied" | "Maintenance",
): Promise<void> {
  const { error } = await supabase
    .from("rooms")
    .update({ status, updated_at: new Date().toISOString() })
    .eq("id", roomId);

  if (error) {
    throw new Error(`Failed to update room status: ${error.message}`);
  }
}

/**
 * Toggle room featured status
 */
export async function toggleRoomFeatured(roomId: string, featured: boolean): Promise<void> {
  const { error } = await supabase
    .from("rooms")
    .update({ featured, updated_at: new Date().toISOString() })
    .eq("id", roomId);

  if (error) {
    throw new Error(`Failed to update featured status: ${error.message}`);
  }
}

/**
 * Delete a room (Super Admin restricted via RLS)
 */
export async function deleteRoom(roomId: string): Promise<void> {
  const { error } = await supabase.from("rooms").delete().eq("id", roomId);

  if (error) {
    throw new Error(`Failed to delete room: ${error.message}`);
  }
}

/**
 * Delete a room image by ID
 */
export async function deleteRoomImage(imageId: string): Promise<void> {
  const { error } = await supabase.from("room_images").delete().eq("id", imageId);

  if (error) {
    throw new Error(`Failed to remove image: ${error.message}`);
  }
}
