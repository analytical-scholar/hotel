import React, { createContext, useContext, useEffect, useState } from "react";
import type { User, Session } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import type { Profile, UserRole } from "@/integrations/supabase/types";

interface AuthContextType {
  user: User | null;
  session: Session | null;
  profile: Profile | null;
  role: UserRole;
  loading: boolean;
  login: (email: string, password: string) => Promise<{ error: Error | null }>;
  register: (data: {
    email: string;
    password: string;
    full_name: string;
    phone_number?: string;
    role?: UserRole;
  }) => Promise<{ error: Error | null }>;
  logout: () => Promise<void>;
  forgotPassword: (email: string) => Promise<{ error: Error | null }>;
  resetPassword: (newPassword: string) => Promise<{ error: Error | null }>;
  updateProfile: (data: {
    full_name?: string;
    phone_number?: string;
    avatar_url?: string;
  }) => Promise<{ error: Error | null }>;
  uploadAvatar: (file: File) => Promise<{ url: string | null; error: Error | null }>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchProfile = async (userId: string, userEmail?: string, metaRole?: string) => {
    try {
      const { data, error } = await supabase.from("profiles").select("*").eq("id", userId).single();

      if (error && error.code === "PGRST116") {
        // Profile doesn't exist yet, attempt to insert fallback profile
        const newRole = (metaRole as UserRole) || "Guest";
        const newProfile: Profile = {
          id: userId,
          email: userEmail || "",
          full_name: userEmail?.split("@")[0] || "Guest User",
          phone_number: "",
          role: newRole,
          avatar_url: null,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        };

        const { data: created, error: createError } = await supabase
          .from("profiles")
          .upsert(newProfile)
          .select()
          .single();

        if (!createError && created) {
          setProfile(created as Profile);
        } else {
          setProfile(newProfile);
        }
      } else if (data) {
        setProfile(data as Profile);
      }
    } catch (err) {
      console.error("Error fetching profile:", err);
    }
  };

  useEffect(() => {
    let mounted = true;

    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!mounted) return;
      setSession(session);
      setUser(session?.user ?? null);
      if (session?.user) {
        fetchProfile(session.user.id, session.user.email, session.user.user_metadata?.role).finally(
          () => {
            if (mounted) setLoading(false);
          },
        );
      } else {
        setLoading(false);
      }
    });

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, currentSession) => {
      if (!mounted) return;
      setSession(currentSession);
      setUser(currentSession?.user ?? null);

      if (currentSession?.user) {
        await fetchProfile(
          currentSession.user.id,
          currentSession.user.email,
          currentSession.user.user_metadata?.role,
        );
      } else {
        setProfile(null);
      }
      setLoading(false);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const login = async (email: string, password: string) => {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) return { error };

      if (data.user) {
        await fetchProfile(data.user.id, data.user.email, data.user.user_metadata?.role);
      }

      return { error: null };
    } catch (err) {
      return { error: err as Error };
    }
  };

  const register = async ({
    email,
    password,
    full_name,
    phone_number = "",
    role = "Guest",
  }: {
    email: string;
    password: string;
    full_name: string;
    phone_number?: string;
    role?: UserRole;
  }) => {
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name,
            phone_number,
            role,
          },
        },
      });

      if (error) return { error };

      if (data.user) {
        // Also ensure profile row is created
        const { error: profileError } = await supabase.from("profiles").upsert({
          id: data.user.id,
          email,
          full_name,
          phone_number,
          role,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        });

        if (profileError) {
          console.warn("Profile creation warning:", profileError);
        }

        await fetchProfile(data.user.id, email, role);
      }

      return { error: null };
    } catch (err) {
      return { error: err as Error };
    }
  };

  const logout = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setSession(null);
    setProfile(null);
  };

  const forgotPassword = async (email: string) => {
    try {
      const redirectUrl = `${window.location.origin}/reset-password`;
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: redirectUrl,
      });
      return { error };
    } catch (err) {
      return { error: err as Error };
    }
  };

  const resetPassword = async (newPassword: string) => {
    try {
      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      });
      return { error };
    } catch (err) {
      return { error: err as Error };
    }
  };

  const updateProfile = async (data: {
    full_name?: string;
    phone_number?: string;
    avatar_url?: string;
  }) => {
    if (!user) return { error: new Error("User not authenticated") };

    try {
      const updates = {
        id: user.id,
        ...data,
        updated_at: new Date().toISOString(),
      };

      const { error } = await supabase.from("profiles").upsert(updates);

      if (error) return { error };

      await fetchProfile(user.id, user.email, profile?.role);
      return { error: null };
    } catch (err) {
      return { error: err as Error };
    }
  };

  const uploadAvatar = async (file: File) => {
    if (!user) return { url: null, error: new Error("User not logged in") };

    try {
      const fileExt = file.name.split(".").pop();
      const fileName = `${user.id}-${Math.random().toString(36).substring(2)}.${fileExt}`;
      const filePath = `avatars/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from("profile-images")
        .upload(filePath, file, { upsert: true });

      if (uploadError) {
        return { url: null, error: uploadError };
      }

      const { data } = supabase.storage.from("profile-images").getPublicUrl(filePath);
      const publicUrl = data.publicUrl;

      // Update profile
      await updateProfile({ avatar_url: publicUrl });

      return { url: publicUrl, error: null };
    } catch (err) {
      return { url: null, error: err as Error };
    }
  };

  const refreshProfile = async () => {
    if (user) {
      await fetchProfile(user.id, user.email, profile?.role);
    }
  };

  const role: UserRole = profile?.role || (user?.user_metadata?.role as UserRole) || "Guest";

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        profile,
        role,
        loading,
        login,
        register,
        logout,
        forgotPassword,
        resetPassword,
        updateProfile,
        uploadAvatar,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
