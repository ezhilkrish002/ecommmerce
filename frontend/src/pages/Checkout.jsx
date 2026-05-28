// src/pages/Checkout.jsx
//
// Flow:
//   Step 1 → Delivery address
//   Step 2 → Payment method
//   Step 3 → Review & confirm
//   On confirm → POST /api/orders with { items: [{ productId, quantity }] }
//   Success → animated confirmation screen → clear cart → redirect to /orders

import { useState, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { clearCart } from "../features/slice/cartSlice";

const API = "http://localhost:5000/api";

// ─── Helpers ──────────────────────────────────────────────────────────────────
const DELIVERY_FEE = 49;
const FREE_DELIVERY_THRESHOLD = 499;

function gradText(text) {
  return (
    <span style={{
      background: "linear-gradient(90deg,#f97316,#ec4899,#a855f7)",
      WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text",
    }}>{text}</span>
  );
}

// ─── Step indicator ────────────────────────────────────────────────────────────
function StepBar({ current }) {
  const steps = ["Delivery", "Payment", "Review"];
  return (
    <div className="flex items-center justify-center gap-0 mb-8">
      {steps.map((label, i) => {
        const idx   = i + 1;
        const done  = idx < current;
        const active = idx === current;
        return (
          <div key={label} className="flex items-center">
            <div className="flex flex-col items-center">
              <div
                className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold transition-all duration-300"
                style={{
                  background: done
                    ? "linear-gradient(135deg,#f97316,#a855f7)"
                    : active
                    ? "linear-gradient(135deg,#f97316,#a855f7)"
                    : "#f1f5f9",
                  color: done || active ? "#fff" : "#94a3b8",
                  boxShadow: active ? "0 4px 14px rgba(249,115,22,0.4)" : "none",
                  transform: active ? "scale(1.12)" : "scale(1)",
                }}
              >
                {done ? (
                  <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth={2.5} className="w-4 h-4">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                ) : idx}
              </div>
              <span className="text-xs font-semibold mt-1.5"
                style={{ color: active ? "#f97316" : done ? "#a855f7" : "#94a3b8" }}>
                {label}
              </span>
            </div>
            {i < steps.length - 1 && (
              <div className="w-16 sm:w-24 h-0.5 mx-2 mb-5 transition-all duration-500 rounded-full"
                style={{ background: done ? "linear-gradient(90deg,#f97316,#a855f7)" : "#e2e8f0" }} />
            )}
          </div>
        );
      })}
    </div>
  );
}

// ─── Section card wrapper ──────────────────────────────────────────────────────
function Card({ children, className = "" }) {
  return (
    <div className={`bg-white rounded-2xl p-6 ${className}`}
      style={{ boxShadow: "0 2px 20px rgba(249,115,22,0.07), 0 1px 4px rgba(0,0,0,0.04)" }}>
      {children}
    </div>
  );
}

// ─── Input field ───────────────────────────────────────────────────────────────
function Field({ label, required, error, children }) {
  return (
    <div>
      <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
        {label}{required && <span className="text-orange-400 ml-0.5">*</span>}
      </label>
      {children}
      {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
    </div>
  );
}

function Input({ value, onChange, placeholder, type = "text", error, maxLength }) {
  return (
    <input
      type={type}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      maxLength={maxLength}
      className="w-full bg-slate-50 border rounded-xl px-4 py-2.5 text-sm text-slate-700 outline-none transition-all"
      style={{ borderColor: error ? "#fca5a5" : "#e2e8f0" }}
      onFocus={e => { e.target.style.borderColor = "#f97316"; e.target.style.boxShadow = "0 0 0 3px rgba(249,115,22,0.12)"; }}
      onBlur={e => { e.target.style.borderColor = error ? "#fca5a5" : "#e2e8f0"; e.target.style.boxShadow = "none"; }}
    />
  );
}

// ─── Payment method card ────────────────────────────────────────────────────────
function PayCard({ id, selected, onSelect, icon, title, subtitle }) {
  const active = selected === id;
  return (
    <button type="button" onClick={() => onSelect(id)}
      className="w-full flex items-center gap-4 p-4 rounded-2xl border-2 text-left transition-all duration-200"
      style={{
        borderColor: active ? "#f97316" : "#e2e8f0",
        background: active ? "linear-gradient(135deg,rgba(249,115,22,0.04),rgba(168,85,247,0.04))" : "#fff",
        boxShadow: active ? "0 2px 16px rgba(249,115,22,0.15)" : "none",
      }}>
      <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 text-xl"
        style={{ background: active ? "linear-gradient(135deg,rgba(249,115,22,0.12),rgba(168,85,247,0.12))" : "#f8fafc" }}>
        {icon}
      </div>
      <div className="flex-1">
        <p className="text-sm font-bold text-slate-800">{title}</p>
        <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>
      </div>
      <div className="w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-all"
        style={{ borderColor: active ? "#f97316" : "#cbd5e1" }}>
        {active && <div className="w-2.5 h-2.5 rounded-full" style={{ background: "#f97316" }} />}
      </div>
    </button>
  );
}

// ─── Order Success Screen ───────────────────────────────────────────────────────
function SuccessScreen({ orderId, total }) {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen flex items-center justify-center px-4"
      style={{ background: "linear-gradient(135deg,#fff7ed 0%,#fdf4ff 60%,#eff6ff 100%)" }}>
      <div className="max-w-md w-full text-center">
        {/* Animated checkmark */}
        <div className="relative w-32 h-32 mx-auto mb-8">
          <div className="absolute inset-0 rounded-full animate-ping opacity-20"
            style={{ background: "linear-gradient(135deg,#f97316,#a855f7)", animationDuration: "2s" }} />
          <div className="relative w-32 h-32 rounded-full flex items-center justify-center"
            style={{ background: "linear-gradient(135deg,#f97316,#ec4899,#a855f7)", boxShadow: "0 8px 32px rgba(249,115,22,0.4)" }}>
            <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth={2.5} className="w-14 h-14"
              style={{ animation: "drawCheck 0.5s ease 0.3s both" }}>
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </div>
        </div>

        <h1 className="text-3xl font-black text-slate-800 mb-2">Order placed!</h1>
        <p className="text-slate-500 mb-1">Thank you for shopping with</p>
        <p className="text-2xl font-black mb-6" style={{
          background: "linear-gradient(90deg,#f97316,#a855f7)",
          WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text"
        }}>KRISH</p>

        <div className="bg-white rounded-2xl p-5 mb-6 text-left"
          style={{ boxShadow: "0 4px 24px rgba(249,115,22,0.1)" }}>
          <div className="flex justify-between items-center mb-3">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Order ID</p>
            <p className="text-sm font-bold text-slate-800 font-mono">#{orderId?.slice(-8).toUpperCase()}</p>
          </div>
          <div className="flex justify-between items-center mb-3">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Amount paid</p>
            <p className="text-sm font-bold" style={{
              background: "linear-gradient(90deg,#f97316,#a855f7)",
              WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text"
            }}>₹{total.toFixed(2)}</p>
          </div>
          <div className="flex justify-between items-center">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Estimated delivery</p>
            <p className="text-sm font-semibold text-slate-700">3–5 business days</p>
          </div>
        </div>

        <div className="flex gap-3">
          <button onClick={() => navigate("/orders")}
            className="flex-1 py-3 rounded-xl border-2 border-slate-200 text-slate-600 text-sm font-bold hover:bg-slate-50 transition-all">
            Track order
          </button>
          <button onClick={() => navigate("/")}
            className="flex-1 py-3 rounded-xl text-white text-sm font-bold transition-all active:scale-95"
            style={{ background: "linear-gradient(135deg,#f97316,#a855f7)", boxShadow: "0 4px 16px rgba(249,115,22,0.35)" }}>
            Continue shopping
          </button>
        </div>
      </div>

      <style>{`
        @keyframes drawCheck {
          from { stroke-dasharray: 100; stroke-dashoffset: 100; }
          to   { stroke-dasharray: 100; stroke-dashoffset: 0; }
        }
      `}</style>
    </div>
  );
}

// ─── MAIN CHECKOUT PAGE ─────────────────────────────────────────────────────────
export default function Checkout() {
  const dispatch  = useDispatch();
  const navigate  = useNavigate();
  const cart      = useSelector(s => s.cart.items);
  const user      = useSelector(s => s.auth.user);
  const token     = useSelector(s => s.auth.token);

  const [step, setStep]       = useState(1);
  const [placing, setPlacing] = useState(false);
  const [success, setSuccess] = useState(null); // { orderId, total }
  const [apiError, setApiError] = useState("");

  // ── Step 1: Address ──────────────────────────────────────────────────────────
  const [addr, setAddr] = useState({
    fullName: user?.name || "",
    phone: user?.phone || "",
    pincode: "",
    address: "",
    city: user?.city || "",
    state: "",
  });
  const [addrErrors, setAddrErrors] = useState({});

  // ── Step 2: Payment ──────────────────────────────────────────────────────────
  const [payMethod, setPayMethod] = useState("cod");
  const [card, setCard] = useState({ number: "", expiry: "", cvv: "", name: "" });
  const [cardErrors, setCardErrors] = useState({});
  const [upiId, setUpiId] = useState("");
  const [upiError, setUpiError] = useState("");

  // ── Totals ───────────────────────────────────────────────────────────────────
  const subtotal  = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const delivery  = subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE;
  const grandTotal = subtotal + delivery;

  // ── Redirect if cart empty ───────────────────────────────────────────────────
  if (cart.length === 0 && !success) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4"
        style={{ background: "linear-gradient(135deg,#fff7ed 0%,#fdf4ff 60%,#eff6ff 100%)" }}>
        <div className="text-center">
          <p className="text-6xl mb-4">🛒</p>
          <h2 className="text-xl font-bold text-slate-700 mb-2">Your cart is empty</h2>
          <p className="text-slate-400 text-sm mb-6">Add some products before checking out.</p>
          <button onClick={() => navigate("/")}
            className="px-6 py-3 rounded-xl text-white font-bold text-sm transition-all active:scale-95"
            style={{ background: "linear-gradient(135deg,#f97316,#a855f7)", boxShadow: "0 4px 16px rgba(249,115,22,0.3)" }}>
            Go back to shop
          </button>
        </div>
      </div>
    );
  }

  if (success) return <SuccessScreen orderId={success.orderId} total={success.total} />;

  // ── Validation ───────────────────────────────────────────────────────────────
  const validateAddr = () => {
    const e = {};
    if (!addr.fullName.trim())   e.fullName = "Full name is required";
    if (!addr.phone.match(/^\d{10}$/)) e.phone = "Enter a valid 10-digit phone number";
    if (!addr.pincode.match(/^\d{6}$/)) e.pincode = "Enter a valid 6-digit pincode";
    if (!addr.address.trim())    e.address = "Address is required";
    if (!addr.city.trim())       e.city = "City is required";
    if (!addr.state.trim())      e.state = "State is required";
    setAddrErrors(e);
    return Object.keys(e).length === 0;
  };

  const validatePayment = () => {
    if (payMethod === "cod") return true;
    if (payMethod === "upi") {
      if (!upiId.match(/^[\w.-]+@[\w]+$/)) {
        setUpiError("Enter a valid UPI ID (e.g. name@upi)");
        return false;
      }
      setUpiError("");
      return true;
    }
    if (payMethod === "card") {
      const e = {};
      if (!card.name.trim())                  e.name = "Cardholder name required";
      if (!card.number.replace(/\s/g,"").match(/^\d{16}$/)) e.number = "Enter a valid 16-digit card number";
      if (!card.expiry.match(/^(0[1-9]|1[0-2])\/\d{2}$/)) e.expiry = "Enter expiry as MM/YY";
      if (!card.cvv.match(/^\d{3,4}$/))       e.cvv = "Enter valid CVV";
      setCardErrors(e);
      return Object.keys(e).length === 0;
    }
    return true;
  };

  // ── Place order ───────────────────────────────────────────────────────────────
  const placeOrder = async () => {
    setApiError("");
    setPlacing(true);
    try {
      const body = {
        items: cart.map(i => ({ productId: i._id, quantity: i.qty })),
      };
      const headers = { "Content-Type": "application/json" };
      if (token) headers["Authorization"] = `Bearer ${token}`;

      const res  = await fetch(`${API}/orders`, {
        method: "POST", headers, body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to place order");

      dispatch(clearCart());
      setSuccess({ orderId: data._id, total: grandTotal });
    } catch (err) {
      setApiError(err.message);
    } finally {
      setPlacing(false);
    }
  };

  // ── Card number formatter ────────────────────────────────────────────────────
  const formatCardNumber = (val) => {
    const digits = val.replace(/\D/g, "").slice(0, 16);
    return digits.replace(/(.{4})/g, "$1 ").trim();
  };

  const formatExpiry = (val) => {
    const digits = val.replace(/\D/g, "").slice(0, 4);
    if (digits.length >= 3) return digits.slice(0,2) + "/" + digits.slice(2);
    return digits;
  };

  // ────────────────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen" style={{ background: "linear-gradient(135deg,#fff7ed 0%,#fdf4ff 60%,#eff6ff 100%)" }}>

      {/* ── Top bar ── */}
      <div className="sticky top-0 z-20 bg-white/80 backdrop-blur border-b border-slate-100 px-4 sm:px-8 h-14 flex items-center gap-3"
        style={{ boxShadow: "0 1px 12px rgba(0,0,0,0.04)" }}>
        <button onClick={() => step > 1 ? setStep(s => s - 1) : navigate("/")}
          className="flex items-center gap-1.5 text-slate-500 hover:text-slate-800 transition-colors text-sm font-medium">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-4 h-4">
            <polyline points="15 18 9 12 15 6" />
          </svg>
          {step > 1 ? "Back" : "Shop"}
        </button>
        <div className="h-4 w-px bg-slate-200" />
        <h1 className="text-sm font-black"
          style={{ background: "linear-gradient(90deg,#f97316,#a855f7)", WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent", backgroundClip:"text" }}>
          KRISH
        </h1>
        <span className="text-slate-300 text-sm">/ Checkout</span>
        <div className="ml-auto flex items-center gap-1 text-xs text-slate-400">
          <svg viewBox="0 0 24 24" fill="none" stroke="#22c55e" strokeWidth={2} className="w-3.5 h-3.5">
            <rect x="3" y="11" width="18" height="11" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" />
          </svg>
          Secure checkout
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        <StepBar current={step} />

        <div className="flex flex-col lg:flex-row gap-6">

          {/* ── LEFT: form area ── */}
          <div className="flex-1 space-y-5">

            {/* ════ STEP 1: DELIVERY ADDRESS ════ */}
            {step === 1 && (
              <div style={{ animation: "fadeUp 0.3s ease" }}>
                <Card>
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-9 h-9 rounded-xl flex items-center justify-center"
                      style={{ background: "linear-gradient(135deg,rgba(249,115,22,0.1),rgba(168,85,247,0.1))" }}>
                      <svg viewBox="0 0 24 24" fill="none" stroke="#f97316" strokeWidth={2} className="w-4 h-4">
                        <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" />
                      </svg>
                    </div>
                    <div>
                      <h2 className="font-bold text-slate-800">Delivery address</h2>
                      <p className="text-xs text-slate-400">Where should we deliver your order?</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Field label="Full name" required error={addrErrors.fullName}>
                      <Input value={addr.fullName} onChange={e => setAddr(a => ({...a, fullName: e.target.value}))}
                        placeholder="Krish Kumar" error={addrErrors.fullName} />
                    </Field>
                    <Field label="Phone number" required error={addrErrors.phone}>
                      <Input value={addr.phone} onChange={e => setAddr(a => ({...a, phone: e.target.value.replace(/\D/,"")}))}
                        placeholder="9876543210" type="tel" maxLength={10} error={addrErrors.phone} />
                    </Field>
                    <Field label="Address (House / Street)" required error={addrErrors.address} className="sm:col-span-2">
                      <Input value={addr.address} onChange={e => setAddr(a => ({...a, address: e.target.value}))}
                        placeholder="123, MG Road, Near Bus Stand" error={addrErrors.address} />
                    </Field>
                    <Field label="City" required error={addrErrors.city}>
                      <Input value={addr.city} onChange={e => setAddr(a => ({...a, city: e.target.value}))}
                        placeholder="Chennai" error={addrErrors.city} />
                    </Field>
                    <Field label="State" required error={addrErrors.state}>
                      <Input value={addr.state} onChange={e => setAddr(a => ({...a, state: e.target.value}))}
                        placeholder="Tamil Nadu" error={addrErrors.state} />
                    </Field>
                    <Field label="Pincode" required error={addrErrors.pincode}>
                      <Input value={addr.pincode} onChange={e => setAddr(a => ({...a, pincode: e.target.value.replace(/\D/,"")}))}
                        placeholder="600001" maxLength={6} error={addrErrors.pincode} />
                    </Field>
                  </div>
                </Card>
              </div>
            )}

            {/* ════ STEP 2: PAYMENT ════ */}
            {step === 2 && (
              <div style={{ animation: "fadeUp 0.3s ease" }}>
                <Card>
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-9 h-9 rounded-xl flex items-center justify-center"
                      style={{ background: "linear-gradient(135deg,rgba(249,115,22,0.1),rgba(168,85,247,0.1))" }}>
                      <svg viewBox="0 0 24 24" fill="none" stroke="#f97316" strokeWidth={2} className="w-4 h-4">
                        <rect x="1" y="4" width="22" height="16" rx="2" /><line x1="1" y1="10" x2="23" y2="10" />
                      </svg>
                    </div>
                    <div>
                      <h2 className="font-bold text-slate-800">Payment method</h2>
                      <p className="text-xs text-slate-400">Choose how you want to pay</p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <PayCard id="cod" selected={payMethod} onSelect={setPayMethod}
                      icon="💵" title="Cash on Delivery"
                      subtitle="Pay when your order arrives at your doorstep" />
                    <PayCard id="upi" selected={payMethod} onSelect={setPayMethod}
                      icon="📱" title="UPI"
                      subtitle="Pay via Google Pay, PhonePe, Paytm or any UPI app" />
                    <PayCard id="card" selected={payMethod} onSelect={setPayMethod}
                      icon="💳" title="Credit / Debit Card"
                      subtitle="Visa, Mastercard, RuPay and more" />
                  </div>

                  {/* UPI input */}
                  {payMethod === "upi" && (
                    <div className="mt-5 pt-5 border-t border-slate-100" style={{ animation: "fadeUp 0.2s ease" }}>
                      <Field label="UPI ID" required error={upiError}>
                        <Input value={upiId} onChange={e => setUpiId(e.target.value)}
                          placeholder="yourname@upi" error={upiError} />
                      </Field>
                      <div className="flex gap-3 mt-4 flex-wrap">
                        {["GPay", "PhonePe", "Paytm", "BHIM"].map(app => (
                          <div key={app} className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-500 bg-slate-50">
                            {app}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Card inputs */}
                  {payMethod === "card" && (
                    <div className="mt-5 pt-5 border-t border-slate-100 space-y-4" style={{ animation: "fadeUp 0.2s ease" }}>
                      <Field label="Card number" required error={cardErrors.number}>
                        <Input value={card.number}
                          onChange={e => setCard(c => ({...c, number: formatCardNumber(e.target.value)}))}
                          placeholder="1234 5678 9012 3456" maxLength={19} error={cardErrors.number} />
                      </Field>
                      <Field label="Cardholder name" required error={cardErrors.name}>
                        <Input value={card.name} onChange={e => setCard(c => ({...c, name: e.target.value}))}
                          placeholder="KRISH KUMAR" error={cardErrors.name} />
                      </Field>
                      <div className="grid grid-cols-2 gap-4">
                        <Field label="Expiry (MM/YY)" required error={cardErrors.expiry}>
                          <Input value={card.expiry}
                            onChange={e => setCard(c => ({...c, expiry: formatExpiry(e.target.value)}))}
                            placeholder="12/27" maxLength={5} error={cardErrors.expiry} />
                        </Field>
                        <Field label="CVV" required error={cardErrors.cvv}>
                          <Input value={card.cvv} onChange={e => setCard(c => ({...c, cvv: e.target.value.replace(/\D/,"").slice(0,4)}))}
                            placeholder="•••" type="password" maxLength={4} error={cardErrors.cvv} />
                        </Field>
                      </div>
                      <p className="text-xs text-slate-400 flex items-center gap-1.5">
                        <svg viewBox="0 0 24 24" fill="none" stroke="#22c55e" strokeWidth={2} className="w-3.5 h-3.5 shrink-0">
                          <rect x="3" y="11" width="18" height="11" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" />
                        </svg>
                        Your card details are encrypted and never stored.
                      </p>
                    </div>
                  )}
                </Card>
              </div>
            )}

            {/* ════ STEP 3: REVIEW ════ */}
            {step === 3 && (
              <div style={{ animation: "fadeUp 0.3s ease" }} className="space-y-4">
                {/* Delivery summary */}
                <Card>
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <span className="text-base">📍</span>
                      <h3 className="font-bold text-slate-800 text-sm">Delivering to</h3>
                    </div>
                    <button onClick={() => setStep(1)} className="text-xs font-semibold text-orange-500 hover:text-orange-600">Edit</button>
                  </div>
                  <div className="bg-slate-50 rounded-xl p-4">
                    <p className="font-bold text-slate-800 text-sm">{addr.fullName}</p>
                    <p className="text-sm text-slate-500 mt-1">{addr.address}</p>
                    <p className="text-sm text-slate-500">{addr.city}, {addr.state} — {addr.pincode}</p>
                    <p className="text-sm text-slate-500 mt-1">📞 {addr.phone}</p>
                  </div>
                </Card>

                {/* Payment summary */}
                <Card>
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <span className="text-base">💳</span>
                      <h3 className="font-bold text-slate-800 text-sm">Payment</h3>
                    </div>
                    <button onClick={() => setStep(2)} className="text-xs font-semibold text-orange-500 hover:text-orange-600">Edit</button>
                  </div>
                  <div className="bg-slate-50 rounded-xl p-4 flex items-center gap-3">
                    <span className="text-xl">
                      {payMethod === "cod" ? "💵" : payMethod === "upi" ? "📱" : "💳"}
                    </span>
                    <div>
                      <p className="text-sm font-bold text-slate-800">
                        {payMethod === "cod" ? "Cash on Delivery"
                          : payMethod === "upi" ? `UPI — ${upiId}`
                          : `Card ending ****${card.number.replace(/\s/g,"").slice(-4)}`}
                      </p>
                    </div>
                  </div>
                </Card>

                {/* Items summary */}
                <Card>
                  <h3 className="font-bold text-slate-800 text-sm mb-4">
                    Order items ({cart.reduce((s,i) => s + i.qty, 0)})
                  </h3>
                  <div className="space-y-3">
                    {cart.map(item => (
                      <div key={item._id} className="flex items-center gap-3">
                        <div className="w-14 h-14 rounded-xl bg-slate-50 flex items-center justify-center shrink-0">
                          <img src={item.image} className="w-12 h-12 object-contain" alt={item.title} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-slate-700 line-clamp-1">{item.title}</p>
                          <p className="text-xs text-slate-400 mt-0.5">Qty: {item.qty}</p>
                        </div>
                        <p className="text-sm font-bold text-slate-800 shrink-0">₹{(item.price * item.qty).toFixed(2)}</p>
                      </div>
                    ))}
                  </div>
                </Card>

                {apiError && (
                  <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-red-50 border border-red-100 text-red-600 text-sm">
                    <span>⚠</span> {apiError}
                  </div>
                )}
              </div>
            )}

            {/* ── Navigation buttons ── */}
            <div className="flex gap-3">
              {step > 1 && (
                <button onClick={() => setStep(s => s - 1)}
                  className="flex-1 py-3.5 rounded-2xl border-2 border-slate-200 text-slate-600 font-bold text-sm hover:bg-slate-50 transition-all">
                  Back
                </button>
              )}
              {step < 3 ? (
                <button
                  onClick={() => {
                    if (step === 1 && !validateAddr()) return;
                    if (step === 2 && !validatePayment()) return;
                    setStep(s => s + 1);
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  className="flex-1 py-3.5 rounded-2xl text-white font-bold text-sm flex items-center justify-center gap-2 transition-all active:scale-[0.98]"
                  style={{ background: "linear-gradient(135deg,#f97316,#ec4899,#a855f7)", boxShadow: "0 4px 20px rgba(249,115,22,0.35)" }}
                >
                  Continue
                  <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth={2.5} className="w-4 h-4">
                    <polyline points="9 18 15 12 9 6" />
                  </svg>
                </button>
              ) : (
                <button
                  onClick={placeOrder}
                  disabled={placing}
                  className="flex-1 py-3.5 rounded-2xl text-white font-bold text-sm flex items-center justify-center gap-2 transition-all active:scale-[0.98] disabled:opacity-70"
                  style={{ background: "linear-gradient(135deg,#f97316,#ec4899,#a855f7)", boxShadow: placing ? "none" : "0 4px 20px rgba(249,115,22,0.35)" }}
                >
                  {placing ? (
                    <>
                      <span className="w-4 h-4 rounded-full border-2 border-white/40 border-t-white animate-spin" />
                      Placing order…
                    </>
                  ) : (
                    <>
                      <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth={2} className="w-4 h-4">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                      Place order · ₹{grandTotal.toFixed(2)}
                    </>
                  )}
                </button>
              )}
            </div>
          </div>

          {/* ── RIGHT: Order summary (sticky) ── */}
          <div className="lg:w-80 shrink-0">
            <div className="sticky top-20">
              <Card>
                <h3 className="font-bold text-slate-800 mb-4">Order summary</h3>

                {/* Items */}
                <div className="space-y-3 mb-4 max-h-56 overflow-y-auto pr-1" style={{ scrollbarWidth: "thin", scrollbarColor: "#e2e8f0 transparent" }}>
                  {cart.map(item => (
                    <div key={item._id} className="flex items-center gap-3">
                      <div className="relative shrink-0">
                        <div className="w-12 h-12 rounded-xl bg-slate-50 flex items-center justify-center">
                          <img src={item.image} className="w-10 h-10 object-contain" alt={item.title} />
                        </div>
                        <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full text-white text-xs font-bold flex items-center justify-center"
                          style={{ background: "linear-gradient(135deg,#f97316,#a855f7)" }}>
                          {item.qty}
                        </span>
                      </div>
                      <p className="text-xs font-medium text-slate-600 flex-1 line-clamp-2">{item.title}</p>
                      <p className="text-xs font-bold text-slate-800 shrink-0">₹{(item.price * item.qty).toFixed(2)}</p>
                    </div>
                  ))}
                </div>

                <div className="border-t border-slate-100 pt-4 space-y-2">
                  <div className="flex justify-between text-sm text-slate-500">
                    <span>Subtotal</span>
                    <span>₹{subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-500">Delivery</span>
                    <span className={delivery === 0 ? "text-green-600 font-semibold" : "text-slate-500"}>
                      {delivery === 0 ? "FREE" : `₹${delivery}`}
                    </span>
                  </div>
                  {delivery === 0 && (
                    <p className="text-xs text-green-600 flex items-center gap-1">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-3 h-3">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                      You qualify for free delivery!
                    </p>
                  )}
                  {delivery > 0 && (
                    <p className="text-xs text-orange-500">
                      Add ₹{(FREE_DELIVERY_THRESHOLD - subtotal).toFixed(2)} for free delivery
                    </p>
                  )}

                  <div className="flex justify-between font-bold text-base pt-2 border-t border-slate-100">
                    <span className="text-slate-800">Total</span>
                    <span style={{
                      background: "linear-gradient(90deg,#f97316,#a855f7)",
                      WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text"
                    }}>₹{grandTotal.toFixed(2)}</span>
                  </div>
                </div>

                {/* Trust signals */}
                <div className="mt-5 pt-4 border-t border-slate-100 space-y-2">
                  {[
                    { icon: "🔒", text: "256-bit SSL encryption" },
                    { icon: "↩️", text: "Easy 7-day returns" },
                    { icon: "🚚", text: "Order tracked end-to-end" },
                  ].map(t => (
                    <div key={t.text} className="flex items-center gap-2 text-xs text-slate-400">
                      <span style={{ fontSize: 13 }}>{t.icon}</span> {t.text}
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          </div>

        </div>
      </div>

      <style>{`
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(10px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}