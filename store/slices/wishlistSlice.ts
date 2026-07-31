import { logger } from "@/lib/logger";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { apiClient } from "../../services/api/client";

export interface WishlistItem {
  id: number;
  product: number;
  added_at?: string;
}

export interface Wishlist {
  id: number;
  user: number;
  products: WishlistItem[];
  created_at: string;
  updated_at: string;
}

interface WishlistState {
  wishlist: Wishlist | null;
  items: number[]; // product ids for quick check
  loading: boolean;
  error: string | null;
}

const initialState: WishlistState = {
  wishlist: null,
  items: [],
  loading: false,
  error: null,
};

// Fetch user's wishlist
export const fetchWishlist = createAsyncThunk(
  "wishlist/fetchWishlist",
  async (_, { rejectWithValue }) => {
    try {
      // Check if user is authenticated before attempting to fetch wishlist
      const accessToken = await AsyncStorage.getItem("access_token");
      if (!accessToken) {
        logger.debug("[WishlistSlice] No access token, skipping wishlist fetch");
        return rejectWithValue("User not authenticated");
      }

      logger.debug("[WishlistSlice] Fetching wishlist");
      const response = await apiClient.get<Wishlist>("wishlists/me/");
      return response;
    } catch (error: any) {
      logger.error("[WishlistSlice] Failed to fetch wishlist:", error);
      return rejectWithValue(error.message || "Failed to fetch wishlist");
    }
  },
);

// Add product to wishlist
export const addToWishlistAPI = createAsyncThunk(
  "wishlist/addToWishlist",
  async (productId: number, { getState, rejectWithValue }) => {
    try {
      // Check if user is authenticated
      const accessToken = await AsyncStorage.getItem("access_token");
      if (!accessToken) {
        return rejectWithValue("User not authenticated");
      }

      const state = getState() as any;
      const wishlistId = state.wishlist.wishlist?.id;
      if (!wishlistId) {
        throw new Error("No wishlist found");
      }
      await apiClient.post(`wishlists/${wishlistId}/add_product/`, {
        product_id: productId,
      });
      return productId;
    } catch (error: any) {
      return rejectWithValue(error.message || "Failed to add to wishlist");
    }
  },
);

// Remove product from wishlist
export const removeFromWishlistAPI = createAsyncThunk(
  "wishlist/removeFromWishlist",
  async (productId: number, { getState, rejectWithValue }) => {
    try {
      // Check if user is authenticated
      const accessToken = await AsyncStorage.getItem("access_token");
      if (!accessToken) {
        return rejectWithValue("User not authenticated");
      }

      const state = getState() as any;
      const wishlistId = state.wishlist.wishlist?.id;
      if (!wishlistId) {
        throw new Error("No wishlist found");
      }
      await apiClient.post(`wishlists/${wishlistId}/remove_product/`, {
        product_id: productId,
      });
      return productId;
    } catch (error: any) {
      return rejectWithValue(error.message || "Failed to remove from wishlist");
    }
  },
);

const wishlistSlice = createSlice({
  name: "wishlist",
  initialState,
  reducers: {
    clearWishlist: (state) => {
      state.wishlist = null;
      state.items = [];
    },
  },
  extraReducers: (builder) => {
    // Fetch wishlist
    builder
      .addCase(fetchWishlist.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchWishlist.fulfilled, (state, action) => {
        state.loading = false;
        state.wishlist = action.payload;
        // Handle both cases: array of IDs or array of objects with product property
        const products = action.payload.products || action.payload;
        state.items = Array.isArray(products)
          ? products.map((item) => {
              if (typeof item === "number") {
                return item;
              }
              return typeof item.product === "object"
                ? item.product.id
                : item.product;
            })
          : [];
      })
      .addCase(fetchWishlist.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Add to wishlist
    builder
      .addCase(addToWishlistAPI.pending, (state) => {
        state.error = null;
      })
      .addCase(addToWishlistAPI.fulfilled, (state, action) => {
        if (!state.items.includes(action.payload)) {
          state.items.push(action.payload);
        }
      })
      .addCase(addToWishlistAPI.rejected, (state, action) => {
        state.error = action.payload as string;
      });

    // Remove from wishlist
    builder
      .addCase(removeFromWishlistAPI.pending, (state) => {
        state.error = null;
      })
      .addCase(removeFromWishlistAPI.fulfilled, (state, action) => {
        state.items = state.items.filter((id) => id !== action.payload);
      })
      .addCase(removeFromWishlistAPI.rejected, (state, action) => {
        state.error = action.payload as string;
      });
  },
});

export const { clearWishlist } = wishlistSlice.actions;
export default wishlistSlice.reducer;
