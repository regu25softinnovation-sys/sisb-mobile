import { createSlice } from '@reduxjs/toolkit';
import { hydrateApp } from './actions';
import { authApi } from '../services/api/authApi';

const initialState = {
  alphaCode: null,
  business: null, // { businessName, callingName, businessLogo }
  user: null,
  postCheck: null,
  token: null,
  tokenExpiresAtUtc: null,
  isAuthenticated: false,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout: () => initialState,
  },
  extraReducers: (builder) => {
    builder
      .addCase(hydrateApp, (state, { payload }) => {
        const saved = payload?.auth;
        if (!saved) return;
        // Do not restore an expired session.
        const expired = saved.tokenExpiresAtUtc && new Date(saved.tokenExpiresAtUtc) <= new Date();
        if (!expired) Object.assign(state, saved);
      })
      .addMatcher(authApi.endpoints.validateAlphaCode.matchFulfilled, (state, { payload, meta }) => {
        state.alphaCode = meta.arg.originalArgs;
        state.business = payload;
      })
      .addMatcher(authApi.endpoints.login.matchFulfilled, (state, { payload, meta }) => {
        state.alphaCode = meta.arg.originalArgs.alphacode;
        state.user = payload.user;
        state.postCheck = payload.postCheck ?? null;
        state.token = payload.token;
        state.tokenExpiresAtUtc = payload.tokenExpiresAtUtc;
        state.isAuthenticated = !!payload.token;
      });
  },
});

export const { logout } = authSlice.actions;

export const selectAuth = (state) => state.auth;
export const selectIsAuthenticated = (state) => state.auth.isAuthenticated;
export const selectUser = (state) => state.auth.user;
export const selectBusiness = (state) => state.auth.business;
export const selectPostCheck = (state) => state.auth.postCheck;

export default authSlice.reducer;
