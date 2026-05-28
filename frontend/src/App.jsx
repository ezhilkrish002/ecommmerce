// src/App.jsx
import { Routes, Route } from "react-router-dom";
import Home             from "./pages/Home";
import AuthPage         from "./pages/Auth";
import AdminAuth        from "./admin/AdminAuth";
import MyProfile        from "./pages/Profile";
import MyOrders         from "./pages/Order";
import Wishlist         from "./pages/Wishlist";
import Checkout         from "./pages/Checkout";
import AdminDashboard   from "./pages/AdminDashboard";
import ProtectedRoute   from "./Components/ProtectedRoute"; // capital C

export default function App() {
  return (
    <Routes>
      {/* ── Public ── */}
      <Route path="/login"        element={<AuthPage />} />
      <Route path="/admin/login"  element={<AdminAuth />} />

      {/* ── Customer protected ── */}
      <Route path="/"         element={<ProtectedRoute><Home /></ProtectedRoute>} />
      <Route path="/profile"  element={<ProtectedRoute><MyProfile /></ProtectedRoute>} />
      <Route path="/orders"   element={<ProtectedRoute><MyOrders /></ProtectedRoute>} />
      <Route path="/wishlist" element={<ProtectedRoute><Wishlist /></ProtectedRoute>} />
      <Route path="/checkout" element={<ProtectedRoute><Checkout /></ProtectedRoute>} />

      {/* ── Admin protected ── */}
      <Route path="/admin"    element={<ProtectedRoute admin><AdminDashboard /></ProtectedRoute>} />
    </Routes>
  );
}