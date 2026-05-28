// src/Components/product/ProductCard.jsx
import { useDispatch, useSelector } from "react-redux";
import { addItem } from "../../features/slice/cartSlice";
import { toggleWishlist } from "../../features/slice/wishlistSlice";

export default function ProductCard({ product }) {
  const dispatch = useDispatch();

  const inCart = useSelector(s =>
    s.cart.items.some(i => i._id === product._id)
  );
  const inWishlist = useSelector(s =>
    s.wishlist.items.some(i => i._id === product._id)
  );

  const isOut = product.stock === 0;

  return (
    <div className="bg-white rounded-xl shadow hover:shadow-lg transition-all duration-200 p-4 flex flex-col relative group">
      {/* Wishlist heart */}
      <button
        onClick={() => dispatch(toggleWishlist(product))}
        className="absolute top-3 right-3 z-10 w-8 h-8 flex items-center justify-center rounded-full transition-all duration-200"
        style={{
          background: inWishlist ? "#fef2f2" : "rgba(255,255,255,0.9)",
          border: `1.5px solid ${inWishlist ? "#fca5a5" : "#e2e8f0"}`,
          boxShadow: "0 1px 4px rgba(0,0,0,0.08)",
        }}
        title={inWishlist ? "Remove from wishlist" : "Add to wishlist"}
      >
        <svg viewBox="0 0 24 24" fill={inWishlist ? "#ef4444" : "none"}
          stroke={inWishlist ? "#ef4444" : "#94a3b8"} strokeWidth={2}
          className="w-4 h-4 transition-all duration-200">
          <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
        </svg>
      </button>

      {/* Image */}
      <div className="h-48 flex items-center justify-center bg-gray-50 rounded-lg overflow-hidden">
        <img src={product.image} className="h-full object-contain p-2" alt={product.title} />
      </div>

      {/* Info */}
      <div className="mt-3 flex-1 flex flex-col">
        <h3 className="font-semibold text-slate-800 line-clamp-2 text-sm leading-snug">
          {product.title}
        </h3>
        <p className="text-slate-400 text-xs mt-1 line-clamp-2">
          {product.description}
        </p>

        {/* Rating */}
        {product.rating && (
          <div className="flex items-center gap-1 mt-2">
            <div className="flex">
              {[1,2,3,4,5].map(s => (
                <svg key={s} viewBox="0 0 24 24" className="w-3 h-3"
                  fill={s <= Math.round(product.rating.rate) ? "#f59e0b" : "#e2e8f0"}>
                  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                </svg>
              ))}
            </div>
            <span className="text-xs text-slate-400">({product.rating.count})</span>
          </div>
        )}

        <div className="mt-auto flex justify-between items-center pt-3">
          <span className="text-lg font-bold text-slate-800">₹{product.price}</span>
          <button
            disabled={isOut}
            onClick={() => dispatch(addItem(product))}
            className="text-white px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
            style={{
              background: isOut ? "#e2e8f0" : "linear-gradient(135deg,#f97316,#a855f7)",
              color: isOut ? "#94a3b8" : "#fff",
            }}
          >
            {isOut ? "Out of stock" : inCart ? "+ Add more" : "+ Add to cart"}
          </button>
        </div>
      </div>
    </div>
  );
}