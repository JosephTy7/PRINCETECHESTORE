import { createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import { marketplaceApi } from "../../services/api/marketplace";
import type {
    Order as AppOrder,
    Product as AppProduct,
} from "../../types/product";
// Marketplace-specific types previously came from mock data. Use app types
// where available and fall back to `any` for seller/admin shapes.
type MockProduct = AppProduct;
type MockOrder = AppOrder;
type MockSeller = any;
type MockMerchantApplication = any;
type MockAnalytics = any;

interface MarketplaceState {
  // Sellers
  sellers: MockSeller[];
  featuredSellers: MockSeller[];
  selectedSeller: MockSeller | null;
  sellerProducts: MockProduct[];
  sellerOrders: MockOrder[];
  sellerAnalytics: MockAnalytics | null;
  sellerLoading: boolean;

  // Merchant Applications
  merchantApplications: MockMerchantApplication[];
  pendingApplications: MockMerchantApplication[];
  applicationLoading: boolean;

  // Products (marketplace)
  marketplaceProducts: MockProduct[];
  selectedProduct: (MockProduct & { galleryImages?: string[] }) | null;
  productLoading: boolean;

  // Admin
  adminStats: any;
  adminRevenueChart: any[];
  adminLoading: boolean;

  // UI State
  viewMode: "buyer" | "seller" | "admin";
  error: string | null;
}

const initialState: MarketplaceState = {
  sellers: [],
  featuredSellers: [],
  selectedSeller: null,
  sellerProducts: [],
  sellerOrders: [],
  sellerAnalytics: null,
  sellerLoading: false,

  merchantApplications: [],
  pendingApplications: [],
  applicationLoading: false,

  marketplaceProducts: [],
  selectedProduct: null,
  productLoading: false,

  adminStats: null,
  adminRevenueChart: [],
  adminLoading: false,

  viewMode: "buyer",
  error: null,
};

// ============================================================================
// SELLER THUNKS
// ============================================================================

export const fetchAllSellers = createAsyncThunk(
  "marketplace/fetchAllSellers",
  async (_, { rejectWithValue }) => {
    try {
      return await marketplaceApi.getAllSellers();
    } catch (err: any) {
      return rejectWithValue(err.message || "Failed to fetch sellers");
    }
  },
);

export const fetchFeaturedSellers = createAsyncThunk(
  "marketplace/fetchFeaturedSellers",
  async (limit: number = 4, { rejectWithValue }) => {
    try {
      return await marketplaceApi.getFeaturedSellers(limit);
    } catch (err: any) {
      return rejectWithValue(err.message || "Failed to fetch featured sellers");
    }
  },
);

export const fetchSellerById = createAsyncThunk(
  "marketplace/fetchSellerById",
  async (sellerId: string, { rejectWithValue }) => {
    try {
      return await marketplaceApi.getSeller(sellerId);
    } catch (err: any) {
      return rejectWithValue(err.message || "Failed to fetch seller");
    }
  },
);

export const fetchSellerProducts = createAsyncThunk(
  "marketplace/fetchSellerProducts",
  async (sellerId: string, { rejectWithValue }) => {
    try {
      return await marketplaceApi.getSellerProducts(sellerId);
    } catch (err: any) {
      return rejectWithValue(err.message || "Failed to fetch seller products");
    }
  },
);

export const fetchSellerOrders = createAsyncThunk(
  "marketplace/fetchSellerOrders",
  async (sellerId: string, { rejectWithValue }) => {
    try {
      return await marketplaceApi.getSellerOrders(sellerId);
    } catch (err: any) {
      return rejectWithValue(err.message || "Failed to fetch seller orders");
    }
  },
);

export const fetchSellerAnalytics = createAsyncThunk(
  "marketplace/fetchSellerAnalytics",
  async (sellerId: string, { rejectWithValue }) => {
    try {
      // Analytics endpoint may not exist; attempt admin analytics and filter, or return empty
      const resp = await marketplaceApi
        .getPlatformAnalytics()
        .catch(() => null);
      return resp ?? null;
    } catch (err: any) {
      return rejectWithValue(err.message || "Failed to fetch analytics");
    }
  },
);

export const createSellerProduct = createAsyncThunk(
  "marketplace/createSellerProduct",
  async (
    data: Omit<
      MockProduct,
      "id" | "createdAt" | "updatedAt" | "rating" | "reviews" | "stockStatus"
    >,
    { rejectWithValue },
  ) => {
    try {
      return await marketplaceApi.createProduct(data);
    } catch (err: any) {
      return rejectWithValue(err.message || "Failed to create product");
    }
  },
);

export const updateSellerProduct = createAsyncThunk(
  "marketplace/updateSellerProduct",
  async (
    { id, data }: { id: string; data: Partial<MockProduct> },
    { rejectWithValue },
  ) => {
    try {
      return await marketplaceApi.updateProduct(id, data);
    } catch (err: any) {
      return rejectWithValue(err.message || "Failed to update product");
    }
  },
);

export const deleteSellerProduct = createAsyncThunk(
  "marketplace/deleteSellerProduct",
  async (productId: string, { rejectWithValue }) => {
    try {
      await marketplaceApi.deleteProduct(productId);
      return productId;
    } catch (err: any) {
      return rejectWithValue(err.message || "Failed to delete product");
    }
  },
);

export const updateSellerOrderStatus = createAsyncThunk(
  "marketplace/updateSellerOrderStatus",
  async (
    { orderId, status }: { orderId: string; status: MockOrder["status"] },
    { rejectWithValue },
  ) => {
    try {
      return await marketplaceApi.updateOrderStatus(orderId, status);
    } catch (err: any) {
      return rejectWithValue(err.message || "Failed to update order status");
    }
  },
);

// ============================================================================
// MERCHANT APPLICATION THUNKS
// ============================================================================

export const submitMerchantApplication = createAsyncThunk(
  "marketplace/submitMerchantApplication",
  async (data: any, { rejectWithValue }) => {
    try {
      return await marketplaceApi.submitApplication(data);
    } catch (err: any) {
      return rejectWithValue(err.message || "Failed to submit application");
    }
  },
);

export const fetchPendingApplications = createAsyncThunk(
  "marketplace/fetchPendingApplications",
  async (_, { rejectWithValue }) => {
    try {
      return await marketplaceApi.getPendingApplications();
    } catch (err: any) {
      return rejectWithValue(err.message || "Failed to fetch applications");
    }
  },
);

export const fetchAllApplications = createAsyncThunk(
  "marketplace/fetchAllApplications",
  async (_, { rejectWithValue }) => {
    try {
      return await marketplaceApi.getApplications();
    } catch (err: any) {
      return rejectWithValue(err.message || "Failed to fetch applications");
    }
  },
);

export const approveApplication = createAsyncThunk(
  "marketplace/approveApplication",
  async (applicationId: string, { rejectWithValue }) => {
    try {
      return await marketplaceApi.approveApplication(applicationId);
    } catch (err: any) {
      return rejectWithValue(err.message || "Failed to approve application");
    }
  },
);

export const rejectApplication = createAsyncThunk(
  "marketplace/rejectApplication",
  async (applicationId: string, { rejectWithValue }) => {
    try {
      return await marketplaceApi.rejectApplication(applicationId);
    } catch (err: any) {
      return rejectWithValue(err.message || "Failed to reject application");
    }
  },
);

export const suspendSeller = createAsyncThunk(
  "marketplace/suspendSeller",
  async (sellerId: string, { rejectWithValue }) => {
    try {
      return await marketplaceApi.suspendSeller(sellerId);
    } catch (err: any) {
      return rejectWithValue(err.message || "Failed to suspend seller");
    }
  },
);

// ============================================================================
// PRODUCT / GALLERY THUNKS
// ============================================================================

export const fetchMarketplaceProducts = createAsyncThunk(
  "marketplace/fetchMarketplaceProducts",
  async (_, { rejectWithValue }) => {
    try {
      return await marketplaceApi.getAllProducts();
    } catch (err: any) {
      return rejectWithValue(err.message || "Failed to fetch products");
    }
  },
);

export const fetchProductWithGallery = createAsyncThunk(
  "marketplace/fetchProductWithGallery",
  async (productId: string, { rejectWithValue }) => {
    try {
      // try product detail via products service
      return await marketplaceApi
        .getAllProducts()
        .then((list) =>
          list.find((p: any) => String(p.id) === String(productId)),
        );
    } catch (err: any) {
      return rejectWithValue(err.message || "Failed to fetch product details");
    }
  },
);

// ============================================================================
// ADMIN THUNKS
// ============================================================================

export const fetchAdminStats = createAsyncThunk(
  "marketplace/fetchAdminStats",
  async (_, { rejectWithValue }) => {
    try {
      const [stats, chart] = await Promise.all([
        marketplaceApi.getPlatformAnalytics(),
        marketplaceApi.getRevenueChart(),
      ]);
      return { stats, chart };
    } catch (err: any) {
      return rejectWithValue(err.message || "Failed to fetch admin stats");
    }
  },
);

export const adminRemoveProduct = createAsyncThunk(
  "marketplace/adminRemoveProduct",
  async (productId: string, { rejectWithValue }) => {
    try {
      await marketplaceApi.removeProduct(productId);
      return productId;
    } catch (err: any) {
      return rejectWithValue(err.message || "Failed to remove product");
    }
  },
);

// ============================================================================
// SLICE
// ============================================================================

const marketplaceSlice = createSlice({
  name: "marketplace",
  initialState,
  reducers: {
    setViewMode: (
      state,
      action: PayloadAction<"buyer" | "seller" | "admin">,
    ) => {
      state.viewMode = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
    clearSelectedProduct: (state) => {
      state.selectedProduct = null;
    },
    clearSelectedSeller: (state) => {
      state.selectedSeller = null;
    },
  },
  extraReducers: (builder) => {
    // Sellers
    builder
      .addCase(fetchAllSellers.pending, (state) => {
        state.sellerLoading = true;
      })
      .addCase(fetchAllSellers.fulfilled, (state, action) => {
        state.sellerLoading = false;
        state.sellers = action.payload;
      })
      .addCase(fetchAllSellers.rejected, (state, action) => {
        state.sellerLoading = false;
        state.error = action.payload as string;
      })
      .addCase(fetchFeaturedSellers.fulfilled, (state, action) => {
        state.featuredSellers = action.payload;
      })
      .addCase(fetchSellerById.fulfilled, (state, action) => {
        state.selectedSeller = action.payload;
      })
      .addCase(fetchSellerProducts.fulfilled, (state, action) => {
        state.sellerProducts = action.payload;
      })
      .addCase(fetchSellerOrders.fulfilled, (state, action) => {
        state.sellerOrders = action.payload;
      })
      .addCase(fetchSellerAnalytics.fulfilled, (state, action) => {
        state.sellerAnalytics = action.payload;
      })
      .addCase(createSellerProduct.fulfilled, (state, action) => {
        state.sellerProducts.unshift(action.payload);
      })
      .addCase(updateSellerProduct.fulfilled, (state, action) => {
        const idx = state.sellerProducts.findIndex(
          (p) => p.id === action.payload.id,
        );
        if (idx !== -1) state.sellerProducts[idx] = action.payload;
      })
      .addCase(deleteSellerProduct.fulfilled, (state, action) => {
        state.sellerProducts = state.sellerProducts.filter(
          (p) => p.id !== action.payload,
        );
      })
      .addCase(updateSellerOrderStatus.fulfilled, (state, action) => {
        const idx = state.sellerOrders.findIndex(
          (o) => o.id === action.payload.id,
        );
        if (idx !== -1) state.sellerOrders[idx] = action.payload;
      });

    // Merchant applications
    builder
      .addCase(fetchPendingApplications.fulfilled, (state, action) => {
        state.pendingApplications = action.payload;
      })
      .addCase(fetchAllApplications.fulfilled, (state, action) => {
        state.merchantApplications = action.payload;
      })
      .addCase(submitMerchantApplication.fulfilled, (state, action) => {
        state.merchantApplications.unshift(action.payload);
      })
      .addCase(approveApplication.fulfilled, (state, action) => {
        const idx = state.merchantApplications.findIndex(
          (a) => a.id === action.payload.id,
        );
        if (idx !== -1) state.merchantApplications[idx] = action.payload;
        state.pendingApplications = state.pendingApplications.filter(
          (a) => a.id !== action.payload.id,
        );
      })
      .addCase(rejectApplication.fulfilled, (state, action) => {
        const idx = state.merchantApplications.findIndex(
          (a) => a.id === action.payload.id,
        );
        if (idx !== -1) state.merchantApplications[idx] = action.payload;
        state.pendingApplications = state.pendingApplications.filter(
          (a) => a.id !== action.payload.id,
        );
      });

    // Products
    builder
      .addCase(fetchMarketplaceProducts.pending, (state) => {
        state.productLoading = true;
      })
      .addCase(fetchMarketplaceProducts.fulfilled, (state, action) => {
        state.productLoading = false;
        state.marketplaceProducts = action.payload;
      })
      .addCase(fetchMarketplaceProducts.rejected, (state, action) => {
        state.productLoading = false;
        state.error = action.payload as string;
      })
      .addCase(fetchProductWithGallery.fulfilled, (state, action) => {
        state.selectedProduct = action.payload;
      });

    // Admin
    builder
      .addCase(fetchAdminStats.pending, (state) => {
        state.adminLoading = true;
      })
      .addCase(fetchAdminStats.fulfilled, (state, action) => {
        state.adminLoading = false;
        state.adminStats = action.payload.stats;
        state.adminRevenueChart = action.payload.chart;
      })
      .addCase(fetchAdminStats.rejected, (state, action) => {
        state.adminLoading = false;
        state.error = action.payload as string;
      });
  },
});

export const {
  setViewMode,
  clearError,
  clearSelectedProduct,
  clearSelectedSeller,
} = marketplaceSlice.actions;
export default marketplaceSlice.reducer;
