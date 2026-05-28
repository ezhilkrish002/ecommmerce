import { configureStore } from "@reduxjs/toolkit";
import cartReducer from "../slice/cartSlice";
import productReducer from "../slice/productSlice";
import authReducer from "../auth/authSlice";
import wishlistReducer from "../slice/wishlistSlice";
export const store = configureStore({
  reducer: {
    cart: cartReducer,
    products: productReducer,
    auth: authReducer,
    wishlist: wishlistReducer,
  },
});