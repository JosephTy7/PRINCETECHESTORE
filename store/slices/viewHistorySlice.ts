import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export interface ViewHistoryItem {
  id: number;
  name: string;
  price: number;
  image?: string;
  category?: string;
  viewedAt: number; // timestamp
}

export interface ViewHistoryState {
  items: ViewHistoryItem[];
  maxItems: number; // keep last N viewed products
}

const initialState: ViewHistoryState = {
  items: [],
  maxItems: 10, // store last 10 viewed products
};

const viewHistorySlice = createSlice({
  name: "viewHistory",
  initialState,
  reducers: {
    addToViewHistory: (
      state,
      action: PayloadAction<Omit<ViewHistoryItem, "viewedAt">>,
    ) => {
      const product = action.payload;

      // Remove if already exists (to update position)
      state.items = state.items.filter((item) => item.id !== product.id);

      // Add to beginning with current timestamp
      state.items.unshift({
        ...product,
        viewedAt: Date.now(),
      });

      // Keep only maxItems
      if (state.items.length > state.maxItems) {
        state.items = state.items.slice(0, state.maxItems);
      }
    },

    clearViewHistory: (state) => {
      state.items = [];
    },

    removeFromViewHistory: (state, action: PayloadAction<number>) => {
      state.items = state.items.filter((item) => item.id !== action.payload);
    },
  },
});

export const { addToViewHistory, clearViewHistory, removeFromViewHistory } =
  viewHistorySlice.actions;

export default viewHistorySlice.reducer;
