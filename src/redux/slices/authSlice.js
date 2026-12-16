import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import api, { getApiError } from '../../services/api.js';

function readUser() {
  try {
    return JSON.parse(localStorage.getItem('ecart-user') || 'null');
  } catch {
    return null;
  }
}

export const signIn = createAsyncThunk('auth/signIn', async (credentials, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/auth/login', credentials);
    return data;
  } catch (error) {
    return rejectWithValue(getApiError(error));
  }
});

export const signUp = createAsyncThunk('auth/signUp', async (details, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/auth/register', details);
    return data;
  } catch (error) {
    return rejectWithValue(getApiError(error));
  }
});

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: readUser(),
    status: 'idle',
    error: null,
  },
  reducers: {
    signOut(state) {
      state.user = null;
      state.status = 'idle';
      localStorage.removeItem('ecart-user');
      localStorage.removeItem('ecart-token');
    },
    clearAuthError(state) {
      state.error = null;
    },
  },
  extraReducers(builder) {
    builder
      .addCase(signIn.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(signUp.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addMatcher((action) => signIn.fulfilled.match(action) || signUp.fulfilled.match(action), (state, action) => {
        state.status = 'idle';
        state.user = action.payload.user;
        localStorage.setItem('ecart-user', JSON.stringify(action.payload.user));
        localStorage.setItem('ecart-token', action.payload.token);
      })
      .addMatcher((action) => signIn.rejected.match(action) || signUp.rejected.match(action), (state, action) => {
        state.status = 'idle';
        state.error = action.payload;
      });
  },
});

export const { signOut, clearAuthError } = authSlice.actions;
export default authSlice.reducer;
