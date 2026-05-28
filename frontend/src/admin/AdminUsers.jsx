// src/admin/AdminUsers.jsx
import { useState } from "react";
import { useSelector } from "react-redux";
import { useAdmin } from "./adminContext.jsx";

function ConfirmDelete({ name, onYes, onNo }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4" style={{ background: "rgba(15,10,30,0.6)", backdropFilter: "blur(4px)" }}>
      <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-2xl">
        <p className="font-bold text-slate-800 mb-2">Delete user?</p>
        <p className="text-sm text-slate-500 mb-6">"{name}" will be permanently deleted.</p>
        <div className="flex gap-3">
          <button onClick={onNo} className="flex-1 py-2.5 rounded-xl border-2 border-slate-200 text-slate-600 font-semibold text-sm hover:bg-slate-50">Cancel</button>
          <button onClick={onYes} className="flex-1 py-2.5 rounded-xl text-white font-semibold text-sm" style={{ background: "linear-gradient(135deg,#ef4444,#dc2626)" }}>Delete</button>
        </div>
      </div>
    </div>
  );
}

export default function AdminUsers({ search }) {
  const { users, loading, toggleUserAdmin, removeUser } = useAdmin();
  const currentUser = useSelector(s => s.auth.user);
  const [confirm, setConfirm] = useState(null);

  const filtered   = users.filter(u => u.name?.toLowerCase().includes(search.toLowerCase()) || u.email?.toLowerCase().includes(search.toLowerCase()));
  const adminCount = users.filter(u => u.isAdmin).length;

  const handleDelete = async () => {
    try { await removeUser(confirm._id); }
    catch (e) { alert(e.message); }
    finally { setConfirm(null); }
  };

  return (
    <div className="bg-white rounded-2xl overflow-hidden" style={{ boxShadow: "0 2px 16px rgba(0,0,0,0.05)", animation: "fadeUp 0.25s ease" }}>
      <div className="px-5 py-4 border-b border-slate-100">
        <p className="text-sm text-slate-500">
          {filtered.length} user{filtered.length !== 1 ? "s" : ""}
          {!search && ` · ${adminCount} admin${adminCount !== 1 ? "s" : ""}`}
        </p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead><tr className="bg-slate-50 border-b border-slate-100">{["User","Email","Role","Joined","Actions"].map(h => <th key={h} className="text-xs font-bold text-slate-400 uppercase tracking-wider text-left px-5 py-3">{h}</th>)}</tr></thead>
          <tbody>
            {loading ? [1,2,3].map(i => <tr key={i} className="border-b border-slate-50">{[1,2,3,4,5].map(j => <td key={j} className="px-5 py-4"><div className="h-4 bg-slate-100 rounded animate-pulse"/></td>)}</tr>) :
            filtered.length === 0 ? <tr><td colSpan={5} className="px-5 py-12 text-center text-slate-400 text-sm">{search ? `No users matching "${search}"` : "No users yet"}</td></tr> :
            filtered.map(u => {
              const initials = u.name?.split(" ").map(w=>w[0]).join("").slice(0,2).toUpperCase() || "U";
              const isSelf   = u._id === currentUser?._id;
              return (
                <tr key={u._id} className="border-b border-slate-50 hover:bg-slate-50 transition-colors group">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0 overflow-hidden"
                        style={{ background: u.photoURL ? "transparent" : "linear-gradient(135deg,#f97316,#a855f7)" }}>
                        {u.photoURL ? <img src={u.photoURL} className="w-full h-full object-cover" alt=""/> : initials}
                      </div>
                      <div>
                        <p className="font-semibold text-slate-700">{u.name || "-"}</p>
                        {isSelf && <p className="text-xs text-orange-500 font-semibold">You</p>}
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-slate-500 text-xs">{u.email}</td>
                  <td className="px-5 py-3"><span className={`text-xs font-bold px-2.5 py-1 rounded-full ${u.isAdmin ? "bg-orange-50 text-orange-600" : "bg-slate-100 text-slate-500"}`}>{u.isAdmin ? "Admin" : "Customer"}</span></td>
                  <td className="px-5 py-3 text-slate-400 text-xs">{new Date(u.createdAt).toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"})}</td>
                  <td className="px-5 py-3">
                    {!isSelf && (
                      <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onClick={() => toggleUserAdmin(u._id).catch(e => alert(e.message))}
                          className="text-xs font-semibold px-3 py-1.5 rounded-lg transition-all"
                          style={{ background: u.isAdmin ? "#f0fdf4" : "#fff7ed", color: u.isAdmin ? "#16a34a" : "#f97316" }}>
                          {u.isAdmin ? "Remove admin" : "Make admin"}
                        </button>
                        <button onClick={() => setConfirm(u)} className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-red-50 text-red-500 hover:bg-red-100">Delete</button>
                      </div>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {confirm && <ConfirmDelete name={confirm.name || confirm.email} onYes={handleDelete} onNo={() => setConfirm(null)}/>}
      <style>{`@keyframes fadeUp { from { opacity:0; transform:translateY(8px) } to { opacity:1; transform:translateY(0) } }`}</style>
    </div>
  );
}