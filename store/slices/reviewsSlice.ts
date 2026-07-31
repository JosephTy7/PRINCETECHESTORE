import { logger } from "@/lib/logger";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { apiClient } from "../../services/api/client";

export interface ReviewsState {
  totalReviews: number;
  loading: boolean;
  error: string | null;
}

const initialState: ReviewsState = {
  totalReviews: 0,
  loading: false,
  error: null,
};

// Get review count
export const fetchReviewCount = createAsyncThunk(
  "reviews/fetchReviewCount",
  async (_, { rejectWithValue }) => {
    try {
      // Check if user is authenticated
      const accessToken = await AsyncStorage.getItem("access_token");
      if (!accessToken) {
        return rejectWithValue("User not authenticated");
      }

      const response = await apiClient.get<{ total_reviews: number }>(
        "/reviews/count/",
      );
      return response.total_reviews;
    } catch (error: any) {
      return rejectWithValue(error.message || "Failed to fetch review count");
    }
  },
);

// Submit a review
export const submitReview = createAsyncThunk(
  "reviews/submitReview",
  async (
    {
      productId,
      rating,
      comment,
    }: { productId: number; rating: number; comment: string },
    { rejectWithValue },
  ) => {
    try {
      // Check if user is authenticated
      const accessToken = await AsyncStorage.getItem("access_token");
      if (!accessToken) {
        return rejectWithValue("User not authenticated");
      }

      const response = await apiClient.post("/reviews/", {
        product: productId,
        rating,
        review: comment,
      });
      return response.data || { success: true }; // Return success indicator
    } catch (error: any) {
      logger.error("Submit review API error:", error);
      return rejectWithValue(
        error.response?.data?.message ||
          error.response?.data?.error ||
          error.message ||
          "Failed to submit review",
      );
    }
  },
);

const reviewsSlice = createSlice({
  name: "reviews",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchReviewCount.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchReviewCount.fulfilled, (state, action) => {
        state.loading = false;
        state.totalReviews = action.payload;
      })
      .addCase(fetchReviewCount.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(submitReview.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(submitReview.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(submitReview.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export default reviewsSlice.reducer;
