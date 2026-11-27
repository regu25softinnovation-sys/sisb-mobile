import { createSlice } from '@reduxjs/toolkit';
import { uuidv4 } from '../utils/uuid';

const fresh = () => ({
  clientRequestId: uuidv4(),
  customerName: '',
  customerIdNo: '',
  customerPhone: '',
  itemDescription: '',
  amount: '',
  notes: '',
  signatureSvg: null,
  signedAtUtc: null,
});

/**
 * The submission being prepared. The cashier fills the form, the customer signs,
 * and the whole draft is sent in one request. It is intentionally NOT persisted.
 */
const draftSlice = createSlice({
  name: 'draft',
  initialState: fresh(),
  reducers: {
    updateDraft(state, { payload }) {
      Object.assign(state, payload);
      // The signature belongs to the details the customer saw: any change voids it.
      state.signatureSvg = null;
      state.signedAtUtc = null;
    },
    setSignature(state, { payload }) {
      state.signatureSvg = payload.svg;
      state.signedAtUtc = payload.signedAtUtc;
    },
    clearSignature(state) {
      state.signatureSvg = null;
      state.signedAtUtc = null;
    },
    resetDraft: () => fresh(),
  },
  extraReducers: (builder) => {
    // Never keep a customer's data or signature after the cashier signs out.
    builder.addCase('auth/logout', () => fresh());
  },
});

export const { updateDraft, setSignature, clearSignature, resetDraft } = draftSlice.actions;
export const selectDraft = (state) => state.draft;
export default draftSlice.reducer;
