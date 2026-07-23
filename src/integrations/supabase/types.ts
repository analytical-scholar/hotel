export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type UserRole = "Guest" | "Receptionist" | "Super Admin";

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: "14.5";
  };
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          full_name: string | null;
          email: string | null;
          phone_number: string | null;
          role: UserRole;
          avatar_url: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          full_name?: string | null;
          email?: string | null;
          phone_number?: string | null;
          role?: UserRole;
          avatar_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          full_name?: string | null;
          email?: string | null;
          phone_number?: string | null;
          role?: UserRole;
          avatar_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "profiles_id_fkey";
            columns: ["id"];
            isOneToOne: true;
            referencedRelation: "users";
            referencedSchema: "auth";
          },
        ];
      };
      rooms: {
        Row: {
          id: string;
          room_number: string;
          room_name: string;
          room_type: string;
          description: string | null;
          price_per_night: number;
          capacity: number;
          size: string | null;
          bed_type: string | null;
          bathrooms: number;
          status: "Available" | "Occupied" | "Maintenance";
          featured: boolean;
          amenities: string[];
          slug: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          room_number: string;
          room_name: string;
          room_type: string;
          description?: string | null;
          price_per_night: number;
          capacity?: number;
          size?: string | null;
          bed_type?: string | null;
          bathrooms?: number;
          status?: "Available" | "Occupied" | "Maintenance";
          featured?: boolean;
          amenities?: string[];
          slug?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          room_number?: string;
          room_name?: string;
          room_type?: string;
          description?: string | null;
          price_per_night?: number;
          capacity?: number;
          size?: string | null;
          bed_type?: string | null;
          bathrooms?: number;
          status?: "Available" | "Occupied" | "Maintenance";
          featured?: boolean;
          amenities?: string[];
          slug?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      room_images: {
        Row: {
          id: string;
          room_id: string;
          image_url: string;
          display_order: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          room_id: string;
          image_url: string;
          display_order?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          room_id?: string;
          image_url?: string;
          display_order?: number;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "room_images_room_id_fkey";
            columns: ["room_id"];
            isOneToOne: false;
            referencedRelation: "rooms";
            referencedSchema: "public";
          },
        ];
      };
      bookings: {
        Row: {
          id: string;
          booking_reference: string;
          guest_id: string;
          room_id: string;
          check_in_date: string;
          check_out_date: string;
          number_of_guests: number;
          total_nights: number;
          room_price: number;
          total_amount: number;
          booking_status: "Pending Payment" | "Confirmed" | "Cancelled" | "Completed";
          special_requests: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          booking_reference: string;
          guest_id: string;
          room_id: string;
          check_in_date: string;
          check_out_date: string;
          number_of_guests?: number;
          total_nights?: number;
          room_price: number;
          total_amount: number;
          booking_status?: "Pending Payment" | "Confirmed" | "Cancelled" | "Completed";
          special_requests?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          booking_reference?: string;
          guest_id?: string;
          room_id?: string;
          check_in_date?: string;
          check_out_date?: string;
          number_of_guests?: number;
          total_nights?: number;
          room_price?: number;
          total_amount?: number;
          booking_status?: "Pending Payment" | "Confirmed" | "Cancelled" | "Completed";
          special_requests?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "bookings_guest_id_fkey";
            columns: ["guest_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedSchema: "public";
          },
          {
            foreignKeyName: "bookings_room_id_fkey";
            columns: ["room_id"];
            isOneToOne: false;
            referencedRelation: "rooms";
            referencedSchema: "public";
          },
        ];
      };
      payments: {
        Row: {
          id: string;
          booking_id: string;
          guest_id: string;
          payment_reference: string;
          transaction_reference: string | null;
          payment_method: "Paystack" | "Bank Transfer";
          amount: number;
          currency: string;
          payment_status: "Pending" | "Successful" | "Failed" | "Cancelled";
          proof_url: string | null;
          notes: string | null;
          verified_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          booking_id: string;
          guest_id: string;
          payment_reference: string;
          transaction_reference?: string | null;
          payment_method: "Paystack" | "Bank Transfer";
          amount: number;
          currency?: string;
          payment_status?: "Pending" | "Successful" | "Failed" | "Cancelled";
          proof_url?: string | null;
          notes?: string | null;
          verified_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          booking_id?: string;
          guest_id?: string;
          payment_reference?: string;
          transaction_reference?: string | null;
          payment_method?: "Paystack" | "Bank Transfer";
          amount?: number;
          currency?: string;
          payment_status?: "Pending" | "Successful" | "Failed" | "Cancelled";
          proof_url?: string | null;
          notes?: string | null;
          verified_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "payments_booking_id_fkey";
            columns: ["booking_id"];
            isOneToOne: false;
            referencedRelation: "bookings";
            referencedSchema: "public";
          },
          {
            foreignKeyName: "payments_guest_id_fkey";
            columns: ["guest_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedSchema: "public";
          },
        ];
      };
      reviews: {
        Row: {
          id: string;
          guest_id: string;
          booking_id: string;
          room_name: string;
          rating: number;
          title: string;
          comment: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          guest_id: string;
          booking_id: string;
          room_name: string;
          rating: number;
          title: string;
          comment: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          guest_id?: string;
          booking_id?: string;
          room_name?: string;
          rating?: number;
          title?: string;
          comment?: string;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      app_role: UserRole;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Profile = Database["public"]["Tables"]["profiles"]["Row"];
export type DbRoom = Database["public"]["Tables"]["rooms"]["Row"];
export type DbRoomImage = Database["public"]["Tables"]["room_images"]["Row"];
export type DbBooking = Database["public"]["Tables"]["bookings"]["Row"];
export type BookingStatus = "Pending Payment" | "Confirmed" | "Cancelled" | "Completed";
export type DbPayment = Database["public"]["Tables"]["payments"]["Row"];
export type PaymentStatus = "Pending" | "Successful" | "Failed" | "Cancelled";

export type RoomWithImages = DbRoom & {
  room_images?: DbRoomImage[];
};

export type BookingWithDetails = DbBooking & {
  room?: RoomWithImages | null;
  guest?: Profile | null;
};

export type PaymentWithDetails = DbPayment & {
  booking?: BookingWithDetails | null;
  guest?: Profile | null;
};
