// src/pages/AdminAuth.jsx
//
// Admin-only login + register page.
// Route: /admin/login
//
// Login  → POST /api/auth/login  → checks isAdmin → dispatches loginSuccess → /admin
// Register → POST /api/auth/register → account created (needs manual DB isAdmin:true) → switches to login
//
// Completely separate from the customer Auth.jsx:
//   different URL, different design, different post-login destination.

import { useState, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { loginSuccess } from "../features/auth/authSlice";

const API = "http://localhost:5000/api/auth";

// ─── Icons ────────────────────────────────────────────────────────────────────
const MailIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="w-4 h-4">
    <rect x="2" y="4" width="20" height="16" rx="2"/><path d="m2 7 10 7 10-7"/>
  </svg>
);
const LockIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="w-4 h-4">
    <rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>
  </svg>
);
const UserIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="w-4 h-4">
    <circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/>
  </svg>
);
const EyeIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="w-4 h-4">
    <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>
  </svg>
);
const EyeOffIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="w-4 h-4">
    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/>
    <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/>
    <line x1="1" y1="1" x2="23" y2="23"/>
  </svg>
);
const ShieldIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="w-6 h-6">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
  </svg>
);

// ─── Field component ──────────────────────────────────────────────────────────
function Field({ label, type = "text", icon, value, onChange, error, placeholder }) {
  const [show, setShow] = useState(false);
  const isPassword = type === "password";
  return (
    <div>
      <label className="block text-xs font-semibold mb-1.5"
        style={{ color: "#8b9ab8", letterSpacing: "0.06em", textTransform: "uppercase" }}>
        {label}
      </label>
      <div className="relative group">
        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 transition-colors pointer-events-none"
          style={{ color: error ? "#f87171" : "#4a5568" }}>
          {icon}
        </span>
        <input
          type={isPassword && show ? "text" : type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className="w-full pl-10 pr-10 py-3 text-sm rounded-xl outline-none transition-all"
          style={{
            background: "rgba(255,255,255,0.05)",
            border: `1px solid ${error ? "rgba(248,113,113,0.5)" : "rgba(255,255,255,0.1)"}`,
            color: "#e2e8f0",
            boxShadow: error ? "0 0 0 3px rgba(248,113,113,0.15)" : "none",
          }}
          onFocus={e => {
            e.target.style.border = `1px solid ${error ? "rgba(248,113,113,0.7)" : "rgba(99,102,241,0.7)"}`;
            e.target.style.boxShadow = `0 0 0 3px ${error ? "rgba(248,113,113,0.15)" : "rgba(99,102,241,0.15)"}`;
            e.target.style.background = "rgba(255,255,255,0.07)";
          }}
          onBlur={e => {
            e.target.style.border = `1px solid ${error ? "rgba(248,113,113,0.5)" : "rgba(255,255,255,0.1)"}`;
            e.target.style.boxShadow = error ? "0 0 0 3px rgba(248,113,113,0.15)" : "none";
            e.target.style.background = "rgba(255,255,255,0.05)";
          }}
        />
        {isPassword && (
          <button type="button" onClick={() => setShow(s => !s)}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 transition-colors"
            style={{ color: "#4a5568" }}>
            {show ? <EyeOffIcon /> : <EyeIcon />}
          </button>
        )}
      </div>
      {error && <p className="text-xs mt-1.5" style={{ color: "#f87171" }}>{error}</p>}
    </div>
  );
}

// ─── Main ─────────────────────────────────────────────────────────────────────
export default function AdminAuth() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  // Redirect if already admin
  const user = useSelector(s => s.auth.user);
  if (user?.isAdmin) {
    navigate("/admin", { replace: true });
    return null;
  }
  if (user && !user.isAdmin) {
    // Logged in but not admin — show access denied
  }

  const [tab, setTab]           = useState("login");   // "login" | "register"
  const [loginLoading,    setLoginLoading]    = useState(false);
  const [registerLoading, setRegisterLoading] = useState(false);
  const loginLock    = useRef(false);
  const registerLock = useRef(false);

  const [loginData, setLoginData] = useState({ email: "", password: "" });
  const [regData,   setRegData]   = useState({ name: "", email: "", password: "", confirm: "" });

  const [loginErr,  setLoginErr]  = useState({});
  const [regErr,    setRegErr]    = useState({});
  const [loginMsg,  setLoginMsg]  = useState("");
  const [regMsg,    setRegMsg]    = useState("");
  const [regSuccess, setRegSuccess] = useState(false);
  const [notAdmin,  setNotAdmin]  = useState(false);

  // ── Login ──────────────────────────────────────────────────────────────────
  const handleLogin = async () => {
    if (loginLock.current) return;
    loginLock.current = true;
    setLoginMsg(""); setNotAdmin(false);

    const e = {};
    if (!loginData.email)    e.email    = "Email is required";
    if (!loginData.password) e.password = "Password is required";
    if (Object.keys(e).length) { setLoginErr(e); loginLock.current = false; return; }
    setLoginErr({});
    setLoginLoading(true);

    try {
      const res  = await fetch(`${API}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(loginData),
      });
      const data = await res.json();

      if (!res.ok) throw new Error(data.message || "Login failed");

      // Critical check — only allow admin accounts
      if (!data.isAdmin) {
        setNotAdmin(true);
        setLoginLoading(false);
        loginLock.current = false;
        return;
      }

      // Backend shape: { _id, name, email, isAdmin, token }
      dispatch(loginSuccess(data));
      navigate("/admin", { replace: true });
    } catch (err) {
      setLoginMsg(err.message);
    } finally {
      setLoginLoading(false);
      loginLock.current = false;
    }
  };

  // ── Register ───────────────────────────────────────────────────────────────
  const handleRegister = async () => {
    if (registerLock.current) return;
    registerLock.current = true;
    setRegMsg(""); setRegSuccess(false);

    const e = {};
    if (!regData.name.trim())              e.name     = "Full name is required";
    if (!regData.email.trim())             e.email    = "Email is required";
    if (!regData.password)                 e.password = "Password is required";
    if (regData.password.length < 6)       e.password = "Minimum 6 characters";
    if (regData.password !== regData.confirm) e.confirm = "Passwords do not match";
    if (Object.keys(e).length) { setRegErr(e); registerLock.current = false; return; }
    setRegErr({});
    setRegisterLoading(true);

    try {
      const res  = await fetch(`${API}/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name:     regData.name,
          email:    regData.email,
          password: regData.password,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Registration failed");

      setRegSuccess(true);
      setRegData({ name: "", email: "", password: "", confirm: "" });
      // Switch to login after 2s
      setTimeout(() => { setTab("login"); setRegSuccess(false); }, 2500);
    } catch (err) {
      setRegMsg(err.message);
    } finally {
      setRegisterLoading(false);
      registerLock.current = false;
    }
  };

  // ── Background grid pattern (pure CSS, no images) ──────────────────────────
  const gridStyle = {
    backgroundImage: `
      linear-gradient(rgba(99,102,241,0.06) 1px, transparent 1px),
      linear-gradient(90deg, rgba(99,102,241,0.06) 1px, transparent 1px)
    `,
    backgroundSize: "40px 40px",
  };

  return (
    <div className="min-h-screen flex" style={{ background: "#0a0e1a", ...gridStyle }}>

      {/* ── Left panel — branding ── */}
      <div className="hidden lg:flex flex-col justify-between w-96 shrink-0 p-10 relative overflow-hidden"
        style={{ background: "linear-gradient(160deg,#0f1629 0%,#1a1040 60%,#0d0f1e 100%)", borderRight: "1px solid rgba(255,255,255,0.05)" }}>

        {/* Glow blobs */}
        <div style={{ position:"absolute", width:300, height:300, borderRadius:"50%", background:"radial-gradient(circle,rgba(99,102,241,0.15) 0%,transparent 70%)", top:-80, left:-80, pointerEvents:"none" }}/>
        <div style={{ position:"absolute", width:200, height:200, borderRadius:"50%", background:"radial-gradient(circle,rgba(249,115,22,0.1) 0%,transparent 70%)", bottom:60, right:-40, pointerEvents:"none" }}/>

        {/* Logo */}
        <div className="relative">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 rounded-2xl flex items-center justify-center"
              style={{ background: "linear-gradient(135deg,#f97316,#a855f7)" }}>
              <span className="text-white font-black text-lg">K</span>
            </div>
            <div>
              <p className="text-white font-black tracking-wider text-lg">KRISH</p>
              <p className="text-xs font-semibold" style={{ color: "#6366f1", letterSpacing: "0.15em" }}>ADMIN PORTAL</p>
            </div>
          </div>

          <h1 className="text-3xl font-black text-white leading-tight mb-4">
            Command centre<br/>
            <span style={{ background: "linear-gradient(90deg,#f97316,#a855f7)", WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent", backgroundClip:"text" }}>
              for your store
            </span>
          </h1>
          <p className="text-sm leading-relaxed" style={{ color: "#6b7a99" }}>
            Manage products, track orders, and control users — all from one secure dashboard.
          </p>
        </div>

        {/* Feature list */}
        <div className="relative space-y-4">
          {[
            { icon:"📦", label:"Product management",  desc:"Add, edit, delete with live preview" },
            { icon:"🛒", label:"Order tracking",       desc:"Monitor every order in real time" },
            { icon:"👥", label:"User administration",  desc:"Manage roles and access levels" },
            { icon:"📊", label:"Revenue overview",     desc:"Sales stats and low-stock alerts" },
          ].map(f => (
            <div key={f.label} className="flex items-start gap-3 p-3 rounded-xl"
              style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.05)" }}>
              <span style={{ fontSize: 18 }}>{f.icon}</span>
              <div>
                <p className="text-sm font-semibold text-white">{f.label}</p>
                <p className="text-xs" style={{ color: "#6b7a99" }}>{f.desc}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Footer */}
        <p className="relative text-xs" style={{ color: "#3d4a63" }}>
          © 2025 KRISH · Admin access only
        </p>
      </div>

      {/* ── Right panel — form ── */}
      <div className="flex-1 flex items-center justify-center px-4 sm:px-8 py-12">
        <div className="w-full max-w-md">

          {/* Mobile logo */}
          <div className="flex items-center gap-2 mb-8 lg:hidden">
            <div className="w-8 h-8 rounded-xl flex items-center justify-center"
              style={{ background: "linear-gradient(135deg,#f97316,#a855f7)" }}>
              <span className="text-white font-black text-sm">K</span>
            </div>
            <p className="text-white font-black tracking-wide">KRISH <span style={{ color:"#6366f1", fontWeight:600, fontSize:12, letterSpacing:"0.15em" }}>ADMIN</span></p>
          </div>

          {/* Card */}
          <div className="rounded-3xl p-8"
            style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", boxShadow: "0 32px 64px rgba(0,0,0,0.4), 0 0 0 1px rgba(255,255,255,0.04)" }}>

            {/* Shield icon */}
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-6"
              style={{ background: "linear-gradient(135deg,rgba(99,102,241,0.2),rgba(168,85,247,0.2))", border: "1px solid rgba(99,102,241,0.3)" }}>
              <span style={{ color: "#818cf8" }}><ShieldIcon /></span>
            </div>

            {/* Tab switcher */}
            <div className="flex gap-1 p-1 rounded-xl mb-6"
              style={{ background: "rgba(255,255,255,0.05)" }}>
              {["login","register"].map(t => (
                <button key={t} onClick={() => { setTab(t); setLoginMsg(""); setRegMsg(""); setNotAdmin(false); setLoginErr({}); setRegErr({}); }}
                  className="flex-1 py-2 rounded-xl text-sm font-bold capitalize transition-all"
                  style={{
                    background: tab === t ? "linear-gradient(135deg,#6366f1,#8b5cf6)" : "transparent",
                    color: tab === t ? "#fff" : "#6b7a99",
                    boxShadow: tab === t ? "0 4px 14px rgba(99,102,241,0.4)" : "none",
                  }}>
                  {t}
                </button>
              ))}
            </div>

            {/* ─── LOGIN FORM ─── */}
            {tab === "login" && (
              <div style={{ animation: "fadeUp 0.25s ease" }}>
                <h2 className="text-xl font-black text-white mb-1">Admin sign in</h2>
                <p className="text-sm mb-6" style={{ color: "#6b7a99" }}>Restricted to administrator accounts only</p>

                <div className="space-y-4">
                  <Field label="Email address" type="email" icon={<MailIcon/>}
                    value={loginData.email} error={loginErr.email}
                    placeholder="admin@krish.com"
                    onChange={e => { setLoginData(d => ({...d, email:e.target.value})); setLoginErr(x=>({...x,email:""})); }}/>
                  <Field label="Password" type="password" icon={<LockIcon/>}
                    value={loginData.password} error={loginErr.password}
                    placeholder="Your password"
                    onChange={e => { setLoginData(d => ({...d, password:e.target.value})); setLoginErr(x=>({...x,password:""})); }}/>
                </div>

                {/* Not admin warning */}
                {notAdmin && (
                  <div className="mt-4 flex items-start gap-3 px-4 py-3 rounded-xl"
                    style={{ animation: "fadeUp 0.2s ease", marginTop:16, display:"flex", alignItems:"flex-start", gap:12, padding:"12px 16px", borderRadius:12, background:"rgba(251,191,36,0.08)", border:"1px solid rgba(251,191,36,0.2)" }}>
                    <span style={{ fontSize:16, marginTop:1 }}>⚠️</span>
                    <div>
                      <p className="text-sm font-bold" style={{ color:"#fbbf24" }}>Not an admin account</p>
                      <p className="text-xs mt-0.5" style={{ color:"#92784a" }}>
                        This account exists but has no admin privileges. Ask a super-admin to grant access via the Users tab.
                      </p>
                    </div>
                  </div>
                )}

                {loginMsg && !notAdmin && (
                  <div className="mt-4 px-4 py-3 rounded-xl text-sm"
                    style={{ background:"rgba(248,113,113,0.08)", border:"1px solid rgba(248,113,113,0.2)", color:"#f87171" }}>
                    {loginMsg}
                  </div>
                )}

                <button type="button" onClick={handleLogin} disabled={loginLoading}
                  className="w-full mt-6 py-3.5 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all active:scale-[0.98] disabled:opacity-60"
                  style={{ background: loginLoading ? "rgba(99,102,241,0.5)" : "linear-gradient(135deg,#6366f1,#8b5cf6)", color:"#fff", boxShadow: loginLoading ? "none" : "0 4px 20px rgba(99,102,241,0.4)" }}>
                  {loginLoading ? (
                    <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"/>Verifying…</>
                  ) : (
                    <><ShieldIcon /> Sign in to Admin Panel</>
                  )}
                </button>

                <div className="mt-5 flex items-center gap-3">
                  <div style={{ flex:1, height:1, background:"rgba(255,255,255,0.06)" }}/>
                  <p className="text-xs" style={{ color:"#3d4a63" }}>or</p>
                  <div style={{ flex:1, height:1, background:"rgba(255,255,255,0.06)" }}/>
                </div>

                <button type="button" onClick={() => navigate("/login")}
                  className="w-full mt-4 py-3 rounded-xl text-sm font-semibold transition-all"
                  style={{ background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.08)", color:"#8b9ab8" }}
                  onMouseEnter={e => { e.currentTarget.style.background="rgba(255,255,255,0.07)"; e.currentTarget.style.color="#c8d0e0"; }}
                  onMouseLeave={e => { e.currentTarget.style.background="rgba(255,255,255,0.04)"; e.currentTarget.style.color="#8b9ab8"; }}>
                  Sign in as customer instead
                </button>
              </div>
            )}

            {/* ─── REGISTER FORM ─── */}
            {tab === "register" && (
              <div style={{ animation: "fadeUp 0.25s ease" }}>
                <h2 className="text-xl font-black text-white mb-1">Create admin account</h2>
                <p className="text-sm mb-6" style={{ color: "#6b7a99" }}>
                  Register a new account. Admin access must be granted separately.
                </p>

                <div className="space-y-4">
                  <Field label="Full name" type="text" icon={<UserIcon/>}
                    value={regData.name} error={regErr.name}
                    placeholder="Your full name"
                    onChange={e => { setRegData(d => ({...d, name:e.target.value})); setRegErr(x=>({...x,name:""})); }}/>
                  <Field label="Email address" type="email" icon={<MailIcon/>}
                    value={regData.email} error={regErr.email}
                    placeholder="you@company.com"
                    onChange={e => { setRegData(d => ({...d, email:e.target.value})); setRegErr(x=>({...x,email:""})); }}/>
                  <Field label="Password" type="password" icon={<LockIcon/>}
                    value={regData.password} error={regErr.password}
                    placeholder="Min. 6 characters"
                    onChange={e => { setRegData(d => ({...d, password:e.target.value})); setRegErr(x=>({...x,password:""})); }}/>
                  <Field label="Confirm password" type="password" icon={<LockIcon/>}
                    value={regData.confirm} error={regErr.confirm}
                    placeholder="Re-enter password"
                    onChange={e => { setRegData(d => ({...d, confirm:e.target.value})); setRegErr(x=>({...x,confirm:""})); }}/>
                </div>

                {/* Info box */}
                <div className="mt-4 flex items-start gap-3 p-3 rounded-xl"
                  style={{ background:"rgba(99,102,241,0.06)", border:"1px solid rgba(99,102,241,0.15)" }}>
                  <span style={{ fontSize:14, marginTop:1 }}>ℹ️</span>
                  <p className="text-xs leading-relaxed" style={{ color:"#6b7a99" }}>
                    After registering, a super-admin must grant admin privileges from the
                    <strong style={{ color:"#818cf8" }}> Users tab</strong> in the dashboard, or directly in MongoDB.
                  </p>
                </div>

                {regSuccess && (
                  <div className="mt-4 flex items-center gap-2 px-4 py-3 rounded-xl"
                    style={{ background:"rgba(34,197,94,0.08)", border:"1px solid rgba(34,197,94,0.2)", color:"#4ade80", fontSize:14 }}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} className="w-4 h-4 shrink-0">
                      <polyline points="20 6 9 17 4 12"/>
                    </svg>
                    Account created! Redirecting to login…
                  </div>
                )}

                {regMsg && (
                  <div className="mt-4 px-4 py-3 rounded-xl text-sm"
                    style={{ background:"rgba(248,113,113,0.08)", border:"1px solid rgba(248,113,113,0.2)", color:"#f87171" }}>
                    {regMsg}
                  </div>
                )}

                <button type="button" onClick={handleRegister} disabled={registerLoading || regSuccess}
                  className="w-full mt-5 py-3.5 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all active:scale-[0.98] disabled:opacity-60"
                  style={{ background: (registerLoading || regSuccess) ? "rgba(99,102,241,0.5)" : "linear-gradient(135deg,#6366f1,#8b5cf6)", color:"#fff", boxShadow: (registerLoading || regSuccess) ? "none" : "0 4px 20px rgba(99,102,241,0.4)" }}>
                  {registerLoading ? (
                    <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"/>Creating account…</>
                  ) : regSuccess ? (
                    "✓ Account created!"
                  ) : (
                    "Create account"
                  )}
                </button>

                <div className="mt-5 flex items-center gap-3">
                  <div style={{ flex:1, height:1, background:"rgba(255,255,255,0.06)" }}/>
                  <p className="text-xs" style={{ color:"#3d4a63" }}>or</p>
                  <div style={{ flex:1, height:1, background:"rgba(255,255,255,0.06)" }}/>
                </div>

                <button type="button" onClick={() => navigate("/login")}
                  className="w-full mt-4 py-3 rounded-xl text-sm font-semibold transition-all"
                  style={{ background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.08)", color:"#8b9ab8" }}
                  onMouseEnter={e => { e.currentTarget.style.background="rgba(255,255,255,0.07)"; e.currentTarget.style.color="#c8d0e0"; }}
                  onMouseLeave={e => { e.currentTarget.style.background="rgba(255,255,255,0.04)"; e.currentTarget.style.color="#8b9ab8"; }}>
                  Register as customer instead
                </button>
              </div>
            )}
          </div>

          {/* Bottom note */}
          <p className="text-center text-xs mt-5" style={{ color:"#3d4a63" }}>
            Protected area · Unauthorised access is prohibited
          </p>
        </div>
      </div>

      <style>{`
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(10px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        input::placeholder { color: #3d4a63; }
      `}</style>
    </div>
  );
}