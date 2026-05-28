// src/features/auth/authSlice.js
import { createSlice } from "@reduxjs/toolkit";

// ── Persist user + token across page refreshes ───────────────────────────────
// Without this, every F5 logs the user out because Redux resets to initialState
const saved = (() => {
  try { return JSON.parse(localStorage.getItem("auth")) || {}; }
  catch { return {}; }
})();

const authSlice = createSlice({
  name: "auth",
  initialState: {
    // Rehydrate from localStorage on startup
    user:  saved.user  || null,   // { uid, name, email, photoURL, isAdmin? }
    token: saved.token || null,   // JWT from backend (null if Firebase-only)
  },
  reducers: {
    loginSuccess: (state, action) => {
      // Auth.jsx dispatches: loginSuccess({ user: { uid, name, email, photoURL } })
      // Backend dispatches: loginSuccess({ _id, name, email, token, isAdmin, photoURL })
      // Handle BOTH shapes safely:
      if (action.payload.user) {
        // Firebase-only shape: { user: { uid, name, email, photoURL } }
        state.user  = action.payload.user;
        state.token = action.payload.token ?? null;
      } else {
        // Backend shape: { _id, name, email, token, isAdmin, photoURL }
        const { token, ...user } = action.payload;
        state.user  = user;
        state.token = token ?? null;
      }
      // Persist to localStorage
      localStorage.setItem("auth", JSON.stringify({ user: state.user, token: state.token }));
    },
    logout: (state) => {
      state.user  = null;
      state.token = null;
      localStorage.removeItem("auth");
    },
  },
});

export const { loginSuccess, logout } = authSlice.actions;
export default authSlice.reducer;