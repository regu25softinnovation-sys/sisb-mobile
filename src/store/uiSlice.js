import { createSlice } from '@reduxjs/toolkit';
import { hydrateApp } from './actions';

const uiSlice = createSlice({
  name: 'ui',
  initialState: {
    themeMode: 'system', // 'light' | 'dark' | 'system'
  },
  reducers: {
    setThemeMode(state, action) {
      state.themeMode = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder.addCase(hydrateApp, (state, { payload }) => {
      if (payload?.ui?.themeMode) state.themeMode = payload.ui.themeMode;
    });
  },
});

export const { setThemeMode } = uiSlice.actions;
export const selectThemeMode = (state) => state.ui.themeMode;
export default uiSlice.reducer;
