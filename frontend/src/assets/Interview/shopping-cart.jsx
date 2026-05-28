import { useState, useEffect, useCallback } from "react";

const STORAGE_KEY = "shopping_cart_items";

const useCart = () => {
  const [cart, setCart] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
  }, [cart]);

  const addItem = useCallback((product) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.id === product.id);
      if (existing) return prev.map((i) => i.id === product.id ? { ...i, qty: i.qty + 1 } : i);
      return [...prev, { ...product, qty: 1 }];
    });
  }, []);

  const removeItem = useCallback((id) => {
    setCart((prev) => prev.filter((i) => i.id !== id));
  }, []);

  const updateQty = useCallback((id, delta) => {
    setCart((prev) =>
      prev.reduce((acc, i) => {
        if (i.id !== id) return [...acc, i];
        const newQty = i.qty + delta;
        if (newQty <= 0) return acc;
        return [...acc, { ...i, qty: newQty }];
      }, [])
    );
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const total = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const totalItems = cart.reduce((s, i) => s + i.qty, 0);
  const discount = total > 500 ? total * 0.1 : 0;
  const finalTotal = total - discount;

  return { cart, addItem, removeItem, updateQty, clearCart, total, totalItems, discount, finalTotal };
};

const SkeletonCard = () => (
  <div style={{
    background: "#fff",
    borderRadius: "16px",
    padding: "20px",
    display: "flex",
    flexDirection: "column",
    gap: "12px",
    boxShadow: "0 2px 12px rgba(0,0,0,0.06)",
  }}>
    {[{ h: 200 }, { h: 16, w: "70%" }, { h: 12, w: "90%" }, { h: 12, w: "50%" }, { h: 36 }].map((s, i) => (
      <div key={i} style={{
        height: s.h,
        width: s.w || "100%",
        borderRadius: 8,
        background: "linear-gradient(90deg, #f0f0f0 25%, #e8e8e8 50%, #f0f0f0 75%)",
        backgroundSize: "200% 100%",
        animation: "shimmer 1.4s infinite",
      }} />
    ))}
  </div>
);

const StarRating = ({ rate }) => {
  const full = Math.floor(rate);
  const half = rate % 1 >= 0.5;
  return (
    <div style={{ display: "flex", gap: 2, alignItems: "center" }}>
      {[...Array(5)].map((_, i) => (
        <span key={i} style={{
          fontSize: 12,
          color: i < full ? "#f59e0b" : (i === full && half) ? "#f59e0b" : "#d1d5db",
          opacity: (i === full && half) ? 0.6 : 1,
        }}>★</span>
      ))}
      <span style={{ fontSize: 11, color: "#9ca3af", marginLeft: 4 }}>{rate}</span>
    </div>
  );
};

const ProductCard = ({ product, onAdd, inCart }) => {
  const isOutOfStock = product.price > 100;
  const [imgLoaded, setImgLoaded] = useState(false);

  return (
    <div style={{
      background: "#fff",
      borderRadius: "20px",
      overflow: "hidden",
      boxShadow: "0 2px 16px rgba(0,0,0,0.07)",
      display: "flex",
      flexDirection: "column",
      transition: "transform 0.2s, box-shadow 0.2s",
      position: "relative",
    }}
      onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-4px)"; e.currentTarget.style.boxShadow = "0 8px 32px rgba(0,0,0,0.13)"; }}
      onMouseLeave={e => { e.currentTarget.style.transform = ""; e.currentTarget.style.boxShadow = "0 2px 16px rgba(0,0,0,0.07)"; }}
    >
      {isOutOfStock && (
        <div style={{
          position: "absolute", top: 12, right: 12, zIndex: 2,
          background: "#ef4444", color: "#fff",
          fontSize: 10, fontWeight: 700, letterSpacing: "0.08em",
          padding: "3px 8px", borderRadius: 20,
          fontFamily: "'DM Sans', sans-serif",
        }}>OUT OF STOCK</div>
      )}
      {inCart && !isOutOfStock && (
        <div style={{
          position: "absolute", top: 12, right: 12, zIndex: 2,
          background: "#10b981", color: "#fff",
          fontSize: 10, fontWeight: 700, letterSpacing: "0.08em",
          padding: "3px 8px", borderRadius: 20,
          fontFamily: "'DM Sans', sans-serif",
        }}>IN CART</div>
      )}
      <div style={{
        height: 200, background: "#f9f8f6", display: "flex",
        alignItems: "center", justifyContent: "center", padding: 24,
        position: "relative",
      }}>
        {!imgLoaded && (
          <div style={{
            position: "absolute", inset: 0,
            background: "linear-gradient(90deg, #f0f0f0 25%, #e8e8e8 50%, #f0f0f0 75%)",
            backgroundSize: "200% 100%",
            animation: "shimmer 1.4s infinite",
          }} />
        )}
        <img
          src={product.image}
          alt={product.title}
          onLoad={() => setImgLoaded(true)}
          style={{
            maxHeight: "100%", maxWidth: "100%", objectFit: "contain",
            opacity: imgLoaded ? 1 : 0, transition: "opacity 0.3s",
          }}
        />
      </div>
      <div style={{ padding: "16px 20px 20px", display: "flex", flexDirection: "column", flex: 1, gap: 8 }}>
        <span style={{
          fontSize: 10, fontWeight: 600, letterSpacing: "0.12em",
          color: "#c084fc", textTransform: "uppercase",
          fontFamily: "'DM Sans', sans-serif",
        }}>{product.category}</span>
        <h3 style={{
          margin: 0, fontSize: 14, fontWeight: 600, color: "#1a1a2e",
          fontFamily: "'Playfair Display', serif",
          lineHeight: 1.4,
          display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden",
        }}>{product.title}</h3>
        <p style={{
          margin: 0, fontSize: 12, color: "#9ca3af", lineHeight: 1.5,
          display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden",
          fontFamily: "'DM Sans', sans-serif",
        }}>{product.description}</p>
        <StarRating rate={product.rating.rate} />
        <div style={{ marginTop: "auto", display: "flex", alignItems: "center", justifyContent: "space-between", paddingTop: 12 }}>
          <span style={{
            fontFamily: "'Playfair Display', serif",
            fontSize: 22, fontWeight: 700, color: "#1a1a2e",
          }}>₹{(product.price * 83).toFixed(0)}</span>
          <button
            onClick={() => !isOutOfStock && onAdd(product)}
            disabled={isOutOfStock}
            style={{
              background: isOutOfStock ? "#e5e7eb" : "linear-gradient(135deg, #FFA500, #a855f7)",
              color: isOutOfStock ? "#9ca3af" : "#fff",
              border: "none", borderRadius: 12,
              padding: "8px 18px", fontSize: 13, fontWeight: 600,
              fontFamily: "'DM Sans', sans-serif",
              cursor: isOutOfStock ? "not-allowed" : "pointer",
              transition: "opacity 0.2s, transform 0.15s",
              letterSpacing: "0.02em",
            }}
            onMouseEnter={e => { if (!isOutOfStock) e.currentTarget.style.opacity = "0.85"; }}
            onMouseLeave={e => { e.currentTarget.style.opacity = "1"; }}
          >
            {isOutOfStock ? "Out of Stock" : inCart ? "Add More" : "+ Add"}
          </button>
        </div>
      </div>
    </div>
  );
};

const CartSidebar = ({ isOpen, onClose, cart, onAdd, onRemove, onUpdateQty, total, discount, finalTotal }) => (
  <>
    {isOpen && (
      <div onClick={onClose} style={{
        position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)",
        zIndex: 100, backdropFilter: "blur(2px)",
        animation: "fadeIn 0.2s ease",
      }} />
    )}
    <div style={{
      position: "fixed", top: 0, right: 0, bottom: 0,
      width: Math.min(420, window.innerWidth),
      background: "#fff",
      zIndex: 101,
      transform: isOpen ? "translateX(0)" : "translateX(100%)",
      transition: "transform 0.35s cubic-bezier(0.4, 0, 0.2, 1)",
      display: "flex", flexDirection: "column",
      boxShadow: "-8px 0 40px rgba(0,0,0,0.15)",
    }}>
      
      <div style={{
        padding: "24px 24px 20px",
        borderBottom: "1px solid #f3f4f6",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        background: "linear-gradient(135deg, #FFA50008, #a855f708)",
      }}>
        <div>
          <h2 style={{ margin: 0, fontFamily: "'Playfair Display', serif", fontSize: 22, color: "#1a1a2e" }}>
            Your Cart
          </h2>
          <p style={{ margin: "2px 0 0", fontSize: 13, color: "#9ca3af", fontFamily: "'DM Sans', sans-serif" }}>
            {cart.length} item{cart.length !== 1 ? "s" : ""}
          </p>
        </div>
        <button onClick={onClose} style={{
          background: "#f3f4f6", border: "none", borderRadius: 10,
          width: 36, height: 36, display: "flex", alignItems: "center", justifyContent: "center",
          cursor: "pointer", fontSize: 18, color: "#6b7280",
          transition: "background 0.2s",
        }}
          onMouseEnter={e => e.currentTarget.style.background = "#e5e7eb"}
          onMouseLeave={e => e.currentTarget.style.background = "#f3f4f6"}
        >✕</button>
      </div>

      <div style={{ flex: 1, overflowY: "auto", padding: "16px 24px", display: "flex", flexDirection: "column", gap: 12 }}>
        {cart.length === 0 ? (
          <div style={{ textAlign: "center", padding: "60px 20px", color: "#9ca3af" }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>🛒</div>
            <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 15 }}>Your cart is empty</p>
          </div>
        ) : cart.map((item) => (
          <div key={item.id} style={{
            display: "flex", gap: 12, padding: 14,
            background: "#fafafa", borderRadius: 14,
            border: "1px solid #f0f0f0",
          }}>
            <img src={item.image} alt={item.title} style={{
              width: 60, height: 60, objectFit: "contain",
              borderRadius: 10, background: "#fff", padding: 4,
              flexShrink: 0,
            }} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{
                margin: "0 0 4px", fontSize: 13, fontWeight: 600,
                color: "#1a1a2e", fontFamily: "'DM Sans', sans-serif",
                overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
              }}>{item.title}</p>
              <p style={{
                margin: "0 0 8px", fontSize: 14, fontWeight: 700,
                color: "#FFA500", fontFamily: "'Playfair Display', serif",
              }}>₹{(item.price * 83 * item.qty).toFixed(0)}</p>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 0, background: "#fff", borderRadius: 20, border: "1px solid #e5e7eb", overflow: "hidden" }}>
                  <button onClick={() => onUpdateQty(item.id, -1)} style={{
                    border: "none", background: "none", width: 28, height: 28,
                    cursor: "pointer", fontSize: 16, color: "#6b7280", display: "flex", alignItems: "center", justifyContent: "center",
                  }}>−</button>
                  <span style={{ fontSize: 13, fontWeight: 700, color: "#1a1a2e", minWidth: 20, textAlign: "center", fontFamily: "'DM Sans', sans-serif" }}>{item.qty}</span>
                  <button onClick={() => onUpdateQty(item.id, 1)} style={{
                    border: "none", background: "none", width: 28, height: 28,
                    cursor: "pointer", fontSize: 16, color: "#6b7280", display: "flex", alignItems: "center", justifyContent: "center",
                  }}>+</button>
                </div>
                <button onClick={() => onRemove(item.id)} style={{
                  border: "none", background: "#fee2e2", borderRadius: 8,
                  padding: "4px 10px", cursor: "pointer", fontSize: 11, color: "#ef4444",
                  fontWeight: 600, fontFamily: "'DM Sans', sans-serif",
                }}>Remove</button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {cart.length > 0 && (
        <div style={{
          padding: "20px 24px 28px",
          borderTop: "1px solid #f3f4f6",
          background: "linear-gradient(0deg, #faf9ff, #fff)",
        }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 16 }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14, color: "#6b7280", fontFamily: "'DM Sans', sans-serif" }}>
              <span>Subtotal</span>
              <span>₹{(total * 83).toFixed(0)}</span>
            </div>
            {discount > 0 && (
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14, color: "#10b981", fontFamily: "'DM Sans', sans-serif", fontWeight: 600 }}>
                <span>🎉 10% Discount</span>
                <span>−₹{(discount * 83).toFixed(0)}</span>
              </div>
            )}
            <div style={{ height: 1, background: "#f0f0f0", margin: "4px 0" }} />
            <div style={{ display: "flex", justifyContent: "space-between", fontFamily: "'Playfair Display', serif", fontSize: 20, fontWeight: 700, color: "#1a1a2e" }}>
              <span>Total</span>
              <span>₹{(finalTotal * 83).toFixed(0)}</span>
            </div>
            {discount > 0 && (
              <p style={{ margin: 0, fontSize: 12, color: "#10b981", fontFamily: "'DM Sans', sans-serif", textAlign: "center" }}>
                You saved ₹{(discount * 83).toFixed(0)} on this order!
              </p>
            )}
            {total <= 500 && (
              <p style={{ margin: 0, fontSize: 12, color: "#9ca3af", fontFamily: "'DM Sans', sans-serif", textAlign: "center" }}>
                Add ₹{((500 - total) * 83).toFixed(0)} more for 10% off!
              </p>
            )}
          </div>
          <button style={{
            width: "100%", padding: "14px", background: "linear-gradient(135deg, #FFA500, #a855f7)",
            color: "#fff", border: "none", borderRadius: 14,
            fontSize: 15, fontWeight: 700, fontFamily: "'DM Sans', sans-serif",
            cursor: "pointer", letterSpacing: "0.02em",
            boxShadow: "0 4px 20px rgba(124,58,237,0.35)",
            transition: "opacity 0.2s",
          }}
            onMouseEnter={e => e.currentTarget.style.opacity = "0.9"}
            onMouseLeave={e => e.currentTarget.style.opacity = "1"}
          >
            Checkout →
          </button>
        </div>
      )}
    </div>
  </>
);

export default function App() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cartOpen, setCartOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");

  const { cart, addItem, removeItem, updateQty, total, totalItems, discount, finalTotal } = useCart();

  useEffect(() => {
    fetch("http://localhost:5000/api/products")
      .then(r => r.json())
      .then(data => { setProducts(data); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const categories = ["all", ...new Set(products.map(p => p.category))];
  const filtered = products.filter(p => {
    const matchCat = category === "all" || p.category === category;
    const matchSearch = p.title.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  const cartIds = new Set(cart.map(i => i.id));

  return (
    <>
    

      <header style={{
        position: "sticky", top: 0, zIndex: 50,
        background: "rgba(255,255,255,0.92)", backdropFilter: "blur(12px)",
        borderBottom: "1px solid #f0eeff",
        padding: "0 32px",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        height: 68,
      }}>
        <div>
          <span style={{
            fontFamily: "'Playfair Display', serif",
            fontSize: 24, fontWeight: 700, color: "#FFA500",
            letterSpacing: "-0.02em",
          }}>GMT</span>
          <span style={{
            fontFamily: "'DM Sans', sans-serif",
            fontSize: 24, fontWeight: 400, color: "#1a1a2e",
          }}>Shop</span>
        </div>
        <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search products..."
            style={{
              border: "1.5px solid #e9e7ff", borderRadius: 12,
              padding: "8px 14px", fontSize: 13,
              background: "#faf9ff", outline: "none",
              fontFamily: "'DM Sans', sans-serif",
              width: 200,
              color: "#1a1a2e",
            }}
            onFocus={e => e.currentTarget.style.borderColor = "#a855f7"}
            onBlur={e => e.currentTarget.style.borderColor = "#e9e7ff"}
          />
          <button
            onClick={() => setCartOpen(true)}
            style={{
              position: "relative", background: "linear-gradient(135deg, #FFA500, #a855f7)",
              border: "none", borderRadius: 14,
              padding: "10px 20px", cursor: "pointer",
              display: "flex", alignItems: "center", gap: 8,
              color: "#fff", fontWeight: 600, fontSize: 14,
              fontFamily: "'DM Sans', sans-serif",
              boxShadow: "0 4px 16px rgba(124,58,237,0.3)",
              transition: "opacity 0.2s",
            }}
            onMouseEnter={e => e.currentTarget.style.opacity = "0.9"}
            onMouseLeave={e => e.currentTarget.style.opacity = "1"}
          >
            <span style={{ fontSize: 18 }}>🛒</span>
            Cart
            {totalItems > 0 && (
              <span style={{
                position: "absolute", top: -6, right: -6,
                background: "#ef4444", color: "#fff",
                borderRadius: "50%", width: 20, height: 20,
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 11, fontWeight: 700,
                border: "2px solid #fff",
                animation: "fadeIn 0.2s",
              }}>{totalItems}</span>
            )}
          </button>
        </div>
      </header>

      <main style={{ maxWidth: 1200, margin: "0 auto", padding: "32px 24px" }}>
       
        <div style={{ marginBottom: 32, textAlign: "center" }}>
          <h1 style={{
            fontFamily: "'Playfair Display', serif",
            fontSize: "clamp(32px, 5vw, 52px)",
            fontWeight: 700, color: "#1a1a2e", margin: "0 0 10px",
            letterSpacing: "-0.03em",
          }}>
            Discover Premium Products
          </h1>
          <p style={{ color: "#9ca3af", fontSize: 16, margin: 0 }}>
            Free 10% off when your order exceeds ₹41,500
          </p>
        </div>

        {!loading && (
          <div style={{ display: "flex", gap: 8, marginBottom: 28, flexWrap: "wrap", justifyContent: "center" }}>
            {categories.map(cat => (
              <button key={cat} onClick={() => setCategory(cat)} style={{
                padding: "7px 16px", borderRadius: 20, border: "1.5px solid",
                borderColor: category === cat ? "#FFA500" : "#e5e7eb",
                background: category === cat ? "#FFA500" : "#fff",
                color: category === cat ? "#fff" : "#6b7280",
                fontSize: 12, fontWeight: 600, cursor: "pointer",
                fontFamily: "'DM Sans', sans-serif",
                textTransform: "capitalize", letterSpacing: "0.04em",
                transition: "all 0.2s",
              }}>{cat}</button>
            ))}
          </div>
        )}

       
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))",
          gap: 24,
        }}>
          {loading
            ? [...Array(8)].map((_, i) => <SkeletonCard key={i} />)
            : filtered.map(product => (
              <ProductCard
                key={product.id}
                product={product}
                onAdd={addItem}
                inCart={cartIds.has(product.id)}
              />
            ))
          }
        </div>

        {!loading && filtered.length === 0 && (
          <div style={{ textAlign: "center", padding: "60px", color: "#9ca3af" }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>🔍</div>
            <p style={{ fontFamily: "'DM Sans', sans-serif" }}>No products found</p>
          </div>
        )}
      </main>

      <CartSidebar
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        cart={cart}
        onAdd={addItem}
        onRemove={removeItem}
        onUpdateQty={updateQty}
        total={total}
        discount={discount}
        finalTotal={finalTotal}
      />
    </>
  );
}