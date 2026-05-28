// src/admin/AdminProducts.jsx
import { useState } from "react";
import { useAdmin } from "./adminContext.jsx";

const INPUT = "w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-700 outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100 transition-all";

function ProductModal({ product, onClose }) {
  const { saveProduct } = useAdmin();
  const isEdit = !!product?._id;
  const [form, setForm] = useState({
    title:       product?.title       || "",
    price:       product?.price       || "",
    description: product?.description || "",
    category:    product?.category    || "",
    image:       product?.image       || "",
    stock:       product?.stock       ?? 10,
  });
  const [saving, setSaving] = useState(false);
  const [error,  setError]  = useState("");

  const set = key => e => setForm(f => ({ ...f, [key]: e.target.value }));

  const handleSave = async () => {
    if (!form.title.trim() || !form.price) { setError("Title and price are required"); return; }
    setSaving(true); setError("");
    try { await saveProduct(form, isEdit ? product._id : null); onClose(); }
    catch (e) { setError(e.message); }
    finally { setSaving(false); }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4" style={{ background: "rgba(15,10,30,0.5)", backdropFilter: "blur(4px)" }}>
      <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-2xl" style={{ animation: "fadeUp 0.2s ease" }}>
        <div className="sticky top-0 bg-white px-6 pt-6 pb-4 border-b border-slate-100 flex justify-between items-center">
          <h3 className="font-bold text-slate-800">{isEdit ? "Edit product" : "Add new product"}</h3>
          <button onClick={onClose} className="w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-4 h-4"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>
        <div className="p-6 space-y-4">
          {[
            { key:"title",    label:"Title",     placeholder:"Product name"  },
            { key:"price",    label:"Price (₹)", placeholder:"999", type:"number" },
            { key:"stock",    label:"Stock",     placeholder:"10",  type:"number" },
            { key:"category", label:"Category",  placeholder:"electronics"   },
            { key:"image",    label:"Image URL", placeholder:"https://..."   },
          ].map(f => (
            <div key={f.key}>
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5 block">{f.label}</label>
              <input type={f.type||"text"} value={form[f.key]} onChange={set(f.key)} placeholder={f.placeholder} className={INPUT}/>
            </div>
          ))}
          <div>
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5 block">Description</label>
            <textarea value={form.description} onChange={set("description")} rows={3} placeholder="Product description..." className={INPUT + " resize-none"}/>
          </div>
          {form.image && (
            <div className="rounded-xl overflow-hidden bg-slate-50 h-32 flex items-center justify-center border border-slate-100">
              <img src={form.image} className="h-full object-contain p-2" alt="preview"/>
            </div>
          )}
          {error && <p className="text-xs text-red-500 bg-red-50 border border-red-100 px-3 py-2 rounded-xl">{error}</p>}
          <div className="flex gap-3 pt-2">
            <button onClick={onClose} className="flex-1 py-3 rounded-xl border-2 border-slate-200 text-slate-600 font-semibold text-sm hover:bg-slate-50">Cancel</button>
            <button onClick={handleSave} disabled={saving} className="flex-1 py-3 rounded-xl text-white font-semibold text-sm flex items-center justify-center gap-2 disabled:opacity-60"
              style={{ background: "linear-gradient(135deg,#f97316,#a855f7)", boxShadow: "0 4px 16px rgba(249,115,22,0.3)" }}>
              {saving && <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin"/>}
              {saving ? "Saving..." : isEdit ? "Save changes" : "Add product"}
            </button>
          </div>
        </div>
      </div>
      <style>{`@keyframes fadeUp { from { opacity:0; transform:translateY(10px) } to { opacity:1; transform:translateY(0) } }`}</style>
    </div>
  );
}

function ConfirmDelete({ name, onYes, onNo }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4" style={{ background: "rgba(15,10,30,0.6)", backdropFilter: "blur(4px)" }}>
      <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-2xl">
        <p className="font-bold text-slate-800 mb-2">Delete product?</p>
        <p className="text-sm text-slate-500 mb-6">"{name}" will be permanently removed.</p>
        <div className="flex gap-3">
          <button onClick={onNo} className="flex-1 py-2.5 rounded-xl border-2 border-slate-200 text-slate-600 font-semibold text-sm hover:bg-slate-50">Cancel</button>
          <button onClick={onYes} className="flex-1 py-2.5 rounded-xl text-white font-semibold text-sm" style={{ background: "linear-gradient(135deg,#ef4444,#dc2626)" }}>Delete</button>
        </div>
      </div>
    </div>
  );
}

export default function AdminProducts({ search }) {
  const { products, loading, removeProduct } = useAdmin();
  const [modal,   setModal]   = useState(null);
  const [confirm, setConfirm] = useState(null);

  const filtered = products.filter(p =>
    p.title?.toLowerCase().includes(search.toLowerCase()) ||
    (p.category || "").toLowerCase().includes(search.toLowerCase())
  );

  const handleDelete = async () => {
    try { await removeProduct(confirm._id); }
    catch (e) { alert(e.message); }
    finally { setConfirm(null); }
  };

  return (
    <div className="bg-white rounded-2xl overflow-hidden" style={{ boxShadow: "0 2px 16px rgba(0,0,0,0.05)", animation: "fadeUp 0.25s ease" }}>
      <div className="flex justify-between items-center px-5 py-4 border-b border-slate-100">
        <p className="text-sm text-slate-500">{filtered.length} product{filtered.length !== 1 ? "s" : ""}</p>
        <button onClick={() => setModal("new")} className="flex items-center gap-2 px-4 py-2 rounded-xl text-white text-sm font-semibold active:scale-95"
          style={{ background: "linear-gradient(135deg,#f97316,#a855f7)", boxShadow: "0 3px 12px rgba(249,115,22,0.3)" }}>
          <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth={2.5} className="w-4 h-4"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          Add product
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead><tr className="bg-slate-50 border-b border-slate-100">{["Product","Category","Price","Stock","Actions"].map(h => <th key={h} className="text-xs font-bold text-slate-400 uppercase tracking-wider text-left px-5 py-3">{h}</th>)}</tr></thead>
          <tbody>
            {loading ? [1,2,3,4,5].map(i => <tr key={i} className="border-b border-slate-50">{[1,2,3,4,5].map(j => <td key={j} className="px-5 py-4"><div className="h-4 bg-slate-100 rounded animate-pulse"/></td>)}</tr>) :
            filtered.length === 0 ? <tr><td colSpan={5} className="px-5 py-12 text-center text-slate-400 text-sm">{search ? `No products matching "${search}"` : "No products yet"}</td></tr> :
            filtered.map(p => (
              <tr key={p._id} className="border-b border-slate-50 hover:bg-slate-50 transition-colors group">
                <td className="px-5 py-3"><div className="flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center shrink-0"><img src={p.image} className="w-9 h-9 object-contain rounded-lg" alt=""/></div><p className="font-medium text-slate-700 line-clamp-1 max-w-48">{p.title}</p></div></td>
                <td className="px-5 py-3"><span className="text-xs font-semibold px-2 py-1 rounded-full bg-purple-50 text-purple-600 capitalize">{p.category||"-"}</span></td>
                <td className="px-5 py-3 font-bold text-slate-800">₹{p.price}</td>
                <td className="px-5 py-3"><span className={`text-xs font-bold px-2 py-1 rounded-full ${p.stock===0?"bg-red-50 text-red-600":p.stock<=5?"bg-amber-50 text-amber-600":"bg-green-50 text-green-600"}`}>{p.stock===0?"Out of stock":`${p.stock} in stock`}</span></td>
                <td className="px-5 py-3"><div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => setModal(p)} className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100">Edit</button>
                  <button onClick={() => setConfirm(p)} className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-red-50 text-red-500 hover:bg-red-100">Delete</button>
                </div></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {modal && <ProductModal product={modal === "new" ? null : modal} onClose={() => setModal(null)}/>}
      {confirm && <ConfirmDelete name={confirm.title} onYes={handleDelete} onNo={() => setConfirm(null)}/>}
      <style>{`@keyframes fadeUp { from { opacity:0; transform:translateY(8px) } to { opacity:1; transform:translateY(0) } }`}</style>
    </div>
  );
}