// src/pages/Auth.jsx
//
// Authentication strategy:
//   Email/Password → POST /api/auth/login or /register  (your Express backend + MongoDB)
//   Google         → Firebase signInWithPopup → POST /api/auth/google  (sync user to MongoDB, get JWT)
//
// After any successful auth, dispatches loginSuccess → user stored in Redux + localStorage

import { useState, useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useSearchParams } from "react-router-dom";
import { signInWithPopup } from "firebase/auth";
import { auth, googleProvider } from "../features/auth/firebase";
import { loginSuccess } from "../features/auth/authSlice";

const API = "http://localhost:5000/api/auth";

// ─── Icons ────────────────────────────────────────────────────────────────────
const UserIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="w-5 h-5">
    <circle cx="12" cy="8" r="4" /><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
  </svg>
);
const MailIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="w-5 h-5">
    <rect x="2" y="4" width="20" height="16" rx="2" /><path d="m2 7 10 7 10-7" />
  </svg>
);
const LockIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="w-5 h-5">
    <rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" />
  </svg>
);
const EyeIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="w-5 h-5">
    <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" /><circle cx="12" cy="12" r="3" />
  </svg>
);
const EyeOffIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="w-5 h-5">
    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
    <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
    <line x1="1" y1="1" x2="23" y2="23" />
  </svg>
);
const GoogleIcon = () => (
  <svg viewBox="0 0 24 24" className="w-5 h-5" fill="currentColor">
    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
  </svg>
);

// ─── Field ────────────────────────────────────────────────────────────────────
function Field({ label, type = "text", icon, value, onChange }) {
  const [show, setShow] = useState(false);
  const isPassword = type === "password";
  return (
    <div className="relative group">
      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-orange-500 transition-colors pointer-events-none">
        {icon}
      </span>
      <input
        type={isPassword && show ? "text" : type}
        placeholder={label}
        value={value}
        onChange={onChange}
        className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-11 pr-11 py-3 text-sm text-slate-700 placeholder-slate-400 outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100 transition-all duration-200"
      />
      {isPassword && (
        <button
          type="button"
          onClick={() => setShow(s => !s)}
          className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-orange-500 transition-colors"
        >
          {show ? <EyeOffIcon /> : <EyeIcon />}
        </button>
      )}
    </div>
  );
}

function Divider({ text }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12, margin: "16px 0" }}>
      <div style={{ height: 1, flex: 1, background: "#e2e8f0" }} />
      <span style={{ fontSize: 11, color: "#94a3b8", whiteSpace: "nowrap" }}>{text}</span>
      <div style={{ height: 1, flex: 1, background: "#e2e8f0" }} />
    </div>
  );
}

function ErrorBox({ msg }) {
  if (!msg) return null;
  return (
    <div style={{ margin: "10px 0", padding: "10px 12px", borderRadius: 10, background: "#fef2f2", border: "1px solid #fecaca", fontSize: 12, color: "#dc2626", display: "flex", gap: 8, alignItems: "flex-start" }}>
      <span>⚠</span><span>{msg}</span>
    </div>
  );
}

function GradBtn({ onClick, disabled, loading, label, loadingLabel }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      style={{
        width: "100%", padding: "13px", borderRadius: 12, border: "none",
        background: disabled ? "#fdba74" : "linear-gradient(135deg,#f97316,#a855f7)",
        color: "#fff", fontSize: 14, fontWeight: 700,
        cursor: disabled ? "not-allowed" : "pointer",
        boxShadow: disabled ? "none" : "0 4px 20px rgba(249,115,22,0.35)",
        display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
      }}
    >
      {loading && (
        <span style={{ width: 16, height: 16, border: "2px solid rgba(255,255,255,0.4)", borderTopColor: "#fff", borderRadius: "50%", animation: "spin 0.7s linear infinite", display: "inline-block" }} />
      )}
      {loading ? loadingLabel : label}
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </button>
  );
}

// ─── Main ─────────────────────────────────────────────────────────────────────
export default function AuthPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // If already logged in, skip to home immediately
  const user = useSelector(s => s.auth.user);
  useEffect(() => {
    if (user) navigate("/", { replace: true });
  }, [user, navigate]);

  const [isActive, setIsActive] = useState(searchParams.get("mode") === "register");
  const [loginData,    setLoginData]    = useState({ email: "", password: "" });
  const [registerData, setRegisterData] = useState({ name: "", email: "", password: "" });

  const [loginLoading,    setLoginLoading]    = useState(false);
  const [registerLoading, setRegisterLoading] = useState(false);
  const [googleLoading,   setGoogleLoading]   = useState(false);

  const [loginError,      setLoginError]      = useState("");
  const [registerError,   setRegisterError]   = useState("");
  const [registerSuccess, setRegisterSuccess] = useState(false);

  // Ref guards prevent double-fire when React StrictMode double-invokes effects
  const loginLock    = useRef(false);
  const registerLock = useRef(false);

  // ── Google Sign-In ─────────────────────────────────────────────────────────
  // Step 1: Firebase popup verifies the Google account
  // Step 2: POST /api/auth/google → backend creates/finds user, returns JWT
  // Step 3: dispatch loginSuccess → stored in Redux + localStorage
  const handleGoogleLogin = async () => {
    if (googleLoading) return;
    setGoogleLoading(true);
    setLoginError(""); setRegisterError("");
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const { displayName, email, uid, photoURL } = result.user;

      const res  = await fetch(`${API}/google`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: displayName, email, uid, photoURL }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Google login failed");

      // data shape: { _id, name, email, isAdmin, photoURL, token }
      dispatch(loginSuccess(data));
      navigate("/", { replace: true });
    } catch (err) {
      const msg = err.code === "auth/popup-closed-by-user"
        ? "Sign-in cancelled. Please try again."
        : err.message;
      isActive ? setRegisterError(msg) : setLoginError(msg);
    } finally { setGoogleLoading(false); }
  };

  // ── Email / Password Login ─────────────────────────────────────────────────
  // Calls your Express backend — NOT Firebase email/password
  const handleLogin = async () => {
    if (loginLock.current) return;
    loginLock.current = true;
    setLoginError("");

    if (!loginData.email || !loginData.password) {
      setLoginError("Please fill in all fields.");
      loginLock.current = false;
      return;
    }

    setLoginLoading(true);
    try {
      const res  = await fetch(`${API}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(loginData),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Login failed");

      // data shape: { _id, name, email, isAdmin, photoURL, token }
      dispatch(loginSuccess(data));
      navigate("/", { replace: true });
    } catch (err) {
      setLoginError(err.message);
    } finally {
      setLoginLoading(false);
      loginLock.current = false;
    }
  };

  // ── Email / Password Register ──────────────────────────────────────────────
  // Calls your Express backend — NOT Firebase createUserWithEmailAndPassword
  const handleRegister = async () => {
    if (registerLock.current) return;
    registerLock.current = true;
    setRegisterError(""); setRegisterSuccess(false);

    if (!registerData.name || !registerData.email || !registerData.password) {
      setRegisterError("Please fill in all fields.");
      registerLock.current = false;
      return;
    }
    if (registerData.password.length < 6) {
      setRegisterError("Password must be at least 6 characters.");
      registerLock.current = false;
      return;
    }

    setRegisterLoading(true);
    try {
      const res  = await fetch(`${API}/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(registerData),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Registration failed");

      // Auto-login: backend returns token on register too
      dispatch(loginSuccess(data));
      setRegisterSuccess(true);
      setTimeout(() => navigate("/", { replace: true }), 1000);
    } catch (err) {
      setRegisterError(err.message);
    } finally {
      setRegisterLoading(false);
      registerLock.current = false;
    }
  };

  const SLIDE = "0.75s cubic-bezier(0.77,0,0.18,1)";

  const GoogleBtn = () => (
    <button
      type="button"
      onClick={handleGoogleLogin}
      disabled={googleLoading}
      style={{
        width: "100%", display: "flex", alignItems: "center", justifyContent: "center",
        gap: 12, padding: "12px", borderRadius: 12, border: "1px solid #e2e8f0",
        background: "#fff", color: "#374151", fontSize: 14, fontWeight: 600,
        cursor: googleLoading ? "not-allowed" : "pointer",
        boxShadow: "0 2px 8px rgba(0,0,0,0.06)", transition: "background 0.2s",
      }}
      onMouseEnter={e => { if (!googleLoading) e.currentTarget.style.background = "#f8fafc"; }}
      onMouseLeave={e => { e.currentTarget.style.background = "#fff"; }}
    >
      {googleLoading
        ? <span style={{ width: 20, height: 20, border: "2px solid #e2e8f0", borderTopColor: "#f97316", borderRadius: "50%", animation: "spin 0.7s linear infinite", display: "inline-block" }} />
        : <GoogleIcon />}
      {googleLoading ? "Connecting…" : "Continue with Google"}
    </button>
  );

  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: 16, background: "linear-gradient(135deg,#fff7ed 0%,#fdf4ff 50%,#eff6ff 100%)" }}>
      <div style={{ position: "relative", width: "100%", maxWidth: 900, minHeight: 600, background: "#fff", borderRadius: 24, overflow: "hidden", boxShadow: "0 30px 80px rgba(249,115,22,0.12), 0 8px 24px rgba(0,0,0,0.07)" }}>

        {/* ── Sliding gradient panel ── */}
        <div style={{
          position: "absolute", top: 0, bottom: 0, width: "50%",
          left: isActive ? "50%" : "0%",
          transition: `left ${SLIDE}`, zIndex: 20,
          background: "linear-gradient(160deg,#f97316 0%,#ec4899 55%,#a855f7 100%)",
          borderRadius: isActive ? "0 24px 24px 0" : "24px 0 0 24px",
          display: "flex", flexDirection: "column", justifyContent: "center",
          alignItems: "center", textAlign: "center", padding: "48px 36px", overflow: "hidden",
        }}>
          <div style={{ position: "absolute", width: 200, height: 200, borderRadius: "50%", background: "rgba(255,255,255,0.08)", top: -50, right: -50 }} />
          <div style={{ position: "absolute", width: 130, height: 130, borderRadius: "50%", background: "rgba(255,255,255,0.05)", bottom: -40, left: -40 }} />

          {/* Hello, Welcome */}
          <div style={{ position: "absolute", opacity: isActive ? 0 : 1, transform: isActive ? "translateY(12px)" : "translateY(0)", transition: "opacity 0.35s ease, transform 0.35s ease", pointerEvents: isActive ? "none" : "auto", display: "flex", flexDirection: "column", alignItems: "center", padding: "0 20px" }}>
            <div style={{ width: 64, height: 64, borderRadius: "50%", background: "rgba(255,255,255,0.2)", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 20 }}>
              <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth={1.5} style={{ width: 32, height: 32 }}>
                <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" />
                <line x1="19" y1="8" x2="19" y2="14" /><line x1="22" y1="11" x2="16" y2="11" />
              </svg>
            </div>
            <h2 style={{ fontSize: 26, fontWeight: 800, color: "#fff", marginBottom: 10 }}>Hello, Welcome!</h2>
            <p style={{ color: "rgba(255,255,255,0.85)", fontSize: 14, lineHeight: 1.7, marginBottom: 32 }}>Don't have an account yet?<br />Register and start shopping today.</p>
            <button type="button" onClick={() => setIsActive(true)}
              style={{ padding: "10px 32px", borderRadius: 12, border: "2px solid #fff", background: "transparent", color: "#fff", fontSize: 14, fontWeight: 700, cursor: "pointer" }}
              onMouseEnter={e => { e.target.style.background = "#fff"; e.target.style.color = "#f97316"; }}
              onMouseLeave={e => { e.target.style.background = "transparent"; e.target.style.color = "#fff"; }}>
              Register
            </button>
          </div>

          {/* Welcome Back */}
          <div style={{ position: "absolute", opacity: isActive ? 1 : 0, transform: isActive ? "translateY(0)" : "translateY(12px)", transition: "opacity 0.35s ease 0.35s, transform 0.35s ease 0.35s", pointerEvents: isActive ? "auto" : "none", display: "flex", flexDirection: "column", alignItems: "center", padding: "0 20px" }}>
            <div style={{ width: 64, height: 64, borderRadius: "50%", background: "rgba(255,255,255,0.2)", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 20 }}>
              <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth={1.5} style={{ width: 32, height: 32 }}>
                <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
                <polyline points="10 17 15 12 10 7" /><line x1="15" y1="12" x2="3" y2="12" />
              </svg>
            </div>
            <h2 style={{ fontSize: 26, fontWeight: 800, color: "#fff", marginBottom: 10 }}>Welcome Back!</h2>
            <p style={{ color: "rgba(255,255,255,0.85)", fontSize: 14, lineHeight: 1.7, marginBottom: 32 }}>Already have an account?<br />Sign in to continue shopping.</p>
            <button type="button" onClick={() => setIsActive(false)}
              style={{ padding: "10px 32px", borderRadius: 12, border: "2px solid #fff", background: "transparent", color: "#fff", fontSize: 14, fontWeight: 700, cursor: "pointer" }}
              onMouseEnter={e => { e.target.style.background = "#fff"; e.target.style.color = "#f97316"; }}
              onMouseLeave={e => { e.target.style.background = "transparent"; e.target.style.color = "#fff"; }}>
              Sign In
            </button>
          </div>
        </div>

        {/* ── LOGIN FORM (right half, always at left:50%) ── */}
        <div style={{ position: "absolute", top: 0, bottom: 0, width: "50%", left: "50%", zIndex: isActive ? 1 : 10, padding: "44px 44px", display: "flex", alignItems: "center", opacity: isActive ? 0 : 1, transition: `opacity 0.3s ease ${isActive ? "0s" : "0.4s"}`, pointerEvents: isActive ? "none" : "auto", overflowY: "auto" }}>
          <div style={{ width: "100%" }}>
            <p style={{ fontSize: 11, fontWeight: 800, letterSpacing: "0.12em", color: "#f97316", textTransform: "uppercase", marginBottom: 4 }}>Welcome back</p>
            <h2 style={{ fontSize: 28, fontWeight: 800, color: "#1c1917", marginBottom: 22 }}>Sign in</h2>
            <GoogleBtn />
            <Divider text="or sign in with email" />
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <Field label="Email address" type="email" icon={<MailIcon />}
                value={loginData.email} onChange={e => setLoginData({ ...loginData, email: e.target.value })} />
              <Field label="Password" type="password" icon={<LockIcon />}
                value={loginData.password} onChange={e => setLoginData({ ...loginData, password: e.target.value })} />
            </div>
            <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 8, marginBottom: 6 }}>
              <a href="#" style={{ fontSize: 12, color: "#f97316", fontWeight: 600, textDecoration: "none" }}>Forgot password?</a>
            </div>
            <ErrorBox msg={loginError} />
            <GradBtn onClick={handleLogin} disabled={loginLoading} loading={loginLoading}
              label="Sign In" loadingLabel="Signing in…" />
            <p style={{ marginTop: 18, textAlign: "center", fontSize: 12, color: "#64748b" }}>
              No account?{" "}
              <button type="button" onClick={() => setIsActive(true)} style={{ color: "#f97316", fontWeight: 700, background: "none", border: "none", cursor: "pointer" }}>Register</button>
            </p>
          </div>
        </div>

        {/* ── REGISTER FORM (left half, always at left:0%) ── */}
        <div style={{ position: "absolute", top: 0, bottom: 0, width: "50%", left: "0%", zIndex: isActive ? 10 : 1, padding: "44px 44px", display: "flex", alignItems: "center", opacity: isActive ? 1 : 0, transition: `opacity 0.3s ease ${isActive ? "0.4s" : "0s"}`, pointerEvents: isActive ? "auto" : "none", overflowY: "auto" }}>
          <div style={{ width: "100%" }}>
            <p style={{ fontSize: 11, fontWeight: 800, letterSpacing: "0.12em", color: "#f97316", textTransform: "uppercase", marginBottom: 4 }}>Get started</p>
            <h2 style={{ fontSize: 28, fontWeight: 800, color: "#1c1917", marginBottom: 22 }}>Create account</h2>
            <GoogleBtn />
            <Divider text="or register with email" />
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <Field label="Full name" type="text" icon={<UserIcon />}
                value={registerData.name} onChange={e => setRegisterData({ ...registerData, name: e.target.value })} />
              <Field label="Email address" type="email" icon={<MailIcon />}
                value={registerData.email} onChange={e => setRegisterData({ ...registerData, email: e.target.value })} />
              <Field label="Password (min 6 chars)" type="password" icon={<LockIcon />}
                value={registerData.password} onChange={e => setRegisterData({ ...registerData, password: e.target.value })} />
            </div>
            <ErrorBox msg={registerError} />
            {registerSuccess && (
              <div style={{ margin: "10px 0", padding: "8px 12px", borderRadius: 10, background: "#f0fdf4", border: "1px solid #bbf7d0", fontSize: 12, color: "#16a34a" }}>
                ✓ Account created! Taking you home…
              </div>
            )}
            <div style={{ marginTop: 16 }}>
              <GradBtn onClick={handleRegister} disabled={registerLoading} loading={registerLoading}
                label="Create Account" loadingLabel="Creating account…" />
            </div>
            <p style={{ marginTop: 18, textAlign: "center", fontSize: 12, color: "#64748b" }}>
              Have an account?{" "}
              <button type="button" onClick={() => setIsActive(false)} style={{ color: "#f97316", fontWeight: 700, background: "none", border: "none", cursor: "pointer" }}>Sign in</button>
            </p>
          </div>
        </div>

      </div>
    </div>
  );
}