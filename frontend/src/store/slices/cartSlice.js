import { createSlice } from '@reduxjs/toolkit';

const cartSlice = createSlice({
  name: 'cart',
  initialState: {
    cartItems: [],
    hotelId: null, // Ensure cart is only from one hotel at a time
  },
  reducers: {
    addToCart: (state, action) => {
      const item = action.payload;
      
      // If adding from a different hotel, clear cart first or reject
      if (state.hotelId && state.hotelId !== item.hotel) {
        // Simple approach: replace cart if different hotel
        state.cartItems = [];
      }
      
      state.hotelId = item.hotel;

      const existItem = state.cartItems.find((x) => x.dish === item.dish);

      if (existItem) {
        state.cartItems = state.cartItems.map((x) =>
          x.dish === existItem.dish ? { ...x, qty: x.qty + 1 } : x
        );
      } else {
        state.cartItems.push({ ...item, qty: 1 });
      }
    },
    removeFromCart: (state, action) => {
      state.cartItems = state.cartItems.filter((x) => x.dish !== action.payload);
      if (state.cartItems.length === 0) {
        state.hotelId = null;
      }
    },
    decreaseQty: (state, action) => {
      const existItem = state.cartItems.find((x) => x.dish === action.payload);
      if (existItem && existItem.qty > 1) {
        state.cartItems = state.cartItems.map((x) =>
          x.dish === existItem.dish ? { ...x, qty: x.qty - 1 } : x
        );
      } else {
        state.cartItems = state.cartItems.filter((x) => x.dish !== action.payload);
        if (state.cartItems.length === 0) state.hotelId = null;
      }
    },
    clearCart: (state) => {
      state.cartItems = [];
      state.hotelId = null;
    },
  },
});

export const { addToCart, removeFromCart, decreaseQty, clearCart } = cartSlice.actions;

export default cartSlice.reducer;
