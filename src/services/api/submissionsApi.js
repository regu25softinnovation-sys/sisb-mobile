import { api } from './apiSlice';

export const submissionsApi = api.injectEndpoints({
  endpoints: (build) => ({
    // POST /submissions - cashier data + customer's signature in one request.
    createSubmission: build.mutation({
      query: (body) => ({ url: '/submissions', method: 'POST', body }),
      invalidatesTags: [{ type: 'Submission', id: 'LIST' }],
    }),

    // GET /submissions?page=1&pageSize=20 (no signature in the list)
    getSubmissions: build.query({
      query: ({ page = 1, pageSize = 20 } = {}) => ({
        url: '/submissions',
        params: { page, pageSize },
      }),
      providesTags: (result) => [
        { type: 'Submission', id: 'LIST' },
        ...(result?.items ?? []).map((s) => ({ type: 'Submission', id: s.id })),
      ],
    }),

    // GET /submissions/{id} - includes the signature SVG
    getSubmission: build.query({
      query: (id) => `/submissions/${id}`,
      providesTags: (result, error, id) => [{ type: 'Submission', id }],
    }),
  }),
});

export const {
  useCreateSubmissionMutation,
  useGetSubmissionsQuery,
  useGetSubmissionQuery,
} = submissionsApi;
