// src/pages/MyProfile.jsx
import { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { signOut } from "firebase/auth";
import { auth } from "../features/auth/firebase";
import { logout, loginSuccess } from "../features/auth/authSlice";

// ── Shared page shell ─────────────────────────────────────────────────────────
function PageShell({ children }) {
  const navigate = useNavigate();
  return (
    <div style={{ minHeight: "100vh", background: "linear-gradient(135deg,#fff7ed 0%,#fdf4ff 60%,#eff6ff 100%)" }}>
      {/* Top bar */}
      <div className="sticky top-0 z-10 bg-white/80 backdrop-blur border-b border-slate-100 px-4 sm:px-8 h-14 flex items-center gap-3"
        style={{ boxShadow: "0 1px 12px rgba(0,0,0,0.04)" }}>
        <button onClick={() => navigate("/")}
          className="flex items-center gap-2 text-slate-500 hover:text-slate-800 transition-colors text-sm font-medium">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-4 h-4">
            <polyline points="15 18 9 12 15 6" />
          </svg>
          Back to shop
        </button>
        <div className="h-4 w-px bg-slate-200" />
        <h1 className="text-sm font-bold"
          style={{ background: "linear-gradient(90deg,#f97316,#a855f7)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
          KRISH
        </h1>
      </div>
      {children}
    </div>
  );
}

// ── Sidebar nav shared across profile pages ───────────────────────────────────
function SideNav({ active }) {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const user = useSelector(s => s.auth.user);

  const initials = user?.name
    ? user.name.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase()
    : "U";

  const handleLogout = async () => {
    try { await signOut(auth); } catch (_) {}
    dispatch(logout());
    navigate("/login");
  };

  const links = [
    { key: "profile",  label: "My Profile",  icon: "👤", path: "/profile"  },
    { key: "orders",   label: "My Orders",   icon: "📦", path: "/orders"   },
    { key: "wishlist", label: "Wishlist",     icon: "❤️", path: "/wishlist" },
  ];

  return (
    <aside className="w-full sm:w-64 shrink-0">
      {/* Avatar card */}
      <div className="rounded-2xl bg-white p-6 mb-4 text-center"
        style={{ boxShadow: "0 2px 20px rgba(249,115,22,0.08)" }}>
        <div className="w-20 h-20 rounded-full mx-auto flex items-center justify-center text-white text-2xl font-bold mb-3 relative"
          style={{ background: "linear-gradient(135deg,#f97316,#a855f7)" }}>
          {user?.photoURL
            ? <img src={user.photoURL} className="w-full h-full rounded-full object-cover" alt={user.name} />
            : initials}
          <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-green-400 rounded-full border-2 border-white" title="Online" />
        </div>
        <p className="font-bold text-slate-800">{user?.name || "User"}</p>
        <p className="text-xs text-slate-400 truncate mt-0.5">{user?.email}</p>
        {user?.isAdmin && (
          <span className="inline-block mt-2 text-xs font-bold px-2 py-0.5 rounded-full"
            style={{ background: "#fff7ed", color: "#f97316", border: "1px solid #fed7aa" }}>
            Admin
          </span>
        )}
      </div>

      {/* Nav links */}
      <nav className="rounded-2xl bg-white overflow-hidden"
        style={{ boxShadow: "0 2px 20px rgba(249,115,22,0.08)" }}>
        {links.map((link, i) => (
          <button key={link.key} onClick={() => navigate(link.path)}
            className="w-full flex items-center gap-3 px-5 py-3.5 text-sm font-medium transition-all text-left"
            style={{
              borderBottom: i < links.length - 1 ? "1px solid #f1f5f9" : "none",
              background: active === link.key
                ? "linear-gradient(135deg,rgba(249,115,22,0.08),rgba(168,85,247,0.08))"
                : "transparent",
              color: active === link.key ? "#f97316" : "#475569",
              fontWeight: active === link.key ? 700 : 500,
            }}>
            <span style={{ fontSize: 16 }}>{link.icon}</span>
            {link.label}
            {active === link.key && (
              <div className="ml-auto w-1.5 h-1.5 rounded-full" style={{ background: "#f97316" }} />
            )}
          </button>
        ))}
        <button onClick={handleLogout}
          className="w-full flex items-center gap-3 px-5 py-3.5 text-sm font-medium text-left transition-all"
          style={{ color: "#ef4444", borderTop: "1px solid #f1f5f9" }}
          onMouseEnter={e => e.currentTarget.style.background = "#fef2f2"}
          onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} style={{ width: 16, height: 16 }}>
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
            <polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" />
          </svg>
          Sign out
        </button>
      </nav>
    </aside>
  );
}

// ─── My Profile Page ──────────────────────────────────────────────────────────
export default function MyProfile() {
  const dispatch = useDispatch();
  const user = useSelector(s => s.auth.user);

  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    name:  user?.name  || "",
    email: user?.email || "",
    phone: user?.phone || "",
    city:  user?.city  || "",
  });
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    // Update Redux + localStorage (backend update would go here)
    dispatch(loginSuccess({ ...user, ...form }));
    setEditing(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const stats = [
    { label: "Orders placed",  value: "—", icon: "📦" },
    { label: "Items wishlisted", value: "—", icon: "❤️" },
    { label: "Member since",   value: user?.createdAt ? new Date(user.createdAt).getFullYear() : "2025", icon: "🎉" },
  ];

  return (
    <PageShell>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex flex-col sm:flex-row gap-6">
          <SideNav active="profile" />

          <main className="flex-1 space-y-5">
            {/* Header */}
            <div className="rounded-2xl p-6 text-white relative overflow-hidden"
              style={{ background: "linear-gradient(135deg,#f97316 0%,#ec4899 55%,#a855f7 100%)" }}>
              <div style={{ position: "absolute", width: 180, height: 180, borderRadius: "50%", background: "rgba(255,255,255,0.07)", top: -60, right: -40 }} />
              <div style={{ position: "absolute", width: 100, height: 100, borderRadius: "50%", background: "rgba(255,255,255,0.05)", bottom: -30, left: 60 }} />
              <h2 className="text-xl font-bold relative">My Profile</h2>
              <p className="text-white/70 text-sm mt-1 relative">Manage your personal information</p>
            </div>

            {/* Stats row */}
            <div className="grid grid-cols-3 gap-3">
              {stats.map(s => (
                <div key={s.label} className="rounded-2xl bg-white p-4 text-center"
                  style={{ boxShadow: "0 2px 16px rgba(249,115,22,0.06)" }}>
                  <div className="text-2xl mb-1">{s.icon}</div>
                  <div className="text-xl font-bold text-slate-800">{s.value}</div>
                  <div className="text-xs text-slate-400 mt-0.5">{s.label}</div>
                </div>
              ))}
            </div>

            {/* Info card */}
            <div className="rounded-2xl bg-white p-6"
              style={{ boxShadow: "0 2px 16px rgba(249,115,22,0.06)" }}>
              <div className="flex justify-between items-center mb-5">
                <h3 className="font-bold text-slate-800">Personal information</h3>
                {!editing ? (
                  <button onClick={() => setEditing(true)}
                    className="flex items-center gap-2 text-sm font-semibold px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 transition-all">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-3.5 h-3.5">
                      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                    </svg>
                    Edit
                  </button>
                ) : (
                  <div className="flex gap-2">
                    <button onClick={() => { setEditing(false); setForm({ name: user?.name || "", email: user?.email || "", phone: user?.phone || "", city: user?.city || "" }); }}
                      className="text-sm px-4 py-2 rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-50 transition-all">
                      Cancel
                    </button>
                    <button onClick={handleSave}
                      className="text-sm px-4 py-2 rounded-xl text-white font-semibold transition-all active:scale-95"
                      style={{ background: "linear-gradient(135deg,#f97316,#a855f7)" }}>
                      Save changes
                    </button>
                  </div>
                )}
              </div>

              {saved && (
                <div className="mb-4 px-4 py-2.5 rounded-xl bg-green-50 border border-green-100 text-green-700 text-sm flex items-center gap-2">
                  <span>✓</span> Profile updated successfully
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  { key: "name",  label: "Full name",     icon: "👤", type: "text"  },
                  { key: "email", label: "Email address", icon: "✉️", type: "email", disabled: true },
                  { key: "phone", label: "Phone number",  icon: "📱", type: "tel"   },
                  { key: "city",  label: "City",          icon: "📍", type: "text"  },
                ].map(field => (
                  <div key={field.key}>
                    <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5 block">
                      {field.label}
                    </label>
                    {editing && !field.disabled ? (
                      <input
                        type={field.type}
                        value={form[field.key]}
                        onChange={e => setForm(f => ({ ...f, [field.key]: e.target.value }))}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-700 outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100 transition-all"
                        placeholder={`Enter your ${field.label.toLowerCase()}`}
                      />
                    ) : (
                      <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-100">
                        <span style={{ fontSize: 14 }}>{field.icon}</span>
                        <span className="text-sm text-slate-700 truncate">
                          {form[field.key] || <span className="text-slate-300 italic">Not set</span>}
                        </span>
                        {field.disabled && (
                          <span className="ml-auto text-xs text-slate-300">locked</span>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Account section */}
            <div className="rounded-2xl bg-white p-6" style={{ boxShadow: "0 2px 16px rgba(249,115,22,0.06)" }}>
              <h3 className="font-bold text-slate-800 mb-4">Account</h3>
              <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50 border border-slate-100">
                <div>
                  <p className="text-sm font-semibold text-slate-700">Account type</p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {user?.isAdmin ? "Administrator account" : "Standard customer account"}
                  </p>
                </div>
                <span className="text-xs font-bold px-3 py-1 rounded-full"
                  style={{
                    background: user?.isAdmin ? "#fff7ed" : "#f0fdf4",
                    color: user?.isAdmin ? "#f97316" : "#16a34a",
                    border: `1px solid ${user?.isAdmin ? "#fed7aa" : "#bbf7d0"}`,
                  }}>
                  {user?.isAdmin ? "Admin" : "Customer"}
                </span>
              </div>
            </div>
          </main>
        </div>
      </div>
    </PageShell>
  );
}

export { PageShell, SideNav };