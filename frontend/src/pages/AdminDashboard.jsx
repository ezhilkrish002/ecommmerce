// src/pages/AdminDashboard.jsx
import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { AdminProvider } from "../admin/adminContext.jsx";
import AdminSidebar, { TABS } from "../admin/AdminSidebar";
import AdminOverview  from "../admin/AdminOverview";
import AdminProducts  from "../admin/AdminProducts";
import AdminOrders    from "../admin/AdminOrders";
import AdminUsers     from "../admin/AdminUsers";

export default function AdminDashboard() {
  const navigate  = useNavigate();
  const [tab,      setTab]      = useState("overview");
  const [sideOpen, setSideOpen] = useState(true);
  const [search,   setSearch]   = useState("");

  const handleTabChange = (key) => { setTab(key); setSearch(""); };
  const currentTab = TABS.find(t => t.key === tab);

  return (
    <AdminProvider>
      <div className="flex h-screen overflow-hidden" style={{ background: "#f8fafc" }}>

        <AdminSidebar tab={tab} setTab={handleTabChange} open={sideOpen} setOpen={setSideOpen}/>

        <div className="flex-1 flex flex-col overflow-hidden">

          {/* Top bar */}
          <header className="bg-white border-b border-slate-100 px-6 h-14 flex items-center gap-4 shrink-0"
            style={{ boxShadow: "0 1px 8px rgba(0,0,0,0.04)" }}>
            <button onClick={() => setSideOpen(o => !o)} className="text-slate-400 hover:text-slate-700 transition-colors">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-5 h-5">
                <line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/>
              </svg>
            </button>

            <h2 className="font-bold text-slate-800 text-sm">{currentTab?.icon} {currentTab?.label}</h2>

            {tab !== "overview" && (
              <div className="relative ml-2 flex-1 max-w-xs">
                <svg className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
                </svg>
                <input value={search} onChange={e => setSearch(e.target.value)} placeholder={`Search ${tab}...`}
                  className="pl-9 pr-4 py-2 text-sm rounded-xl border border-slate-200 bg-slate-50 outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100 w-full transition-all"/>
              </div>
            )}

            <div className="ml-auto">
              <button onClick={() => navigate("/")} className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-800 font-medium transition-colors">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-3.5 h-3.5">
                  <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
                  <polyline points="9 22 9 12 15 12 15 22"/>
                </svg>
                View shop
              </button>
            </div>
          </header>

          {/* Content */}
          <main className="flex-1 overflow-y-auto p-6">
            {tab === "overview" && <AdminOverview onNavigate={handleTabChange}/>}
            {tab === "products" && <AdminProducts search={search}/>}
            {tab === "orders"   && <AdminOrders   search={search}/>}
            {tab === "users"    && <AdminUsers     search={search}/>}
          </main>

        </div>
      </div>
    </AdminProvider>
  );
}