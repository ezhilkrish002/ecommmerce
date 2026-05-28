// src/Components/cart/CartSidebar.jsx
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { removeItem, updateQty, clearCart } from "../../features/slice/cartSlice";

export default function CartSidebar({ open, onClose }) {
  const dispatch  = useDispatch();
  const navigate  = useNavigate();
  const cart = useSelector(state => state.cart.items);
  const [show, setShow] = useState(open);

  useEffect(() => {
    if (open) {
      setShow(true);
    } else {
      setTimeout(() => setShow(false), 350);
    }
  }, [open]);

  if (!show) return null;

  const total    = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const itemCount = cart.reduce((s, i) => s + i.qty, 0);
  const savings  = cart.reduce((s, i) => s + (i.originalPrice ? (i.originalPrice - i.price) * i.qty : 0), 0);

  return (
    <>
      {/* ── Backdrop ── */}
      <div
        onClick={onClose}
        className={`fixed inset-0 z-40 transition-opacity duration-300 ${open ? "opacity-100" : "opacity-0"}`}
        style={{ background: "rgba(15,10,30,0.45)", backdropFilter: "blur(4px)" }}
      />

      {/* ── Drawer ── */}
      <div
        className={`fixed top-0 right-0 h-full z-50 flex flex-col transition-transform duration-350 ease-in-out ${open ? "translate-x-0" : "translate-x-full"}`}
        style={{
          width: 380,
          background: "#fff",
          boxShadow: "-8px 0 48px rgba(249,115,22,0.12), -2px 0 12px rgba(0,0,0,0.08)",
        }}
      >

        {/* ── Header ── */}
        <div className="relative px-6 py-5 flex items-center justify-between overflow-hidden shrink-0"
          style={{ background: "linear-gradient(135deg,#f97316 0%,#ec4899 55%,#a855f7 100%)" }}>
          {/* decorative blobs */}
          <div style={{ position:"absolute", width:140, height:140, borderRadius:"50%", background:"rgba(255,255,255,0.07)", top:-50, right:-30, pointerEvents:"none" }}/>
          <div style={{ position:"absolute", width:80, height:80, borderRadius:"50%", background:"rgba(255,255,255,0.05)", bottom:-30, left:20, pointerEvents:"none" }}/>

          <div className="relative">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center">
                <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth={2} className="w-4 h-4">
                  <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/>
                  <line x1="3" y1="6" x2="21" y2="6"/>
                  <path d="M16 10a4 4 0 0 1-8 0"/>
                </svg>
              </div>
              <h2 className="text-white font-bold text-lg">Your Cart</h2>
            </div>
            {itemCount > 0 && (
              <p className="text-white/70 text-xs mt-0.5 ml-10.5">{itemCount} item{itemCount !== 1 ? "s" : ""}</p>
            )}
          </div>

          <button
            onClick={onClose}
            className="relative w-8 h-8 rounded-xl bg-white/20 hover:bg-white/30 flex items-center justify-center transition-all"
            style={{ color: "white" }}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} className="w-4 h-4">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>

        {/* ── Empty state ── */}
        {cart.length === 0 && (
          <div className="flex-1 flex flex-col items-center justify-center px-8 text-center">
            <div className="w-24 h-24 rounded-full flex items-center justify-center mb-5"
              style={{ background: "linear-gradient(135deg,rgba(249,115,22,0.08),rgba(168,85,247,0.08))" }}>
              <svg viewBox="0 0 24 24" fill="none" className="w-10 h-10">
                <defs>
                  <linearGradient id="cg" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#f97316"/>
                    <stop offset="100%" stopColor="#a855f7"/>
                  </linearGradient>
                </defs>
                <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" stroke="url(#cg)" strokeWidth={1.5}/>
                <line x1="3" y1="6" x2="21" y2="6" stroke="url(#cg)" strokeWidth={1.5}/>
                <path d="M16 10a4 4 0 0 1-8 0" stroke="url(#cg)" strokeWidth={1.5}/>
              </svg>
            </div>
            <p className="font-bold text-slate-700 mb-1">Your cart is empty</p>
            <p className="text-sm text-slate-400 mb-5">Add some products to get started</p>
            <button
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl text-white text-sm font-semibold transition-all active:scale-95"
              style={{ background: "linear-gradient(135deg,#f97316,#a855f7)", boxShadow: "0 4px 16px rgba(249,115,22,0.3)" }}
            >
              Continue shopping
            </button>
          </div>
        )}

        {/* ── Items list ── */}
        {cart.length > 0 && (
          <>
            <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3" style={{ scrollbarWidth: "thin", scrollbarColor: "#e2e8f0 transparent" }}>
              {cart.map((item, index) => (
                <div
                  key={item._id}
                  className="group flex gap-3 p-3 rounded-2xl border border-slate-100 bg-white hover:border-orange-200 transition-all duration-200"
                  style={{
                    boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
                    animation: `slideIn 0.25s ease ${index * 0.05}s both`,
                  }}
                >
                  {/* Image */}
                  <div className="w-16 h-16 rounded-xl overflow-hidden shrink-0 flex items-center justify-center"
                    style={{ background: "linear-gradient(135deg,#f8faff,#fef3ec)" }}>
                    <img
                      src={item.image}
                      alt={item.title}
                      className="w-14 h-14 object-contain"
                    />
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-slate-800 line-clamp-1 pr-2">{item.title}</p>
                    {item.category && (
                      <p className="text-xs text-slate-400 capitalize mt-0.5">{item.category}</p>
                    )}

                    <div className="flex items-center justify-between mt-2">
                      {/* Qty controls */}
                      <div className="flex items-center gap-1 rounded-xl overflow-hidden border border-slate-200"
                        style={{ boxShadow: "0 1px 4px rgba(0,0,0,0.06)" }}>
                        <button
                          onClick={() => dispatch(updateQty({ id: item._id, delta: -1 }))}
                          className="w-7 h-7 flex items-center justify-center text-slate-500 hover:text-white hover:bg-orange-400 transition-all text-sm font-bold"
                        >−</button>
                        <span className="px-2 text-sm font-bold text-slate-700 min-w-6 text-center">{item.qty}</span>
                        <button
                          onClick={() => dispatch(updateQty({ id: item._id, delta: 1 }))}
                          className="w-7 h-7 flex items-center justify-center text-slate-500 hover:text-white hover:bg-orange-400 transition-all text-sm font-bold"
                        >+</button>
                      </div>

                      {/* Price */}
                      <div className="text-right">
                        <p className="text-sm font-bold text-slate-800">₹{(item.price * item.qty).toFixed(2)}</p>
                        {item.qty > 1 && (
                          <p className="text-xs text-slate-400">₹{item.price} each</p>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Remove button */}
                  <button
                    onClick={() => dispatch(removeItem(item._id))}
                    className="self-start mt-0.5 w-6 h-6 rounded-lg flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all hover:bg-red-50"
                    style={{ color: "#ef4444" }}
                    title="Remove item"
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} className="w-3.5 h-3.5">
                      <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                    </svg>
                  </button>
                </div>
              ))}
            </div>

            {/* ── Footer ── */}
            <div className="px-5 py-4 border-t border-slate-100 shrink-0 space-y-3"
              style={{ background: "#fafafa" }}>

              {/* Savings badge */}
              {savings > 0 && (
                <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-green-50 border border-green-100">
                  <svg viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth={2} className="w-3.5 h-3.5 shrink-0">
                    <polyline points="20 6 9 17 4 12"/>
                  </svg>
                  <p className="text-xs font-semibold text-green-700">You're saving ₹{savings.toFixed(2)} on this order!</p>
                </div>
              )}

              {/* Totals */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-sm text-slate-500">
                  <span>Subtotal ({itemCount} item{itemCount !== 1 ? "s" : ""})</span>
                  <span>₹{total.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm text-slate-500">
                  <span>Delivery</span>
                  <span className="text-green-600 font-medium">{total > 499 ? "Free" : "₹49"}</span>
                </div>
                {total <= 499 && (
                  <p className="text-xs text-orange-500">
                    Add ₹{(499 - total).toFixed(2)} more for free delivery
                  </p>
                )}
                <div className="flex justify-between font-bold text-slate-800 text-base pt-2 border-t border-slate-200">
                  <span>Total</span>
                  <span style={{
                    background: "linear-gradient(90deg,#f97316,#a855f7)",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                    backgroundClip: "text",
                  }}>
                    ₹{(total > 499 ? total : total + 49).toFixed(2)}
                  </span>
                </div>
              </div>

              {/* Checkout button */}
              <button
                onClick={() => { onClose(); navigate("/checkout"); }}
                className="w-full py-3.5 rounded-2xl text-white font-bold text-sm flex items-center justify-center gap-2 transition-all active:scale-[0.98]"
                style={{
                  background: "linear-gradient(135deg,#f97316,#ec4899,#a855f7)",
                  boxShadow: "0 4px 20px rgba(249,115,22,0.35)",
                }}
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-4 h-4">
                  <path d="M5 12h14M12 5l7 7-7 7"/>
                </svg>
                Proceed to Checkout
              </button>

              {/* Clear cart */}
              <button
                onClick={() => { if (window.confirm("Clear your entire cart?")) dispatch(clearCart()); }}
                className="w-full text-xs text-slate-400 hover:text-red-400 transition-colors py-1"
              >
                Clear cart
              </button>
            </div>
          </>
        )}
      </div>

      <style>{`
        @keyframes slideIn {
          from { opacity: 0; transform: translateX(12px); }
          to   { opacity: 1; transform: translateX(0); }
        }
      `}</style>
    </>
  );
}