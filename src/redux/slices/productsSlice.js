import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import api, { getApiError } from '../../services/api.js';

export const fetchProducts = createAsyncThunk(
  'products/fetch',
  async ({ page, params, queryKey }, { rejectWithValue }) => {
    try {
      const { data } = await api.get('/products', { params: { ...params, page, limit: 10 } });
      return { ...data, page, queryKey };
    } catch (error) {
      return rejectWithValue({ message: getApiError(error), page, queryKey });
    }
  },
  {
    condition: ({ page, queryKey }, { getState }) => {
      const state = getState().products;
      if (state.queryKey !== queryKey || state.status === 'loading') return false;
      if (page > 1 && (!state.hasMore || state.pagesLoaded.includes(page))) return false;
      return true;
    },
  }
);

export const fetchCategories = createAsyncThunk('products/categories', async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.get('/products/categories');
    return data.categories;
  } catch (error) {
    return rejectWithValue(getApiError(error));
  }
});

const productsSlice = createSlice({
  name: 'products',
  initialState: {
    items: [],
    status: 'idle',
    error: null,
    hasMore: true,
    pagesLoaded: [],
    queryKey: '',
    categories: [],
  },
  reducers: {
    resetProducts(state, action) {
      state.items = [];
      state.status = 'idle';
      state.error = null;
      state.hasMore = true;
      state.pagesLoaded = [];
      state.queryKey = action.payload;
    },
  },
  extraReducers(builder) {
    builder
      .addCase(fetchProducts.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        if (state.queryKey !== action.payload.queryKey) return;
        const ids = new Set(state.items.map((product) => product._id));
        state.items.push(...action.payload.products.filter((product) => !ids.has(product._id)));
        state.pagesLoaded.push(action.payload.page);
        state.hasMore = action.payload.hasMore;
        state.status = 'idle';
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        if (action.meta.condition) return;
        if (action.payload?.queryKey !== state.queryKey) return;
        state.status = 'idle';
        state.error = action.payload?.message || action.error.message;
      })
      .addCase(fetchCategories.fulfilled, (state, action) => {
        state.categories = action.payload;
      });
  },
});

export const { resetProducts } = productsSlice.actions;
export default productsSlice.reducer;
