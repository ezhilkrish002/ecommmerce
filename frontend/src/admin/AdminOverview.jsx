// src/admin/AdminOverview.jsx
import { useAdmin } from "./adminContext.jsx";

function StatCard({ label, value, icon, gradient, sub }) {
  return (
    <div className="rounded-2xl p-5 text-white relative overflow-hidden"
      style={{ background: gradient, boxShadow: "0 4px 20px rgba(0,0,0,0.15)" }}>
      <div style={{ position:"absolute", width:100, height:100, borderRadius:"50%", background:"rgba(255,255,255,0.08)", top:-20, right:-20 }}/>
      <div className="text-3xl mb-2">{icon}</div>
      <p className="text-3xl font-black">{value ?? "-"}</p>
      <p className="text-white/70 text-sm mt-0.5">{label}</p>
      {sub && <p className="text-white/50 text-xs mt-1">{sub}</p>}
    </div>
  );
}

export default function AdminOverview({ onNavigate }) {
  const { products, orders, users, loading } = useAdmin();

  const revenue    = orders.reduce((s, o) => s + (o.totalAmount || 0), 0);
  const lowStock   = products.filter(p => p.stock <= 5);
  const adminCount = users.filter(u => u.isAdmin).length;

  if (loading) return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {[1,2,3,4].map(i => <div key={i} className="rounded-2xl h-28 bg-slate-200 animate-pulse"/>)}
    </div>
  );

  return (
    <div className="space-y-6" style={{ animation: "fadeUp 0.25s ease" }}>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Products" value={products.length} icon="📦" gradient="linear-gradient(135deg,#f97316,#fb923c)" sub={lowStock.length > 0 ? `${lowStock.length} low stock` : "All stocked"}/>
        <StatCard label="Orders"   value={orders.length}   icon="🛒" gradient="linear-gradient(135deg,#8b5cf6,#a855f7)" sub="All time"/>
        <StatCard label="Revenue"  value={`₹${revenue.toLocaleString("en-IN")}`} icon="💰" gradient="linear-gradient(135deg,#10b981,#059669)" sub="From orders"/>
        <StatCard label="Users"    value={users.length}    icon="👥" gradient="linear-gradient(135deg,#3b82f6,#2563eb)" sub={`${adminCount} admin`}/>
      </div>

      {/* Recent orders */}
      <div className="bg-white rounded-2xl p-5" style={{ boxShadow: "0 2px 16px rgba(0,0,0,0.05)" }}>
        <div className="flex justify-between items-center mb-4">
          <h3 className="font-bold text-slate-800">Recent orders</h3>
          <button onClick={() => onNavigate("orders")} className="text-xs text-orange-500 font-semibold hover:text-orange-600">View all →</button>
        </div>
        {orders.length === 0 ? (
          <p className="text-sm text-slate-400 py-6 text-center">No orders yet</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b border-slate-100">{["Order ID","Items","Total","Date"].map(h => <th key={h} className="text-xs font-bold text-slate-400 uppercase tracking-wider text-left py-2 pr-4">{h}</th>)}</tr></thead>
              <tbody>
                {orders.slice(0, 5).map(o => (
                  <tr key={o._id} className="border-b border-slate-50 hover:bg-slate-50 transition-colors">
                    <td className="py-3 pr-4 font-mono text-xs font-bold text-slate-600">#{o._id.slice(-6).toUpperCase()}</td>
                    <td className="py-3 pr-4 text-slate-700">{o.items?.length || 0} items</td>
                    <td className="py-3 pr-4 font-bold text-slate-800">₹{o.totalAmount?.toFixed(2)}</td>
                    <td className="py-3 text-slate-400 text-xs">{new Date(o.createdAt).toLocaleDateString("en-IN")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Low stock alert */}
      {lowStock.length > 0 && (
        <div className="bg-white rounded-2xl p-5" style={{ boxShadow: "0 2px 16px rgba(0,0,0,0.05)" }}>
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-bold text-slate-800 flex items-center gap-2"><span className="text-amber-500">⚠</span> Low stock ({lowStock.length})</h3>
            <button onClick={() => onNavigate("products")} className="text-xs text-orange-500 font-semibold hover:text-orange-600">Manage →</button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {lowStock.map(p => (
              <div key={p._id} className="flex items-center gap-3 p-3 rounded-xl bg-amber-50 border border-amber-100">
                <img src={p.image} className="w-10 h-10 object-contain rounded-lg bg-white p-1" alt={p.title}/>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-700 line-clamp-1">{p.title}</p>
                  <p className="text-xs font-bold text-amber-600">{p.stock === 0 ? "Out of stock" : `${p.stock} left`}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <style>{`@keyframes fadeUp { from { opacity:0; transform:translateY(8px) } to { opacity:1; transform:translateY(0) } }`}</style>
    </div>
  );
}