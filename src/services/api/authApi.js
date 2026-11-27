import { api } from './apiSlice';

export const authApi = api.injectEndpoints({
  endpoints: (build) => ({
    // POST /auth/validate-alphacode?alphacode=1007 -> { businessName, callingName, businessLogo }
    validateAlphaCode: build.mutation({
      query: (alphacode) => ({
        url: '/auth/validate-alphacode',
        method: 'POST',
        params: { alphacode },
      }),
    }),

    // POST /auth/validate-username?username=..&alphaCode=..  (2xx = valid)
    validateUsername: build.mutation({
      query: ({ username, alphaCode }) => ({
        url: '/auth/validate-username',
        method: 'POST',
        params: { username, alphaCode },
      }),
    }),

    // POST /auth/login { alphacode, username, password } -> { message, user, postCheck, token }
    login: build.mutation({
      query: ({ alphacode, username, password }) => ({
        url: '/auth/login',
        method: 'POST',
        body: { alphacode, username, password },
      }),
    }),
  }),
});

export const {
  useValidateAlphaCodeMutation,
  useValidateUsernameMutation,
  useLoginMutation,
} = authApi;
