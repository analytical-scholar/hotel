import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import { Profile, UserRole } from "@/integrations/supabase/types";
import { getAllProfiles, updateUserRole, updateProfileDetails } from "@/services/adminService";

export function UserManagementView() {
  const { role: currentUserRole } = useAuth();
  const isSuperAdmin = currentUserRole === "Super Admin";

  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("All");

  // Edit Modal State
  const [selectedProfile, setSelectedProfile] = useState<Profile | null>(null);
  const [editName, setEditName] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [editRole, setEditRole] = useState<UserRole>("Guest");
  const [isSaving, setIsSaving] = useState(false);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getAllProfiles(searchQuery, roleFilter);
      setProfiles(data);
    } catch (err) {
      console.error("Failed to fetch users:", err);
      toast.error("Failed to fetch user list");
    } finally {
      setLoading(false);
    }
  }, [searchQuery, roleFilter]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleOpenEdit = (user: Profile) => {
    setSelectedProfile(user);
    setEditName(user.full_name || "");
    setEditPhone(user.phone_number || "");
    setEditRole(user.role || "Guest");
  };

  const handleSaveUser = async () => {
    if (!selectedProfile) return;
    setIsSaving(true);
    try {
      await updateProfileDetails(selectedProfile.id, {
        full_name: editName,
        phone_number: editPhone,
        role: editRole,
      });

      toast.success(`User profile "${editName || selectedProfile.email}" updated successfully!`);
      setSelectedProfile(null);
      fetchUsers();
    } catch (err) {
      console.error("Failed to save user:", err);
      toast.error((err as Error).message || "Failed to update user profile");
    } finally {
      setIsSaving(false);
    }
  };

  // Metric counts
  const totalUsers = profiles.length;
  const guestCount = profiles.filter((p) => p.role === "Guest").length;
  const receptionistCount = profiles.filter((p) => p.role === "Receptionist").length;
  const adminCount = profiles.filter((p) => p.role === "Super Admin").length;

  return (
    <div className="space-y-8">
      {/* User Stats Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white border border-outline-variant/60 rounded-2xl p-5 shadow-2xs space-y-1">
          <span className="text-[11px] font-semibold text-on-surface-variant uppercase tracking-wider block">
            Total Accounts
          </span>
          <p className="font-display text-2xl font-bold text-primary">{totalUsers}</p>
        </div>

        <div className="bg-white border border-outline-variant/60 rounded-2xl p-5 shadow-2xs space-y-1">
          <span className="text-[11px] font-semibold text-amber-800 uppercase tracking-wider block">
            Valued Guests
          </span>
          <p className="font-display text-2xl font-bold text-amber-900">{guestCount}</p>
        </div>

        <div className="bg-white border border-outline-variant/60 rounded-2xl p-5 shadow-2xs space-y-1">
          <span className="text-[11px] font-semibold text-teal-800 uppercase tracking-wider block">
            Front Desk Staff
          </span>
          <p className="font-display text-2xl font-bold text-teal-900">{receptionistCount}</p>
        </div>

        <div className="bg-white border border-outline-variant/60 rounded-2xl p-5 shadow-2xs space-y-1">
          <span className="text-[11px] font-semibold text-purple-800 uppercase tracking-wider block">
            Super Admins
          </span>
          <p className="font-display text-2xl font-bold text-purple-900">{adminCount}</p>
        </div>
      </div>

      {/* Header & Controls */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 border-b border-outline-variant/40 pb-4">
        <div>
          <h2 className="font-display text-2xl font-semibold text-primary">
            User & Staff RBAC Management
          </h2>
          <p className="text-xs text-on-surface-variant mt-0.5">
            Manage system permissions, assign receptionist & administrator privileges, and update
            staff records.
          </p>
        </div>

        {/* Search */}
        <div className="relative min-w-[280px]">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search user name, email, phone..."
            className="w-full pl-9 pr-4 py-2 bg-white border border-outline-variant/60 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-secondary text-primary"
          />
          <span className="absolute left-3 top-2.5 text-on-surface-variant">🔍</span>
        </div>
      </div>

      {/* Role Filters */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        {["All", "Guest", "Receptionist", "Super Admin"].map((r) => (
          <button
            key={r}
            onClick={() => setRoleFilter(r)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
              roleFilter === r
                ? "bg-primary text-white shadow-sm"
                : "bg-white border border-outline-variant/60 text-on-surface-variant hover:bg-surface-container-low"
            }`}
          >
            {r}
          </button>
        ))}
      </div>

      {/* Profiles Table */}
      {loading ? (
        <div className="py-12 text-center text-xs text-on-surface-variant flex items-center justify-center gap-2 bg-white rounded-2xl border border-outline-variant/60">
          <span className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          <span>Loading profiles...</span>
        </div>
      ) : profiles.length === 0 ? (
        <div className="py-12 text-center space-y-2 bg-white rounded-2xl border border-dashed border-outline-variant/60">
          <span className="text-3xl block">👤</span>
          <p className="text-sm font-semibold text-primary">No User Profiles Found</p>
          <p className="text-xs text-on-surface-variant">
            No system accounts match the selected role filter or search query.
          </p>
        </div>
      ) : (
        <div className="bg-white border border-outline-variant/60 rounded-2xl overflow-hidden shadow-2xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-surface-container-low text-on-surface-variant uppercase tracking-wider text-[10px] border-b border-outline-variant/40 font-bold">
                <tr>
                  <th className="p-3.5">User</th>
                  <th className="p-3.5">Contact Details</th>
                  <th className="p-3.5">RBAC Role</th>
                  <th className="p-3.5">Account Created</th>
                  <th className="p-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/30 text-on-surface-variant">
                {profiles.map((p) => {
                  const isAdmin = p.role === "Super Admin";
                  const isReceptionist = p.role === "Receptionist";

                  return (
                    <tr key={p.id} className="hover:bg-surface-container-low/50 transition-colors">
                      <td className="p-3.5">
                        <div className="flex items-center gap-3">
                          {p.avatar_url ? (
                            <img
                              src={p.avatar_url}
                              alt={p.full_name || "User"}
                              className="w-8 h-8 rounded-full object-cover border border-secondary shrink-0"
                            />
                          ) : (
                            <div className="w-8 h-8 rounded-full bg-secondary text-primary font-bold text-xs flex items-center justify-center shrink-0">
                              {(p.full_name || p.email || "U").substring(0, 1).toUpperCase()}
                            </div>
                          )}
                          <div>
                            <div className="font-semibold text-primary">
                              {p.full_name || "Valued User"}
                            </div>
                            <div className="text-[11px] text-on-surface-variant">{p.email}</div>
                          </div>
                        </div>
                      </td>

                      <td className="p-3.5">
                        <div className="text-primary font-medium">
                          {p.phone_number || "No phone set"}
                        </div>
                      </td>

                      <td className="p-3.5">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                            isAdmin
                              ? "bg-purple-100 text-purple-900 border border-purple-300"
                              : isReceptionist
                                ? "bg-teal-100 text-teal-900 border border-teal-300"
                                : "bg-amber-100 text-amber-900 border border-amber-300"
                          }`}
                        >
                          {p.role}
                        </span>
                      </td>

                      <td className="p-3.5 text-[11px]">
                        {new Date(p.created_at).toLocaleDateString("en-NG", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </td>

                      <td className="p-3.5 text-right">
                        {isSuperAdmin ? (
                          <button
                            type="button"
                            onClick={() => handleOpenEdit(p)}
                            className="px-3 py-1 bg-primary text-white rounded-lg text-[11px] font-bold hover:bg-primary-container transition-colors"
                          >
                            Edit Role & Details
                          </button>
                        ) : (
                          <span className="text-[11px] text-on-surface-variant italic">
                            View Only
                          </span>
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

      {/* User Edit Modal */}
      <AnimatePresence>
        {selectedProfile && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl border border-outline-variant/60 p-6 max-w-md w-full space-y-6 shadow-2xl"
            >
              <div className="flex items-center justify-between pb-3 border-b border-outline-variant/40">
                <div>
                  <span className="text-[10px] font-bold text-secondary uppercase tracking-widest block">
                    RBAC Role & Profile Config
                  </span>
                  <h3 className="font-display text-lg font-bold text-primary">
                    Edit Account Privileges
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedProfile(null)}
                  className="w-7 h-7 rounded-full bg-surface-container-low text-on-surface-variant font-bold hover:bg-surface-container-high flex items-center justify-center text-xs"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-4 text-xs">
                <div>
                  <label className="block text-primary font-semibold mb-1">Email Address</label>
                  <input
                    type="text"
                    disabled
                    value={selectedProfile.email || ""}
                    className="w-full p-2.5 bg-surface-container-low border border-outline-variant/60 rounded-xl text-xs text-on-surface-variant font-mono"
                  />
                </div>

                <div>
                  <label className="block text-primary font-semibold mb-1">Full Name</label>
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="w-full p-2.5 bg-white border border-outline-variant/60 rounded-xl text-xs text-primary focus:outline-none focus:ring-1 focus:ring-secondary"
                  />
                </div>

                <div>
                  <label className="block text-primary font-semibold mb-1">Phone Number</label>
                  <input
                    type="text"
                    value={editPhone}
                    onChange={(e) => setEditPhone(e.target.value)}
                    className="w-full p-2.5 bg-white border border-outline-variant/60 rounded-xl text-xs text-primary focus:outline-none focus:ring-1 focus:ring-secondary"
                  />
                </div>

                <div>
                  <label className="block text-primary font-semibold mb-1">
                    Assigned System Role (RBAC)
                  </label>
                  <select
                    value={editRole}
                    onChange={(e) => setEditRole(e.target.value as UserRole)}
                    className="w-full p-2.5 bg-white border border-outline-variant/60 rounded-xl text-xs text-primary font-bold focus:outline-none focus:ring-1 focus:ring-secondary"
                  >
                    <option value="Guest">Guest (Standard Reservation Access)</option>
                    <option value="Receptionist">
                      Receptionist (Front Desk Operations & Verifications)
                    </option>
                    <option value="Super Admin">
                      Super Admin (Full Executive & System Access)
                    </option>
                  </select>
                </div>
              </div>

              <div className="pt-4 border-t border-outline-variant/40 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedProfile(null)}
                  className="px-4 py-2 border border-outline-variant/60 rounded-xl text-xs font-semibold text-on-surface-variant hover:bg-surface-container-low"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={handleSaveUser}
                  className="px-6 py-2 bg-primary text-white rounded-xl text-xs font-bold uppercase tracking-wider hover:bg-primary-container transition-colors disabled:opacity-50 flex items-center gap-2"
                >
                  {isSaving && (
                    <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  )}
                  Save Changes
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
