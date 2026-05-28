// src/pages/MyOrders.jsx
import { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { PageShell, SideNav } from "./Profile";

const API = "http://localhost:5000/api";

// ── Status badge ──────────────────────────────────────────────────────────────
function StatusBadge({ status }) {
  const styles = {
    delivered: { bg: "#f0fdf4", color: "#16a34a", border: "#bbf7d0", label: "Delivered",   dot: "#22c55e" },
    shipped:   { bg: "#eff6ff", color: "#2563eb", border: "#bfdbfe", label: "Shipped",     dot: "#3b82f6" },
    processing:{ bg: "#fff7ed", color: "#f97316", border: "#fed7aa", label: "Processing",  dot: "#f97316" },
    cancelled: { bg: "#fef2f2", color: "#dc2626", border: "#fecaca", label: "Cancelled",   dot: "#ef4444" },
    pending:   { bg: "#fefce8", color: "#ca8a04", border: "#fef08a", label: "Pending",     dot: "#eab308" },
  };
  const s = styles[status?.toLowerCase()] || styles.pending;
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-full"
      style={{ background: s.bg, color: s.color, border: `1px solid ${s.border}` }}>
      <span className="w-1.5 h-1.5 rounded-full inline-block" style={{ background: s.dot }} />
      {s.label}
    </span>
  );
}

// ── Empty state ───────────────────────────────────────────────────────────────
function EmptyOrders() {
  const navigate = useNavigate();
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <div className="w-24 h-24 rounded-full flex items-center justify-center mb-5"
        style={{ background: "linear-gradient(135deg,rgba(249,115,22,0.1),rgba(168,85,247,0.1))" }}>
        <svg viewBox="0 0 24 24" fill="none" stroke="url(#og)" strokeWidth={1.5} className="w-10 h-10">
          <defs>
            <linearGradient id="og" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#f97316" />
              <stop offset="100%" stopColor="#a855f7" />
            </linearGradient>
          </defs>
          <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
          <line x1="3" y1="6" x2="21" y2="6" />
          <path d="M16 10a4 4 0 0 1-8 0" />
        </svg>
      </div>
      <h3 className="text-lg font-bold text-slate-700 mb-2">No orders yet</h3>
      <p className="text-sm text-slate-400 mb-6 max-w-xs">You haven't placed any orders yet. Discover our products and start shopping!</p>
      <button onClick={() => navigate("/")}
        className="px-6 py-2.5 rounded-xl text-white text-sm font-semibold transition-all active:scale-95"
        style={{ background: "linear-gradient(135deg,#f97316,#a855f7)", boxShadow: "0 4px 16px rgba(249,115,22,0.3)" }}>
        Start shopping
      </button>
    </div>
  );
}

// ─── My Orders Page ───────────────────────────────────────────────────────────
export default function MyOrders() {
  const token = useSelector(s => s.auth.token);
  const [orders, setOrders]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState("");
  const [expanded, setExpanded] = useState(null);
  const [filter, setFilter]   = useState("all");

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const headers = { "Content-Type": "application/json" };
        if (token) headers["Authorization"] = `Bearer ${token}`;

        const res  = await fetch(`${API}/orders`, { headers });
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || "Failed to fetch orders");
        setOrders(Array.isArray(data) ? data : []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, [token]);

  const statuses = ["all", "pending", "processing", "shipped", "delivered", "cancelled"];
  const filtered = filter === "all"
    ? orders
    : orders.filter(o => (o.status || "pending").toLowerCase() === filter);

  return (
    <PageShell>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex flex-col sm:flex-row gap-6">
          <SideNav active="orders" />

          <main className="flex-1 space-y-5">
            {/* Header banner */}
            <div className="rounded-2xl p-6 text-white relative overflow-hidden"
              style={{ background: "linear-gradient(135deg,#f97316 0%,#ec4899 55%,#a855f7 100%)" }}>
              <div style={{ position: "absolute", width: 180, height: 180, borderRadius: "50%", background: "rgba(255,255,255,0.07)", top: -60, right: -40 }} />
              <h2 className="text-xl font-bold relative">My Orders</h2>
              <p className="text-white/70 text-sm mt-1 relative">
                {orders.length > 0 ? `${orders.length} order${orders.length !== 1 ? "s" : ""} placed` : "Track your purchases"}
              </p>
            </div>

            {/* Filter pills */}
            {orders.length > 0 && (
              <div className="flex gap-2 flex-wrap">
                {statuses.map(s => (
                  <button key={s} onClick={() => setFilter(s)}
                    className="text-xs font-semibold px-3 py-1.5 rounded-full capitalize transition-all"
                    style={{
                      background: filter === s ? "linear-gradient(135deg,#f97316,#a855f7)" : "#fff",
                      color: filter === s ? "#fff" : "#64748b",
                      border: filter === s ? "none" : "1px solid #e2e8f0",
                      boxShadow: filter === s ? "0 2px 10px rgba(249,115,22,0.25)" : "none",
                    }}>
                    {s === "all" ? "All orders" : s}
                  </button>
                ))}
              </div>
            )}

            {/* Content */}
            {loading ? (
              <div className="space-y-4">
                {[1, 2, 3].map(i => (
                  <div key={i} className="rounded-2xl bg-white p-5 animate-pulse"
                    style={{ boxShadow: "0 2px 16px rgba(249,115,22,0.06)" }}>
                    <div className="flex gap-4">
                      <div className="w-16 h-16 bg-slate-100 rounded-xl" />
                      <div className="flex-1 space-y-2">
                        <div className="h-3 bg-slate-100 rounded w-1/2" />
                        <div className="h-3 bg-slate-100 rounded w-1/3" />
                        <div className="h-3 bg-slate-100 rounded w-1/4" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : error ? (
              <div className="rounded-2xl bg-white p-6 text-center"
                style={{ boxShadow: "0 2px 16px rgba(249,115,22,0.06)" }}>
                <p className="text-slate-400 text-sm">⚠ {error}</p>
              </div>
            ) : filtered.length === 0 ? (
              <div className="rounded-2xl bg-white" style={{ boxShadow: "0 2px 16px rgba(249,115,22,0.06)" }}>
                {orders.length === 0 ? <EmptyOrders /> : (
                  <div className="py-12 text-center text-slate-400 text-sm">
                    No {filter} orders found
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-3">
                {filtered.map(order => {
                  const isOpen = expanded === order._id;
                  const itemCount = order.items?.length || 0;
                  const date = new Date(order.createdAt).toLocaleDateString("en-IN", {
                    day: "numeric", month: "short", year: "numeric"
                  });

                  return (
                    <div key={order._id} className="rounded-2xl bg-white overflow-hidden transition-all"
                      style={{ boxShadow: "0 2px 16px rgba(249,115,22,0.06)" }}>
                      {/* Order header row */}
                      <div className="flex items-center gap-4 p-5 cursor-pointer hover:bg-slate-50 transition-colors"
                        onClick={() => setExpanded(isOpen ? null : order._id)}>
                        {/* Icon */}
                        <div className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0"
                          style={{ background: "linear-gradient(135deg,rgba(249,115,22,0.1),rgba(168,85,247,0.1))" }}>
                          <svg viewBox="0 0 24 24" fill="none" stroke="#f97316" strokeWidth={1.8} className="w-5 h-5">
                            <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
                            <line x1="3" y1="6" x2="21" y2="6" />
                            <path d="M16 10a4 4 0 0 1-8 0" />
                          </svg>
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <p className="text-sm font-bold text-slate-800">
                              Order #{order._id.slice(-6).toUpperCase()}
                            </p>
                            <StatusBadge status={order.status || "pending"} />
                          </div>
                          <p className="text-xs text-slate-400 mt-0.5">
                            {date} · {itemCount} item{itemCount !== 1 ? "s" : ""}
                          </p>
                        </div>

                        <div className="text-right shrink-0">
                          <p className="text-base font-bold text-slate-800">₹{order.totalAmount?.toFixed(2)}</p>
                          <svg viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth={2}
                            className="w-4 h-4 ml-auto mt-1 transition-transform duration-200"
                            style={{ transform: isOpen ? "rotate(180deg)" : "rotate(0deg)" }}>
                            <polyline points="6 9 12 15 18 9" />
                          </svg>
                        </div>
                      </div>

                      {/* Expanded items */}
                      {isOpen && (
                        <div className="border-t border-slate-100 px-5 pb-5">
                          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mt-4 mb-3">Items</p>
                          <div className="space-y-3">
                            {order.items?.map((item, idx) => {
                              const product = item.productId;
                              return (
                                <div key={idx} className="flex items-center gap-3 p-3 rounded-xl bg-slate-50">
                                  {product?.image && (
                                    <img src={product.image} className="w-12 h-12 object-contain rounded-lg bg-white p-1" alt={product.title} />
                                  )}
                                  <div className="flex-1 min-w-0">
                                    <p className="text-sm font-medium text-slate-700 line-clamp-1">
                                      {product?.title || "Product"}
                                    </p>
                                    <p className="text-xs text-slate-400">Qty: {item.quantity}</p>
                                  </div>
                                  {product?.price && (
                                    <p className="text-sm font-bold text-slate-800 shrink-0">
                                      ₹{(product.price * item.quantity).toFixed(2)}
                                    </p>
                                  )}
                                </div>
                              );
                            })}
                          </div>

                          <div className="flex justify-between items-center mt-4 pt-4 border-t border-slate-100">
                            <span className="text-sm text-slate-500">Total</span>
                            <span className="text-base font-bold text-slate-800">₹{order.totalAmount?.toFixed(2)}</span>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </main>
        </div>
      </div>
    </PageShell>
  );
}