// src/features/slice/wishlistSlice.js
import { createSlice } from "@reduxjs/toolkit";

const STORAGE_KEY = "wishlist_items";

const initialState = {
  items: JSON.parse(localStorage.getItem(STORAGE_KEY)) || [],
};

const save = (items) => localStorage.setItem(STORAGE_KEY, JSON.stringify(items));

const wishlistSlice = createSlice({
  name: "wishlist",
  initialState,
  reducers: {
    toggleWishlist: (state, action) => {
      const exists = state.items.find(i => i._id === action.payload._id);
      if (exists) {
        state.items = state.items.filter(i => i._id !== action.payload._id);
      } else {
        state.items.push(action.payload);
      }
      save(state.items);
    },
    removeFromWishlist: (state, action) => {
      state.items = state.items.filter(i => i._id !== action.payload);
      save(state.items);
    },
    clearWishlist: (state) => {
      state.items = [];
      save([]);
    },
  },
});

export const { toggleWishlist, removeFromWishlist, clearWishlist } = wishlistSlice.actions;
export default wishlistSlice.reducer;