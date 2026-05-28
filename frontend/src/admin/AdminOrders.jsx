// src/admin/AdminOrders.jsx
import { useAdmin } from "./adminContext.jsx";

const STATUS_COLOR = {
  pending:    "#eab308",
  processing: "#f97316",
  shipped:    "#3b82f6",
  delivered:  "#22c55e",
  cancelled:  "#ef4444",
};

export default function AdminOrders({ search }) {
  const { orders, loading } = useAdmin();

  const filtered     = orders.filter(o => o._id.includes(search));
  const totalRevenue = orders.reduce((s, o) => s + (o.totalAmount || 0), 0);

  return (
    <div className="bg-white rounded-2xl overflow-hidden" style={{ boxShadow: "0 2px 16px rgba(0,0,0,0.05)", animation: "fadeUp 0.25s ease" }}>
      <div className="px-5 py-4 border-b border-slate-100">
        <p className="text-sm text-slate-500">
          {filtered.length} order{filtered.length !== 1 ? "s" : ""}
          {!search && ` · ₹${totalRevenue.toLocaleString("en-IN")} total`}
        </p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead><tr className="bg-slate-50 border-b border-slate-100">{["Order ID","Items","Total","Status","Date"].map(h => <th key={h} className="text-xs font-bold text-slate-400 uppercase tracking-wider text-left px-5 py-3">{h}</th>)}</tr></thead>
          <tbody>
            {loading ? [1,2,3].map(i => <tr key={i} className="border-b border-slate-50">{[1,2,3,4,5].map(j => <td key={j} className="px-5 py-4"><div className="h-4 bg-slate-100 rounded animate-pulse"/></td>)}</tr>) :
            filtered.length === 0 ? <tr><td colSpan={5} className="px-5 py-12 text-center text-slate-400 text-sm">{search ? `No orders matching "${search}"` : "No orders yet"}</td></tr> :
            filtered.map(o => {
              const st    = o.status || "pending";
              const color = STATUS_COLOR[st] || STATUS_COLOR.pending;
              return (
                <tr key={o._id} className="border-b border-slate-50 hover:bg-slate-50 transition-colors">
                  <td className="px-5 py-3 font-mono text-xs font-bold text-slate-600">#{o._id.slice(-8).toUpperCase()}</td>
                  <td className="px-5 py-3">
                    <div className="flex -space-x-2">
                      {o.items?.slice(0,3).map((item,i) => item.productId?.image &&
                        <img key={i} src={item.productId.image} className="w-7 h-7 rounded-lg object-contain bg-slate-100 border border-white" alt=""/>
                      )}
                      {(o.items?.length||0) > 3 &&
                        <div className="w-7 h-7 rounded-lg bg-slate-200 border border-white flex items-center justify-center text-xs text-slate-500 font-bold">+{o.items.length-3}</div>
                      }
                    </div>
                  </td>
                  <td className="px-5 py-3 font-bold text-slate-800">₹{o.totalAmount?.toFixed(2)}</td>
                  <td className="px-5 py-3"><span className="text-xs font-bold px-2.5 py-1 rounded-full capitalize" style={{ background:`${color}20`, color }}>{st}</span></td>
                  <td className="px-5 py-3 text-slate-400 text-xs">{new Date(o.createdAt).toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"})}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <style>{`@keyframes fadeUp { from { opacity:0; transform:translateY(8px) } to { opacity:1; transform:translateY(0) } }`}</style>
    </div>
  );
}