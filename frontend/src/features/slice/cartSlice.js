import { createSlice } from "@reduxjs/toolkit";

const STORAGE_KEY = "cart_items";

const initialState = {
  items: JSON.parse(localStorage.getItem(STORAGE_KEY)) || [],
};

const saveToStorage = (items) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
};

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    addItem: (state, action) => {
      const existing = state.items.find(i => i._id === action.payload._id);
      if (existing) {
        existing.qty += 1;
      } else {
        state.items.push({ ...action.payload, qty: 1 });
      }
      saveToStorage(state.items);
    },

    removeItem: (state, action) => {
      state.items = state.items.filter(i => i._id !== action.payload);
      saveToStorage(state.items);
    },

    updateQty: (state, action) => {
      const { id, delta } = action.payload;
      const item = state.items.find(i => i._id === id);
      if (item) {
        item.qty += delta;
        if (item.qty <= 0) {
          state.items = state.items.filter(i => i._id !== id);
        }
      }
      saveToStorage(state.items);
    },

    clearCart: (state) => {
      state.items = [];
      saveToStorage([]);
    },
  },
});

export const { addItem, removeItem, updateQty, clearCart } = cartSlice.actions;
export default cartSlice.reducer;