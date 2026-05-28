// src/components/Header.jsx
import { useState, useRef, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { signOut } from "firebase/auth";
import { auth } from "../../features/auth/firebase";
import { logout } from "../../features/auth/authSlice";

export default function Header({ onCartToggle, search, setSearch }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  // ── Redux: user shape from backend → { _id, name, email, isAdmin, photoURL }
  const user       = useSelector((s) => s.auth.user);
  const totalItems = useSelector((s) =>
    s.cart.items.reduce((sum, item) => sum + item.qty, 0)
  );

  const [dropOpen, setDropOpen] = useState(false);
  const dropRef = useRef(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e) => {
      if (dropRef.current && !dropRef.current.contains(e.target))
        setDropOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  // ── Logout: Firebase + Redux ─────────────────────────────────────────────
  const handleLogout = async () => {
    try { await signOut(auth); } catch (_) { /* Firebase sign-out, ignore if not logged via Google */ }
    dispatch(logout());
    setDropOpen(false);
    navigate("/login");
  };

  // Avatar initials fallback
  const initials = user?.name
    ? user.name.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase()
    : "U";

  return (
    <header
      className="sticky top-0 z-50 border-b px-4 sm:px-6 h-16 flex justify-between items-center"
      style={{
        background: "rgba(255,255,255,0.93)",
        backdropFilter: "blur(12px)",
        boxShadow: "0 1px 24px rgba(0,0,0,0.06)",
      }}
    >
      {/* ── Logo ── */}
      <h1
        onClick={() => navigate("/")}
        className="text-2xl font-black tracking-tight cursor-pointer select-none"
        style={{
          background: "linear-gradient(90deg,#f97316,#ec4899,#a855f7)",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
          backgroundClip: "text",
        }}
      >
        KRISH
      </h1>

      {/* ── Right controls ── */}
      <div className="flex items-center gap-2 sm:gap-3">

        {/* Search */}
        <div className="relative hidden sm:block">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4"
            fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
            <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
          </svg>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products…"
            className="pl-9 pr-4 py-2 text-sm rounded-xl border border-slate-200 bg-slate-50 outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100 transition-all w-44 focus:w-60"
            style={{ transition: "width 0.3s ease" }}
          />
        </div>

        {/* Cart */}
        <button
          onClick={onCartToggle}
          className="relative flex items-center gap-2 px-3 sm:px-4 py-2 rounded-xl text-white text-sm font-semibold transition-all duration-200 active:scale-95"
          style={{
            background: "linear-gradient(135deg,#f97316,#a855f7)",
            boxShadow: "0 3px 14px rgba(168,85,247,0.35)",
          }}
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
            <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/>
            <line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/>
          </svg>
          <span className="hidden sm:inline">Cart</span>
          {totalItems > 0 && (
            <span className="absolute -top-2 -right-2 text-white text-xs font-bold w-5 h-5 flex items-center justify-center rounded-full"
              style={{ background:"#ef4444", boxShadow:"0 2px 6px rgba(239,68,68,0.5)" }}>
              {totalItems}
            </span>
          )}
        </button>

        {/* ── Auth ── */}
        {user ? (
          /* ── LOGGED IN: avatar + dropdown ── */
          <div className="relative" ref={dropRef}>
            <button
              onClick={() => setDropOpen((o) => !o)}
              className="flex items-center gap-2 rounded-xl px-2 py-1 hover:bg-slate-100 transition-colors"
            >
              {/* Avatar */}
              {user.photoURL ? (
                <img src={user.photoURL} alt={user.name}
                  className="w-8 h-8 rounded-full object-cover"
                  style={{ border:"2px solid #f97316" }} />
              ) : (
                <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold"
                  style={{ background:"linear-gradient(135deg,#f97316,#a855f7)" }}>
                  {initials}
                </div>
              )}
              {/* Name (md+) */}
              <span className="hidden md:block text-sm font-semibold text-slate-700 max-w-22.5 truncate">
                {user.name?.split(" ")[0]}
              </span>
              {/* Admin badge */}
              {user.isAdmin && (
                <span className="hidden md:inline text-xs font-bold px-1.5 py-0.5 rounded-md"
                  style={{ background:"#fff7ed", color:"#f97316", border:"1px solid #fed7aa" }}>
                  Admin
                </span>
              )}
              {/* Chevron */}
              <svg className="w-4 h-4 text-slate-400 transition-transform duration-200"
                style={{ transform: dropOpen ? "rotate(180deg)" : "rotate(0deg)" }}
                fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                <polyline points="6 9 12 15 18 9"/>
              </svg>
            </button>

            {/* Dropdown */}
            {dropOpen && (
              <div className="absolute right-0 top-full mt-2 w-56 rounded-2xl overflow-hidden"
                style={{
                  background:"#fff",
                  boxShadow:"0 16px 48px rgba(0,0,0,0.12),0 4px 12px rgba(0,0,0,0.06)",
                  border:"1px solid rgba(0,0,0,0.06)",
                  animation:"dropIn 0.18s ease",
                }}>
                <style>{`@keyframes dropIn{from{opacity:0;transform:translateY(-8px)}to{opacity:1;transform:translateY(0)}}`}</style>

                {/* User info */}
                <div className="px-4 py-3 border-b border-slate-100">
                  <p className="text-sm font-semibold text-slate-800 truncate">{user.name}</p>
                  <p className="text-xs text-slate-400 truncate">{user.email}</p>
                </div>

                {/* Menu items */}
                {[
                  { icon:"👤", label:"My Profile",  path:"/profile"  },
                  { icon:"📦", label:"My Orders",   path:"/orders"   },
                  { icon:"❤️", label:"Wishlist",    path:"/wishlist" },
                  ...(user.isAdmin ? [{ icon:"⚙️", label:"Admin Panel", path:"/admin" }] : []),
                ].map((item) => (
                  <button key={item.label}
                    onClick={() => { navigate(item.path); setDropOpen(false); }}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors text-left"
                  >
                    <span>{item.icon}</span>{item.label}
                  </button>
                ))}

                {/* Logout */}
                <div className="border-t border-slate-100 mt-1">
                  <button onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-left transition-colors"
                    style={{ color:"#ef4444" }}
                    onMouseEnter={e => e.currentTarget.style.background="#fef2f2"}
                    onMouseLeave={e => e.currentTarget.style.background="transparent"}>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
                      <polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>
                    </svg>
                    Sign out
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          /* ── LOGGED OUT: Sign In + Register ── */
          <div className="flex items-center gap-2">
            <button
              onClick={() => navigate("/login")}
              className="px-3 sm:px-4 py-2 text-sm font-semibold rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 hover:border-slate-300 transition-all duration-200"
            >
              Sign In
            </button>
            <button
              onClick={() => navigate("/login?mode=register")}
              className="px-3 sm:px-4 py-2 text-sm font-semibold rounded-xl text-white transition-all duration-200 active:scale-95"
              style={{
                background:"linear-gradient(135deg,#f97316,#a855f7)",
                boxShadow:"0 3px 12px rgba(168,85,247,0.3)",
              }}
            >
              Register
            </button>
          </div>
        )}
      </div>
    </header>
  );
}