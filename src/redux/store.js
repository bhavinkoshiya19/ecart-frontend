import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice.js';
import cartReducer from './slices/cartSlice.js';
import productsReducer from './slices/productsSlice.js';
import toastReducer from './slices/toastSlice.js';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    cart: cartReducer,
    products: productsReducer,
    toast: toastReducer,
  },
});

store.subscribe(() => {
  localStorage.setItem('ecart-cart', JSON.stringify(store.getState().cart.items));
});
