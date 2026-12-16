import { createSlice } from '@reduxjs/toolkit';

function readCart() {
  try {
    return JSON.parse(localStorage.getItem('ecart-cart') || '[]');
  } catch {
    return [];
  }
}

const cartSlice = createSlice({
  name: 'cart',
  initialState: { items: readCart() },
  reducers: {
    addToCart(state, action) {
      const { product, quantity = 1 } = action.payload;
      const existing = state.items.find((item) => item.product._id === product._id);
      if (existing) {
        existing.quantity = Math.min(product.stock, existing.quantity + quantity);
      } else {
        state.items.push({ product, quantity: Math.min(product.stock, quantity) });
      }
    },
    setQuantity(state, action) {
      const { productId, quantity } = action.payload;
      const item = state.items.find((entry) => entry.product._id === productId);
      if (!item) return;
      if (quantity <= 0) state.items = state.items.filter((entry) => entry.product._id !== productId);
      else item.quantity = Math.min(item.product.stock, quantity);
    },
    removeFromCart(state, action) {
      state.items = state.items.filter((item) => item.product._id !== action.payload);
    },
    clearCart(state) {
      state.items = [];
    },
  },
});

export const { addToCart, setQuantity, removeFromCart, clearCart } = cartSlice.actions;
export default cartSlice.reducer;
