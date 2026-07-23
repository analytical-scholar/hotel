import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import {
  getRoomsFromSupabase,
  createRoom,
  updateRoom,
  deleteRoom,
  updateRoomStatus,
  toggleRoomFeatured,
  deleteRoomImage,
  roomFormSchema,
  RoomFormData,
  ROOM_TYPES,
  ROOM_STATUSES,
} from "@/services/roomService";
import { RoomWithImages } from "@/integrations/supabase/types";
import { formatNaira } from "@/data/rooms";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

const COMMON_AMENITIES = [
  "High-speed WiFi",
  "Climate Control",
  "Premium Minibar",
  "Smart Entertainment",
  "Executive Desk",
  "Nespresso Bar",
  "24/7 Butler",
  "Valet Parking",
  "Private Balcony",
  "Marble Bath",
  "Living Room",
  "Ocean View",
];

export function RoomManagement() {
  const { role } = useAuth();
  const isSuperAdmin = role === "Super Admin";
  const isStaff = role === "Receptionist" || role === "Super Admin";

  const [rooms, setRooms] = useState<RoomWithImages[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedType, setSelectedType] = useState<string>("All");
  const [selectedStatus, setSelectedStatus] = useState<string>("All");

  // Modal states
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingRoom, setEditingRoom] = useState<RoomWithImages | null>(null);
  const [deletingRoomId, setDeletingRoomId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Images state for modal
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [imageUrlInputs, setImageUrlInputs] = useState<string[]>([]);
  const [newUrlInput, setNewUrlInput] = useState("");

  // Selected amenities state for modal form
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([]);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<RoomFormData>({
    resolver: zodResolver(roomFormSchema),
    defaultValues: {
      room_number: "",
      room_name: "",
      room_type: "Standard Room",
      description: "",
      price_per_night: 100000,
      capacity: 2,
      size: "40 m²",
      bed_type: "1 King Bed",
      bathrooms: 1,
      status: "Available",
      featured: false,
      amenities: [],
    },
  });

  // Load rooms
  const loadRooms = async () => {
    setLoading(true);
    try {
      const data = await getRoomsFromSupabase();
      setRooms(data);
    } catch (error) {
      toast.error("Failed to load rooms: " + ((error as Error).message || "Unknown error"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRooms();
  }, []);

  // Open modal for new room
  const handleOpenNew = () => {
    setEditingRoom(null);
    setImageFiles([]);
    setImageUrlInputs([]);
    setNewUrlInput("");
    setSelectedAmenities(["High-speed WiFi", "Climate Control", "Smart Entertainment"]);
    reset({
      room_number: "",
      room_name: "",
      room_type: "Standard Room",
      description: "",
      price_per_night: 120000,
      capacity: 2,
      size: "45 m²",
      bed_type: "1 King Bed",
      bathrooms: 1,
      status: "Available",
      featured: false,
      amenities: ["High-speed WiFi", "Climate Control", "Smart Entertainment"],
    });
    setIsFormOpen(true);
  };

  // Open modal for editing existing room
  const handleOpenEdit = (room: RoomWithImages) => {
    setEditingRoom(room);
    setImageFiles([]);
    setImageUrlInputs(room.room_images?.map((img) => img.image_url) || []);
    setNewUrlInput("");
    const ams = room.amenities || [];
    setSelectedAmenities(ams);

    reset({
      room_number: room.room_number,
      room_name: room.room_name,
      room_type: room.room_type as RoomFormData["room_type"],
      description: room.description || "",
      price_per_night: Number(room.price_per_night),
      capacity: room.capacity,
      size: room.size || "45 m²",
      bed_type: room.bed_type || "1 King Bed",
      bathrooms: room.bathrooms || 1,
      status: room.status,
      featured: room.featured,
      amenities: ams,
    });
    setIsFormOpen(true);
  };

  // Toggle amenity selection
  const handleToggleAmenity = (amenity: string) => {
    const updated = selectedAmenities.includes(amenity)
      ? selectedAmenities.filter((a) => a !== amenity)
      : [...selectedAmenities, amenity];

    setSelectedAmenities(updated);
    setValue("amenities", updated);
  };

  // Handle image file selection
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const filesArray = Array.from(e.target.files);

      // Validate file type and size
      const validFiles: File[] = [];
      for (const file of filesArray) {
        if (!file.type.startsWith("image/")) {
          toast.error(`"${file.name}" is not a valid image file.`);
          continue;
        }
        if (file.size > 10 * 1024 * 1024) {
          toast.error(`"${file.name}" exceeds maximum allowed size of 10MB.`);
          continue;
        }
        validFiles.push(file);
      }

      setImageFiles((prev) => [...prev, ...validFiles]);
    }
  };

  // Add custom image URL
  const handleAddUrl = () => {
    if (!newUrlInput.trim()) return;
    if (!newUrlInput.startsWith("http://") && !newUrlInput.startsWith("https://")) {
      toast.error("Image URL must begin with http:// or https://");
      return;
    }
    setImageUrlInputs((prev) => [...prev, newUrlInput.trim()]);
    setNewUrlInput("");
  };

  // Remove existing or pending image URL
  const handleRemoveUrl = async (url: string, index: number) => {
    setImageUrlInputs((prev) => prev.filter((_, i) => i !== index));

    // If editing existing room, delete from database
    if (editingRoom && editingRoom.room_images) {
      const matchingImg = editingRoom.room_images.find((img) => img.image_url === url);
      if (matchingImg) {
        try {
          await deleteRoomImage(matchingImg.id);
          toast.success("Image removed");
        } catch (err) {
          toast.error((err as Error).message || "Failed to remove image");
        }
      }
    }
  };

  // Form Submit
  const onSubmit = async (data: RoomFormData) => {
    setIsSubmitting(true);
    try {
      const allNewImages = [...imageUrlInputs, ...imageFiles];

      if (editingRoom) {
        await updateRoom(
          editingRoom.id,
          { ...data, amenities: selectedAmenities },
          imageFiles, // upload newly added files
        );
        toast.success(`Suite "${data.room_name}" updated successfully!`);
      } else {
        if (allNewImages.length === 0) {
          toast.error("Please upload or provide at least 1 room image.");
          setIsSubmitting(false);
          return;
        }

        await createRoom({ ...data, amenities: selectedAmenities }, allNewImages);
        toast.success(`Suite "${data.room_name}" created successfully!`);
      }

      setIsFormOpen(false);
      await loadRooms();
    } catch (err) {
      toast.error((err as Error).message || "Operation failed. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Quick status change
  const handleStatusChange = async (
    roomId: string,
    newStatus: "Available" | "Occupied" | "Maintenance",
  ) => {
    try {
      await updateRoomStatus(roomId, newStatus);
      setRooms((prev) => prev.map((r) => (r.id === roomId ? { ...r, status: newStatus } : r)));
      toast.success(`Room status updated to ${newStatus}`);
    } catch (err) {
      toast.error((err as Error).message || "Failed to update status");
    }
  };

  // Toggle Featured
  const handleToggleFeatured = async (roomId: string, current: boolean) => {
    try {
      await toggleRoomFeatured(roomId, !current);
      setRooms((prev) => prev.map((r) => (r.id === roomId ? { ...r, featured: !current } : r)));
      toast.success(!current ? "Room marked as Featured" : "Removed from Featured");
    } catch (err) {
      toast.error((err as Error).message || "Failed to update featured flag");
    }
  };

  // Delete Room
  const handleDelete = async () => {
    if (!deletingRoomId) return;
    try {
      await deleteRoom(deletingRoomId);
      setRooms((prev) => prev.filter((r) => r.id !== deletingRoomId));
      toast.success("Room deleted successfully");
    } catch (err) {
      toast.error((err as Error).message || "Failed to delete room");
    } finally {
      setDeletingRoomId(null);
    }
  };

  // Filter logic
  const filteredRooms = rooms.filter((room) => {
    const matchesSearch =
      room.room_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      room.room_number.toLowerCase().includes(searchQuery.toLowerCase()) ||
      room.room_type.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesType = selectedType === "All" || room.room_type === selectedType;

    const matchesStatus = selectedStatus === "All" || room.status === selectedStatus;

    return matchesSearch && matchesType && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* Top Header & Action */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-xl border border-outline-variant/60 shadow-sm">
        <div>
          <h2 className="font-display text-2xl font-semibold text-primary">
            Room & Suite Management
          </h2>
          <p className="text-xs text-on-surface-variant mt-0.5">
            Manage inventory, check room statuses, update nightly pricing, and upload high-res suite
            media.
          </p>
        </div>

        {isStaff && (
          <button
            onClick={handleOpenNew}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-primary text-white rounded-lg font-semibold text-xs uppercase tracking-wider hover:bg-primary-container transition-colors shadow-md"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 4v16m8-8H4"
              />
            </svg>
            Add New Suite
          </button>
        )}
      </div>

      {/* Filters & Search Bar */}
      <div className="bg-surface-container-low p-4 rounded-xl border border-outline-variant/60 grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Search Input */}
        <div className="md:col-span-2 relative">
          <input
            type="text"
            placeholder="Search suite name, room number, or category..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-white border border-outline-variant/60 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-secondary focus:border-transparent"
          />
          <svg
            className="w-4 h-4 text-on-surface-variant absolute left-3.5 top-3"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
        </div>

        {/* Room Type Select */}
        <div>
          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="w-full px-3 py-2 bg-white border border-outline-variant/60 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-secondary"
          >
            <option value="All">All Room Types</option>
            {ROOM_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>

        {/* Status Select */}
        <div>
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="w-full px-3 py-2 bg-white border border-outline-variant/60 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-secondary"
          >
            <option value="All">All Statuses</option>
            {ROOM_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Rooms Table / Grid */}
      {loading ? (
        <div className="bg-white rounded-xl border border-outline-variant/60 p-12 text-center space-y-3">
          <div className="w-8 h-8 border-3 border-secondary border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm text-on-surface-variant font-medium">Loading hotel inventory...</p>
        </div>
      ) : filteredRooms.length === 0 ? (
        <div className="bg-white rounded-xl border border-outline-variant/60 p-12 text-center space-y-3">
          <svg
            className="w-12 h-12 text-outline-variant mx-auto"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
            />
          </svg>
          <h3 className="font-display text-lg font-semibold text-primary">No Suites Found</h3>
          <p className="text-xs text-on-surface-variant max-w-sm mx-auto">
            No rooms match your filter criteria. Try adjusting your search query or filters above.
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-outline-variant/60 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-on-surface">
              <thead className="bg-surface-container-low border-b border-outline-variant/60 font-semibold text-[11px] uppercase tracking-wider text-secondary">
                <tr>
                  <th className="p-4">Room #</th>
                  <th className="p-4">Suite Info</th>
                  <th className="p-4">Type</th>
                  <th className="p-4">Rate / Night</th>
                  <th className="p-4">Specs</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-center">Featured</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/30">
                {filteredRooms.map((room) => {
                  const heroImage =
                    room.room_images && room.room_images.length > 0
                      ? room.room_images[0].image_url
                      : "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=600&q=80";

                  return (
                    <tr
                      key={room.id}
                      className="hover:bg-surface-container-lowest/60 transition-colors"
                    >
                      {/* Room Number */}
                      <td className="p-4 font-mono font-bold text-primary text-sm">
                        #{room.room_number}
                      </td>

                      {/* Suite Info */}
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={heroImage}
                            alt={room.room_name}
                            className="w-12 h-12 rounded-lg object-cover border border-outline-variant/60 shrink-0"
                          />
                          <div>
                            <div className="font-semibold text-primary text-sm">
                              {room.room_name}
                            </div>
                            <div className="text-[11px] text-on-surface-variant line-clamp-1">
                              {room.description}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Type */}
                      <td className="p-4">
                        <span className="px-2.5 py-1 rounded-full bg-secondary/10 text-secondary font-medium text-[11px]">
                          {room.room_type}
                        </span>
                      </td>

                      {/* Rate */}
                      <td className="p-4 font-semibold text-primary">
                        {formatNaira(Number(room.price_per_night))}
                      </td>

                      {/* Specs */}
                      <td className="p-4 text-[11px] text-on-surface-variant space-y-0.5">
                        <div>
                          👥 {room.capacity} Guests • {room.size}
                        </div>
                        <div>
                          🛏️ {room.bed_type} ({room.bathrooms} Bath)
                        </div>
                      </td>

                      {/* Status Selector */}
                      <td className="p-4">
                        <select
                          value={room.status}
                          onChange={(e) =>
                            handleStatusChange(
                              room.id,
                              e.target.value as "Available" | "Occupied" | "Maintenance",
                            )
                          }
                          className={`text-xs font-semibold px-2.5 py-1 rounded-md border border-transparent focus:outline-none focus:ring-1 ${
                            room.status === "Available"
                              ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                              : room.status === "Occupied"
                                ? "bg-amber-50 text-amber-800 border-amber-200"
                                : "bg-rose-50 text-rose-800 border-rose-200"
                          }`}
                        >
                          <option value="Available">Available</option>
                          <option value="Occupied">Occupied</option>
                          <option value="Maintenance">Maintenance</option>
                        </select>
                      </td>

                      {/* Featured Toggle */}
                      <td className="p-4 text-center">
                        <button
                          onClick={() => handleToggleFeatured(room.id, room.featured)}
                          className={`p-1.5 rounded-lg transition-colors ${
                            room.featured
                              ? "text-amber-500 bg-amber-50 hover:bg-amber-100"
                              : "text-outline-variant hover:text-on-surface-variant"
                          }`}
                          title={room.featured ? "Featured Suite" : "Mark Featured"}
                        >
                          <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                          </svg>
                        </button>
                      </td>

                      {/* Actions */}
                      <td className="p-4 text-right space-x-2">
                        <button
                          onClick={() => handleOpenEdit(room)}
                          className="px-3 py-1.5 bg-surface-container border border-outline-variant/60 rounded text-primary hover:bg-primary hover:text-white transition-colors font-semibold"
                        >
                          Edit
                        </button>

                        {isSuperAdmin && (
                          <button
                            onClick={() => setDeletingRoomId(room.id)}
                            className="px-3 py-1.5 bg-rose-50 border border-rose-200 text-rose-700 rounded hover:bg-rose-600 hover:text-white transition-colors font-semibold"
                          >
                            Delete
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add/Edit Suite Modal Dialog */}
      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto p-6 bg-white rounded-2xl shadow-2xl">
          <DialogHeader>
            <DialogTitle className="font-display text-2xl font-semibold text-primary">
              {editingRoom ? "Edit Suite Details" : "Add New Suite"}
            </DialogTitle>
            <DialogDescription className="text-xs text-on-surface-variant">
              Complete the suite configuration form below. Fields marked with * are required.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 pt-4">
            {/* Grid 1: Basic Information */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Room Number */}
              <div>
                <label className="block text-xs font-semibold text-primary mb-1">
                  Room Number *
                </label>
                <input
                  type="text"
                  placeholder="e.g. 501"
                  {...register("room_number")}
                  className="w-full px-3 py-2 bg-surface-container-low border border-outline-variant/60 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-secondary"
                />
                {errors.room_number && (
                  <p className="text-[11px] text-rose-600 font-medium mt-1">
                    {errors.room_number.message}
                  </p>
                )}
              </div>

              {/* Room Name */}
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-primary mb-1">
                  Suite Title / Name *
                </label>
                <input
                  type="text"
                  placeholder="e.g. Atlantic Executive Penthouse"
                  {...register("room_name")}
                  className="w-full px-3 py-2 bg-surface-container-low border border-outline-variant/60 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-secondary"
                />
                {errors.room_name && (
                  <p className="text-[11px] text-rose-600 font-medium mt-1">
                    {errors.room_name.message}
                  </p>
                )}
              </div>
            </div>

            {/* Grid 2: Type, Price, Status */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Room Type */}
              <div>
                <label className="block text-xs font-semibold text-primary mb-1">
                  Room Category *
                </label>
                <select
                  {...register("room_type")}
                  className="w-full px-3 py-2 bg-surface-container-low border border-outline-variant/60 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-secondary"
                >
                  {ROOM_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
                {errors.room_type && (
                  <p className="text-[11px] text-rose-600 font-medium mt-1">
                    {errors.room_type.message}
                  </p>
                )}
              </div>

              {/* Price per night */}
              <div>
                <label className="block text-xs font-semibold text-primary mb-1">
                  Nightly Rate (NGN ₦) *
                </label>
                <input
                  type="number"
                  step="1000"
                  {...register("price_per_night")}
                  className="w-full px-3 py-2 bg-surface-container-low border border-outline-variant/60 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-secondary"
                />
                {errors.price_per_night && (
                  <p className="text-[11px] text-rose-600 font-medium mt-1">
                    {errors.price_per_night.message}
                  </p>
                )}
              </div>

              {/* Status */}
              <div>
                <label className="block text-xs font-semibold text-primary mb-1">
                  Initial Status *
                </label>
                <select
                  {...register("status")}
                  className="w-full px-3 py-2 bg-surface-container-low border border-outline-variant/60 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-secondary"
                >
                  {ROOM_STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Grid 3: Capacity, Specs */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-semibold text-primary mb-1">
                  Capacity (Guests) *
                </label>
                <input
                  type="number"
                  min="1"
                  max="15"
                  {...register("capacity")}
                  className="w-full px-3 py-2 bg-surface-container-low border border-outline-variant/60 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-secondary"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-primary mb-1">Room Size *</label>
                <input
                  type="text"
                  placeholder="e.g. 55 m²"
                  {...register("size")}
                  className="w-full px-3 py-2 bg-surface-container-low border border-outline-variant/60 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-secondary"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-primary mb-1">
                  Bed Configuration *
                </label>
                <input
                  type="text"
                  placeholder="e.g. 1 King Bed"
                  {...register("bed_type")}
                  className="w-full px-3 py-2 bg-surface-container-low border border-outline-variant/60 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-secondary"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-primary mb-1">Bathrooms *</label>
                <input
                  type="number"
                  min="1"
                  max="10"
                  {...register("bathrooms")}
                  className="w-full px-3 py-2 bg-surface-container-low border border-outline-variant/60 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-secondary"
                />
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="block text-xs font-semibold text-primary mb-1">
                Suite Description *
              </label>
              <textarea
                rows={3}
                placeholder="Describe the suite layout, views, and unique luxury finishes..."
                {...register("description")}
                className="w-full px-3 py-2 bg-surface-container-low border border-outline-variant/60 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-secondary"
              />
              {errors.description && (
                <p className="text-[11px] text-rose-600 font-medium mt-1">
                  {errors.description.message}
                </p>
              )}
            </div>

            {/* Featured Checkbox */}
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="featured-checkbox"
                {...register("featured")}
                className="w-4 h-4 rounded text-secondary focus:ring-secondary border-outline-variant"
              />
              <label
                htmlFor="featured-checkbox"
                className="text-xs font-semibold text-primary cursor-pointer select-none"
              >
                Promote as Featured Suite on Homepage & Collections
              </label>
            </div>

            {/* Amenities Selection */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-primary">Included Amenities</label>
              <div className="flex flex-wrap gap-2">
                {COMMON_AMENITIES.map((amenity) => {
                  const isChecked = selectedAmenities.includes(amenity);
                  return (
                    <button
                      type="button"
                      key={amenity}
                      onClick={() => handleToggleAmenity(amenity)}
                      className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
                        isChecked
                          ? "bg-secondary text-white border-secondary"
                          : "bg-surface-container border-outline-variant/60 text-on-surface-variant hover:border-secondary"
                      }`}
                    >
                      {isChecked ? "✓ " : "+ "}
                      {amenity}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Multiple Image Upload & URL Management */}
            <div className="space-y-3 pt-2 border-t border-outline-variant/40">
              <label className="block text-xs font-semibold text-primary">
                Suite Image Gallery (Upload to Supabase Storage or Add URLs)
              </label>

              {/* Upload Dropzone & File Input */}
              <div className="border-2 border-dashed border-outline-variant rounded-xl p-4 text-center bg-surface-container-lowest hover:border-secondary transition-colors">
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                  id="room-image-file-input"
                />
                <label htmlFor="room-image-file-input" className="cursor-pointer block space-y-1">
                  <svg
                    className="w-8 h-8 text-secondary mx-auto"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.5}
                      d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                    />
                  </svg>
                  <span className="text-xs font-semibold text-secondary">
                    Click to browse files or drop image files here
                  </span>
                  <span className="block text-[10px] text-on-surface-variant">
                    PNG, JPG, WEBP up to 10MB each. Images will upload securely to Supabase Storage
                    bucket 'room-images'.
                  </span>
                </label>
              </div>

              {/* Or URL Input */}
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Or paste external image URL (https://...)"
                  value={newUrlInput}
                  onChange={(e) => setNewUrlInput(e.target.value)}
                  className="flex-1 px-3 py-1.5 bg-surface-container-low border border-outline-variant/60 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-secondary"
                />
                <button
                  type="button"
                  onClick={handleAddUrl}
                  className="px-4 py-1.5 bg-surface-container border border-outline-variant/60 rounded-lg text-xs font-semibold text-primary hover:bg-primary hover:text-white transition-colors"
                >
                  Add URL
                </button>
              </div>

              {/* Image Previews */}
              {(imageUrlInputs.length > 0 || imageFiles.length > 0) && (
                <div className="grid grid-cols-3 md:grid-cols-5 gap-3 pt-2">
                  {/* Existing/URL Images */}
                  {imageUrlInputs.map((url, i) => (
                    <div
                      key={`url-${i}`}
                      className="relative group rounded-lg overflow-hidden border border-outline-variant h-20 bg-black/5"
                    >
                      <img src={url} alt={`Gallery ${i}`} className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => handleRemoveUrl(url, i)}
                        className="absolute top-1 right-1 bg-rose-600 text-white rounded-full p-1 opacity-90 group-hover:opacity-100 transition-opacity"
                        title="Remove image"
                      >
                        <svg
                          className="w-3 h-3"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M6 18L18 6M6 6l12 12"
                          />
                        </svg>
                      </button>
                      <span className="absolute bottom-1 left-1 bg-black/60 text-white text-[9px] px-1 rounded">
                        #{i + 1}
                      </span>
                    </div>
                  ))}

                  {/* Selected Local Files */}
                  {imageFiles.map((file, i) => (
                    <div
                      key={`file-${i}`}
                      className="relative group rounded-lg overflow-hidden border border-secondary h-20 bg-secondary/10 flex flex-col justify-between p-1.5"
                    >
                      <div className="text-[10px] font-semibold text-secondary truncate">
                        {file.name}
                      </div>
                      <span className="text-[9px] text-emerald-700 bg-emerald-50 px-1 rounded self-start">
                        New Upload
                      </span>
                      <button
                        type="button"
                        onClick={() => setImageFiles((prev) => prev.filter((_, idx) => idx !== i))}
                        className="absolute top-1 right-1 bg-rose-600 text-white rounded-full p-1 opacity-90 group-hover:opacity-100"
                      >
                        <svg
                          className="w-3 h-3"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M6 18L18 6M6 6l12 12"
                          />
                        </svg>
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Modal Actions */}
            <div className="flex justify-end gap-3 pt-4 border-t border-outline-variant/60">
              <button
                type="button"
                onClick={() => setIsFormOpen(false)}
                className="px-5 py-2.5 rounded-lg border border-outline-variant/60 text-xs font-semibold text-on-surface hover:bg-surface-container transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-6 py-2.5 rounded-lg bg-primary text-white text-xs font-semibold uppercase tracking-wider hover:bg-primary-container transition-colors disabled:opacity-50 flex items-center gap-2"
              >
                {isSubmitting && (
                  <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                )}
                {editingRoom ? "Save Changes" : "Create Suite"}
              </button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Alert Dialog */}
      <AlertDialog
        open={!!deletingRoomId}
        onOpenChange={(open) => !open && setDeletingRoomId(null)}
      >
        <AlertDialogContent className="bg-white rounded-2xl p-6 shadow-2xl max-w-md">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-display text-xl font-semibold text-rose-700">
              Confirm Suite Deletion
            </AlertDialogTitle>
            <AlertDialogDescription className="text-xs text-on-surface-variant">
              Are you sure you want to permanently delete this suite and its associated image
              records from Supabase? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="pt-4 flex justify-end gap-2">
            <AlertDialogCancel className="px-4 py-2 border border-outline-variant/60 rounded-lg text-xs font-semibold text-on-surface hover:bg-surface-container">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="px-5 py-2 bg-rose-600 text-white rounded-lg text-xs font-semibold hover:bg-rose-700"
            >
              Delete Permanently
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
