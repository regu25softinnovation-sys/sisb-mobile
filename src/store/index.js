import { configureStore } from '@reduxjs/toolkit';
import { setupListeners } from '@reduxjs/toolkit/query';
import { api } from '../services/api/apiSlice';
import authReducer from './authSlice';
import uiReducer from './uiSlice';
import draftReducer from './draftSlice';
import { savePersisted } from './persist';

export const store = configureStore({
  reducer: {
    [api.reducerPath]: api.reducer,
    auth: authReducer,
    ui: uiReducer,
    draft: draftReducer,
  },
  middleware: (getDefault) => getDefault().concat(api.middleware),
});

setupListeners(store.dispatch);

// Persist auth + theme (debounced) so the session survives app restarts.
// The draft (customer data + signature) is never written to disk.
let timer;
store.subscribe(() => {
  clearTimeout(timer);
  timer = setTimeout(() => {
    const { auth, ui } = store.getState();
    savePersisted({ auth, ui });
  }, 300);
});
