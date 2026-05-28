import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchProducts } from "../features/slice/productSlice";
import Header from "../Components/layout/Header";
import ProductGrid from "../Components/product/ProductGrid";
import CartSidebar from "../Components/cart/CartSidebar";

export default function Home() {
  const dispatch = useDispatch();
  const { list, loading } = useSelector(state => state.products);

  const [cartOpen, setCartOpen] = useState(false);
  const [search, setSearch] = useState("");

  useEffect(() => {
    dispatch(fetchProducts());
  }, []);

  const filtered = list.filter(p =>
    p.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <>
      <Header
        onCartToggle={() => setCartOpen(prev => !prev)}
        search={search}
        setSearch={setSearch}
      />

      <div className="p-6 max-w-6xl mx-auto">
        <ProductGrid products={filtered} loading={loading} />
      </div>

      <CartSidebar open={cartOpen} onClose={() => setCartOpen(false)} />
    </>
  );
}