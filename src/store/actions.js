import { createAction } from '@reduxjs/toolkit';

// Dispatched once on app start with the data restored from storage.
export const hydrateApp = createAction('app/hydrate');
