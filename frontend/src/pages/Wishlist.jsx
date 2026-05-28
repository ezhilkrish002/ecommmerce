// src/pages/Wishlist.jsx
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { removeFromWishlist, clearWishlist } from "../features/slice/wishlistSlice";
import { addItem } from "../features/slice/cartSlice";
import { PageShell, SideNav } from "./Profile";
import { useState } from "react";

// ── Empty state ───────────────────────────────────────────────────────────────
function EmptyWishlist() {
  const navigate = useNavigate();
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <div className="w-24 h-24 rounded-full flex items-center justify-center mb-5"
        style={{ background: "linear-gradient(135deg,rgba(239,68,68,0.08),rgba(249,115,22,0.08))" }}>
        <svg viewBox="0 0 24 24" fill="none" className="w-10 h-10">
          <defs>
            <linearGradient id="hg" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ef4444" />
              <stop offset="100%" stopColor="#f97316" />
            </linearGradient>
          </defs>
          <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"
            stroke="url(#hg)" strokeWidth={1.5} fill="none" />
        </svg>
      </div>
      <h3 className="text-lg font-bold text-slate-700 mb-2">Your wishlist is empty</h3>
      <p className="text-sm text-slate-400 mb-6 max-w-xs">Save your favourite items here and come back to them anytime.</p>
      <button onClick={() => navigate("/")}
        className="px-6 py-2.5 rounded-xl text-white text-sm font-semibold transition-all active:scale-95"
        style={{ background: "linear-gradient(135deg,#f97316,#a855f7)", boxShadow: "0 4px 16px rgba(249,115,22,0.3)" }}>
        Explore products
      </button>
    </div>
  );
}

// ── Wishlist product card ─────────────────────────────────────────────────────
function WishlistCard({ product }) {
  const dispatch = useDispatch();
  const inCart = useSelector(s => s.cart.items.some(i => i._id === product._id));
  const isOut  = product.stock === 0;

  return (
    <div className="bg-white rounded-2xl overflow-hidden transition-all duration-200 group"
      style={{ boxShadow: "0 2px 16px rgba(249,115,22,0.06)" }}>

      {/* Image */}
      <div className="relative h-52 bg-slate-50 flex items-center justify-center p-4">
        <img src={product.image} className="h-full object-contain transition-transform duration-300 group-hover:scale-105"
          alt={product.title} />

        {/* Remove from wishlist */}
        <button
          onClick={() => dispatch(removeFromWishlist(product._id))}
          className="absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center transition-all duration-200 opacity-0 group-hover:opacity-100"
          style={{ background: "rgba(239,68,68,0.9)", boxShadow: "0 2px 8px rgba(239,68,68,0.3)" }}
          title="Remove from wishlist">
          <svg viewBox="0 0 24 24" fill="white" className="w-4 h-4">
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
          </svg>
        </button>

        {isOut && (
          <div className="absolute inset-0 bg-white/70 flex items-center justify-center rounded-t-2xl">
            <span className="text-xs font-bold text-slate-500 bg-slate-100 px-3 py-1 rounded-full border">Out of stock</span>
          </div>
        )}
      </div>

      {/* Info */}
      <div className="p-4">
        <p className="text-xs text-slate-400 capitalize mb-1">{product.category}</p>
        <h3 className="font-semibold text-slate-800 text-sm line-clamp-2 leading-snug mb-1">
          {product.title}
        </h3>

        {/* Rating */}
        {product.rating && (
          <div className="flex items-center gap-1 mb-3">
            {[1,2,3,4,5].map(s => (
              <svg key={s} viewBox="0 0 24 24" className="w-3 h-3"
                fill={s <= Math.round(product.rating.rate) ? "#f59e0b" : "#e2e8f0"}>
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
              </svg>
            ))}
            <span className="text-xs text-slate-400 ml-0.5">({product.rating.count})</span>
          </div>
        )}

        <div className="flex items-center justify-between gap-2">
          <span className="text-lg font-bold text-slate-800">₹{product.price}</span>
          <button
            disabled={isOut}
            onClick={() => dispatch(addItem(product))}
            className="flex items-center gap-1.5 text-white px-3 py-2 rounded-xl text-xs font-semibold transition-all active:scale-95 disabled:opacity-40"
            style={{
              background: isOut ? "#e2e8f0" : inCart
                ? "linear-gradient(135deg,#22c55e,#16a34a)"
                : "linear-gradient(135deg,#f97316,#a855f7)",
              color: isOut ? "#94a3b8" : "#fff",
              boxShadow: isOut ? "none" : "0 2px 10px rgba(249,115,22,0.25)",
            }}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-3.5 h-3.5">
              {inCart
                ? <><polyline points="20 6 9 17 4 12" /></>
                : <><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></>}
            </svg>
            {inCart ? "In cart" : "Add to cart"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Wishlist Page ─────────────────────────────────────────────────────────────
export default function Wishlist() {
  const dispatch = useDispatch();
  const items    = useSelector(s => s.wishlist.items);
  const [sort, setSort] = useState("default");

  const sorted = [...items].sort((a, b) => {
    if (sort === "price-asc")  return a.price - b.price;
    if (sort === "price-desc") return b.price - a.price;
    if (sort === "name")       return a.title.localeCompare(b.title);
    return 0;
  });

  const totalValue = items.reduce((s, i) => s + i.price, 0);

  return (
    <PageShell>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex flex-col sm:flex-row gap-6">
          <SideNav active="wishlist" />

          <main className="flex-1 space-y-5">
            {/* Header banner */}
            <div className="rounded-2xl p-6 text-white relative overflow-hidden"
              style={{ background: "linear-gradient(135deg,#ef4444 0%,#f97316 55%,#a855f7 100%)" }}>
              <div style={{ position: "absolute", width: 180, height: 180, borderRadius: "50%", background: "rgba(255,255,255,0.07)", top: -60, right: -40 }} />
              <h2 className="text-xl font-bold relative">Wishlist</h2>
              <p className="text-white/70 text-sm mt-1 relative">
                {items.length > 0
                  ? `${items.length} item${items.length !== 1 ? "s" : ""} saved · Total value ₹${totalValue.toFixed(2)}`
                  : "Save items you love"}
              </p>
            </div>

            {items.length === 0 ? (
              <div className="rounded-2xl bg-white" style={{ boxShadow: "0 2px 16px rgba(249,115,22,0.06)" }}>
                <EmptyWishlist />
              </div>
            ) : (
              <>
                {/* Toolbar */}
                <div className="flex items-center justify-between">
                  <p className="text-sm text-slate-500 font-medium">
                    {items.length} saved item{items.length !== 1 ? "s" : ""}
                  </p>
                  <div className="flex items-center gap-2">
                    <select
                      value={sort}
                      onChange={e => setSort(e.target.value)}
                      className="text-xs border border-slate-200 rounded-xl px-3 py-2 bg-white text-slate-600 outline-none focus:border-orange-400 cursor-pointer"
                    >
                      <option value="default">Default</option>
                      <option value="price-asc">Price: Low to high</option>
                      <option value="price-desc">Price: High to low</option>
                      <option value="name">Name A–Z</option>
                    </select>
                    <button
                      onClick={() => { if (window.confirm("Clear your entire wishlist?")) dispatch(clearWishlist()); }}
                      className="text-xs border border-red-200 text-red-400 hover:bg-red-50 rounded-xl px-3 py-2 transition-all"
                    >
                      Clear all
                    </button>
                  </div>
                </div>

                {/* Grid */}
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {sorted.map(product => (
                    <WishlistCard key={product._id} product={product} />
                  ))}
                </div>

                {/* Move all to cart */}
                <div className="rounded-2xl bg-white p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                  style={{ boxShadow: "0 2px 16px rgba(249,115,22,0.06)" }}>
                  <div>
                    <p className="font-bold text-slate-800 text-sm">Add everything to cart</p>
                    <p className="text-xs text-slate-400 mt-0.5">Move all {items.length} items to your cart at once</p>
                  </div>
                  <button
                    onClick={() => items.forEach(item => dispatch(addItem(item)))}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-white text-sm font-semibold transition-all active:scale-95 whitespace-nowrap"
                    style={{ background: "linear-gradient(135deg,#f97316,#a855f7)", boxShadow: "0 3px 14px rgba(249,115,22,0.3)" }}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-4 h-4">
                      <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
                      <line x1="3" y1="6" x2="21" y2="6" />
                      <path d="M16 10a4 4 0 0 1-8 0" />
                    </svg>
                    Add all to cart
                  </button>
                </div>
              </>
            )}
          </main>
        </div>
      </div>
    </PageShell>
  );
}