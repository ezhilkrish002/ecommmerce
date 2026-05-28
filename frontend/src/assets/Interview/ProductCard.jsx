import { useState } from "react";
import StarRating from "./StarRating";

export default function ProductCard({ product, onAdd, inCart }) {

  const [imgLoaded, setImgLoaded] = useState(false);

  const isOutOfStock = product.stock === 0;

  return (
    <div className="bg-white rounded-2xl overflow-hidden shadow-md hover:shadow-xl transition-all duration-200 hover:-translate-y-1 relative flex flex-col">

      {/* Badge */}
      {isOutOfStock && (
        <span className="absolute top-3 right-3 bg-red-500 text-white text-[10px] font-bold px-2 py-1 rounded-full">
          OUT OF STOCK
        </span>
      )}

      {inCart && !isOutOfStock && (
        <span className="absolute top-3 right-3 bg-green-500 text-white text-[10px] font-bold px-2 py-1 rounded-full">
          IN CART
        </span>
      )}

      {/* Image */}
      <div className="h-52 bg-gray-50 flex items-center justify-center p-6 relative">
        
        {!imgLoaded && (
          <div className="absolute inset-0 animate-pulse bg-gray-200"></div>
        )}

        <img
          src={product.image}
          alt={product.title}
          onLoad={() => setImgLoaded(true)}
          className={`max-h-full object-contain transition-opacity duration-300 ${
            imgLoaded ? "opacity-100" : "opacity-0"
          }`}
        />
      </div>

      {/* Content */}
      <div className="p-5 flex flex-col gap-2">

        {/* Category */}
        <span className="text-[10px] uppercase tracking-widest text-purple-500 font-semibold">
          {product.category}
        </span>

        {/* Title */}
        <h3 className="text-sm font-semibold text-gray-900 line-clamp-2">
          {product.title}
        </h3>

        {/* Description */}
        <p className="text-xs text-gray-500 line-clamp-2">
          {product.description}
        </p>

        {/* Rating */}
        <StarRating rate={product.rating.rate} />

        {/* Price + Button */}
        <div className="flex items-center justify-between mt-auto pt-3">

          <span className="text-xl font-bold text-gray-900">
            ₹{(product.price * 83).toFixed(0)}
          </span>

          <button
            onClick={() => onAdd(product)}
            disabled={isOutOfStock}
            className={`px-4 py-2 text-sm font-semibold rounded-lg transition 
            ${
              isOutOfStock
                ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                : "bg-linear-to-r from-orange-400 to-purple-500 text-white hover:opacity-90"
            }`}
          >
            {isOutOfStock ? "Out of Stock" : inCart ? "Add More" : "+ Add"}
          </button>

        </div>

      </div>
    </div>
  );
}