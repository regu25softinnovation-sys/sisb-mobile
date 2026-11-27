import { api } from './apiSlice';

/**
 * Customer side of the signing flow. These endpoints are anonymous: the 8-character code that the
 * cashier's web screen shows is the credential. They are mutations (not queries) on purpose, so the
 * one-time request data is never cached.
 */
export const customerSignApi = api.injectEndpoints({
  endpoints: (build) => ({
    // GET /customer-sign/{code} -> { businessName, customerName, customerIdNo(masked), customerPhone(masked),
    //                                itemDescription, amount, notes, expiresAtUtc }
    lookupSigningCode: build.mutation({
      query: (code) => ({ url: `/customer-sign/${encodeURIComponent(code)}`, method: 'GET' }),
    }),

    // POST /customer-sign/{code} { signatureSvg } -> attaches the live signature to the cashier's request
    submitCustomerSignature: build.mutation({
      query: ({ code, signatureSvg }) => ({
        url: `/customer-sign/${encodeURIComponent(code)}`,
        method: 'POST',
        body: { signatureSvg },
      }),
    }),
  }),
});

export const { useLookupSigningCodeMutation, useSubmitCustomerSignatureMutation } = customerSignApi;
