// src/admin/AdminSidebar.jsx
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { signOut } from "firebase/auth";
import { auth } from "../features/auth/firebase";
import { logout } from "../features/auth/authSlice";

export const TABS = [
  { key: "overview", label: "Overview", icon: "📊" },
  { key: "products", label: "Products", icon: "📦" },
  { key: "orders",   label: "Orders",   icon: "🛒" },
  { key: "users",    label: "Users",    icon: "👥" },
];

export default function AdminSidebar({ tab, setTab, open, setOpen }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user     = useSelector(s => s.auth.user);

  const handleLogout = async () => {
    try { await signOut(auth); } catch (_) {}
    dispatch(logout());
    navigate("/admin/login");
  };

  return (
    <aside className="flex flex-col shrink-0 transition-all duration-300 overflow-hidden"
      style={{ width: open ? 240 : 64, background: "linear-gradient(180deg,#1e1033 0%,#2d1a4a 100%)", boxShadow: "4px 0 24px rgba(0,0,0,0.15)" }}>

      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-5 border-b border-white/10">
        <div className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0"
          style={{ background: "linear-gradient(135deg,#f97316,#a855f7)" }}>
          <span className="text-white text-xs font-black">K</span>
        </div>
        {open && <>
          <div>
            <p className="text-white font-black text-sm tracking-wide">KRISH</p>
            <p className="text-purple-300 text-xs">Admin Panel</p>
          </div>
          <button onClick={() => setOpen(false)} className="ml-auto text-white/40 hover:text-white/80 transition-colors">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-4 h-4">
              <line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/>
            </svg>
          </button>
        </>}
      </div>

      {/* Nav */}
      <nav className="flex-1 py-4 px-2 space-y-1">
        {TABS.map(t => (
          <button key={t.key} onClick={() => setTab(t.key)}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all text-left"
            style={{
              background: tab === t.key ? "rgba(249,115,22,0.2)" : "transparent",
              color:      tab === t.key ? "#fb923c" : "rgba(255,255,255,0.5)",
              borderLeft: tab === t.key ? "3px solid #f97316" : "3px solid transparent",
            }}>
            <span style={{ fontSize: 18, minWidth: 20 }}>{t.icon}</span>
            {open && <span className="text-sm font-semibold">{t.label}</span>}
          </button>
        ))}
      </nav>

      {/* User + logout */}
      <div className="p-3 border-t border-white/10">
        <div className="flex items-center gap-2 p-2">
          <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0"
            style={{ background: "linear-gradient(135deg,#f97316,#a855f7)" }}>
            {user?.name?.[0]?.toUpperCase() || "A"}
          </div>
          {open && <div className="flex-1 min-w-0">
            <p className="text-white text-xs font-semibold truncate">{user?.name}</p>
            <p className="text-purple-300 text-xs truncate">{user?.email}</p>
          </div>}
        </div>
        <button onClick={handleLogout}
          className="w-full mt-1 flex items-center gap-2 px-3 py-2 rounded-xl text-red-400 hover:bg-red-500/10 transition-all text-sm">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-4 h-4 shrink-0">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
            <polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>
          </svg>
          {open && "Sign out"}
        </button>
      </div>
    </aside>
  );
}