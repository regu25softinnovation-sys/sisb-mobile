import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQuery } from './baseQuery';

// Single API slice for the whole app. Feature endpoints are added with
// api.injectEndpoints(...) in authApi.js and submissionsApi.js.
export const api = createApi({
  reducerPath: 'api',
  baseQuery,
  tagTypes: ['Submission'],
  endpoints: () => ({}),
});
