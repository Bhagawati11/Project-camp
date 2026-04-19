import { useState } from "react";
import api from "../api/axios";
import toast from "react-hot-toast";

const ROLE_STYLES = {
  admin: "bg-indigo-500/20 text-indigo-400 border border-indigo-500/30",
  project_admin: "bg-purple-500/20 text-purple-400 border border-purple-500/30",
  member: "bg-slate-600/30 text-slate-400 border border-slate-600/30",
};

const getInitials = (name = "") =>
  name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);

const AVATAR_COLORS = [
  "bg-indigo-600", "bg-purple-600", "bg-emerald-600",
  "bg-rose-600", "bg-amber-600", "bg-cyan-600",
];

const MembersPanel = ({ members, setMembers, projectId, userRole, currentUserId }) => {
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("member");
  const [adding, setAdding] = useState(false);

  const isAdmin = userRole === "admin";

  const handleAddMember = async (e) => {
    e.preventDefault();
    if (!email.trim()) return toast.error("Email is required");
    setAdding(true);
    try {
      const { data } = await api.post(`/projects/${projectId}/members`, { email, role });
      setMembers((prev) => [...prev, data.data]);
      setEmail("");
      setRole("member");
      toast.success("Member added!");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to add member");
    } finally {
      setAdding(false);
    }
  };

  const handleUpdateRole = async (userId, newRole) => {
    try {
      const { data } = await api.put(`/projects/${projectId}/members/${userId}`, { role: newRole });
      setMembers((prev) => prev.map((m) => (m.user._id === userId ? data.data : m)));
      toast.success("Role updated");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update role");
    }
  };

  const handleRemoveMember = async (userId) => {
    if (!window.confirm("Remove this member from the project?")) return;
    try {
      await api.delete(`/projects/${projectId}/members/${userId}`);
      setMembers((prev) => prev.filter((m) => m.user._id !== userId));
      toast.success("Member removed");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to remove member");
    }
  };

  return (
    <div className="max-w-2xl">
      {/* Add member form (admin only) */}
      {isAdmin && (
        <div className="card p-5 mb-6">
          <h3 className="text-sm font-semibold text-slate-300 mb-4">Invite Member</h3>
          <form onSubmit={handleAddMember} className="flex gap-3">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="colleague@example.com"
              className="input-field flex-1"
            />
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="input-field w-36"
            >
              <option value="member">Member</option>
              <option value="project_admin">Project Admin</option>
              <option value="admin">Admin</option>
            </select>
            <button type="submit" disabled={adding} className="btn-primary whitespace-nowrap">
              {adding ? "Adding..." : "Add Member"}
            </button>
          </form>
        </div>
      )}

      {/* Members list */}
      <div className="card overflow-hidden">
        <div className="p-4 border-b border-slate-700">
          <h3 className="text-sm font-semibold text-slate-300">
            Team Members ({members.length})
          </h3>
        </div>
        <div className="divide-y divide-slate-700/50">
          {members.map((member, idx) => (
            <div key={member._id} className="flex items-center gap-4 p-4 hover:bg-slate-800/50 transition-colors">
              {/* Avatar */}
              <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold text-white flex-shrink-0 ${AVATAR_COLORS[idx % AVATAR_COLORS.length]}`}>
                {getInitials(member.user?.name)}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-medium text-slate-200">{member.user?.name}</p>
                  {member.user?._id === currentUserId && (
                    <span className="text-xs text-slate-500">(you)</span>
                  )}
                </div>
                <p className="text-xs text-slate-500">{member.user?.email}</p>
              </div>

              {/* Role */}
              {isAdmin && member.user?._id !== currentUserId ? (
                <select
                  value={member.role}
                  onChange={(e) => handleUpdateRole(member.user._id, e.target.value)}
                  className={`badge border text-xs cursor-pointer bg-transparent focus:outline-none focus:ring-1 focus:ring-indigo-500 rounded-full px-2.5 py-0.5 ${ROLE_STYLES[member.role]}`}
                >
                  <option value="member">Member</option>
                  <option value="project_admin">Project Admin</option>
                  <option value="admin">Admin</option>
                </select>
              ) : (
                <span className={`badge ${ROLE_STYLES[member.role]}`}>
                  {member.role.replace("_", " ")}
                </span>
              )}

              {/* Remove (admin only, can't remove yourself) */}
              {isAdmin && member.user?._id !== currentUserId && (
                <button
                  onClick={() => handleRemoveMember(member.user._id)}
                  className="text-slate-600 hover:text-red-400 transition-colors p-1.5 rounded hover:bg-red-400/10"
                  title="Remove member"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7a4 4 0 11-8 0 4 4 0 018 0zM9 14a6 6 0 00-6 6v1h12v-1a6 6 0 00-6-6zM21 12h-6" />
                  </svg>
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default MembersPanel;
