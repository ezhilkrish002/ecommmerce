// src/admin/adminContext.js
// useContext is built into React - no install needed.
// This file creates the shared admin state that all section components read from.

import { createContext, useContext, useState, useEffect } from "react";
import { useSelector } from "react-redux";

export const API = "http://localhost:5000/api";

export async function apiFetch(url, opts = {}) {
  const res  = await fetch(url, opts);
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Request failed");
  return data;
}

const AdminCtx = createContext(null);

export function AdminProvider({ children }) {
  const token = useSelector(s => s.auth.token);
  const headers = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };

  const [products, setProducts] = useState([]);
  const [orders,   setOrders]   = useState([]);
  const [users,    setUsers]    = useState([]);
  const [loading,  setLoading]  = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [p, o, u] = await Promise.all([
          apiFetch(`${API}/products`),
          apiFetch(`${API}/orders`,     { headers }),
          apiFetch(`${API}/auth/users`, { headers }),
        ]);
        setProducts(p); setOrders(o); setUsers(u);
      } catch (e) { console.error("Admin fetch error:", e); }
      finally { setLoading(false); }
    })();
  }, []);

  const saveProduct = async (form, existingId) => {
    const url    = existingId ? `${API}/products/${existingId}` : `${API}/products`;
    const method = existingId ? "PUT" : "POST";
    const saved  = await apiFetch(url, {
      method, headers,
      body: JSON.stringify({ ...form, price: Number(form.price), stock: Number(form.stock) }),
    });
    setProducts(ps => existingId ? ps.map(p => p._id === existingId ? saved : p) : [saved, ...ps]);
    return saved;
  };

  const removeProduct = async (id) => {
    await apiFetch(`${API}/products/${id}`, { method: "DELETE", headers });
    setProducts(ps => ps.filter(p => p._id !== id));
  };

  const toggleUserAdmin = async (id) => {
    const updated = await apiFetch(`${API}/auth/users/${id}/toggle`, { method: "PUT", headers });
    setUsers(us => us.map(u => u._id === id ? { ...u, isAdmin: updated.isAdmin } : u));
  };

  const removeUser = async (id) => {
    await apiFetch(`${API}/auth/users/${id}`, { method: "DELETE", headers });
    setUsers(us => us.filter(u => u._id !== id));
  };

  return (
    <AdminCtx.Provider value={{ headers, products, orders, users, loading, saveProduct, removeProduct, toggleUserAdmin, removeUser }}>
      {children}
    </AdminCtx.Provider>
  );
}

// useAdmin() - call this inside any admin component to get data + mutations
export function useAdmin() {
  const ctx = useContext(AdminCtx);
  if (!ctx) throw new Error("useAdmin must be used inside <AdminProvider>");
  return ctx;
}