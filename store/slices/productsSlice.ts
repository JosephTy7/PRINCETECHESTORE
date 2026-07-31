import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { apiClient } from "../../services/api/client";

export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  image?: string;
  stock: number;
  status: "active" | "inactive" | "archived" | "coming";
  created_at: string;
  updated_at: string;
  category?: string;
  rating?: number;
  userReviews?: Array<{
    id: number;
    product?: number;
    user?: string;
    userName?: string;
    rating: number;
    comment?: string;
    review?: string;
    created_at?: string;
    createdAt?: string;
    helpful?: number;
  }>;
}

export interface ProductReview {
  id: number;
  product: number;
  user: number;
  rating: number;
  comment?: string;
  created_at: string;
  updated_at: string;
}

export interface ProductComment {
  id: number;
  product: number;
  user: number;
  text: string;
  created_at: string;
  updated_at: string;
}

export interface ProductsState {
  products: Product[];
  selectedProduct: Product | null;
  reviews: ProductReview[];
  comments: ProductComment[];
  loading: boolean;
  error: string | null;
  totalProducts: number;
  currentPage: number;
}

const initialState: ProductsState = {
  products: [],
  selectedProduct: null,
  reviews: [],
  comments: [],
  loading: false,
  error: null,
  totalProducts: 0,
  currentPage: 1,
};

// Normalize backend product object to frontend `Product` shape
function mapApiProductToProduct(api: any): Product {
  if (!api)
    return {
      id: 0,
      name: "",
      description: "",
      price: 0,
      stock: 0,
      status: "inactive",
      created_at: "",
      updated_at: "",
    };

  const price =
    typeof api.price === "string" ? parseFloat(api.price) : (api.price ?? 0);
  const rating =
    typeof api.rating === "string" ? parseFloat(api.rating) : (api.rating ?? 0);
  const image = api.image || api.product_image || api.image_url || undefined;
  const quantity = api.quantity ?? api.stock ?? 0;
  const stock_status = api.stock_status ?? (quantity > 0 ? "in" : "out");
  const status =
    stock_status === "in"
      ? "active"
      : stock_status === "out"
        ? "inactive"
        : stock_status === "coming"
          ? "coming"
          : "archived";
  const category =
    api.category_name ??
    (typeof api.category === "string" ? api.category : api.category?.name);

  // Map reviews from API response
  const userReviews = api.reviews || api.userReviews || [];

  return {
    id: Number(api.id),
    name: api.name ?? api.title ?? "",
    description: api.description ?? "",
    price: Number.isNaN(price) ? 0 : price,
    image,
    stock: Number(quantity),
    status: status as "active" | "inactive" | "archived",
    created_at: api.created_at ?? "",
    updated_at: api.updated_at ?? "",
    category,
    rating: Number.isNaN(rating) ? 0 : rating,
    userReviews,
  };
}

export const fetchProducts = createAsyncThunk(
  "products/fetchProducts",
  async (params: any, thunkAPI) => {
    const { rejectWithValue } = thunkAPI as any;
    try {
      const response = await apiClient.get<any>("/products/", { params });
      return response;
    } catch (error: any) {
      return rejectWithValue(error.message || "Failed to fetch products");
    }
  },
);

export const fetchProductById = createAsyncThunk(
  "products/fetchProductById",
  async (id: number, { rejectWithValue }) => {
    try {
      const product = await apiClient.get<any>(`/products/${id}/`);
      return product;
    } catch (error: any) {
      return rejectWithValue(error.message || "Failed to fetch product");
    }
  },
);

export const createProduct = createAsyncThunk(
  "products/createProduct",
  async (
    data: {
      name: string;
      description: string;
      price: number;
      stock: number;
      image?: string;
      category?: string;
    },
    { rejectWithValue },
  ) => {
    try {
      const product = await apiClient.post<Product>("/products/", data);
      return product;
    } catch (error: any) {
      return rejectWithValue(error.message || "Failed to create product");
    }
  },
);

export const updateProduct = createAsyncThunk(
  "products/updateProduct",
  async (
    { id, data }: { id: number; data: Partial<Product> },
    { rejectWithValue },
  ) => {
    try {
      const product = await apiClient.patch<Product>(`/products/${id}/`, data);
      return product;
    } catch (error: any) {
      return rejectWithValue(error.message || "Failed to update product");
    }
  },
);

export const deleteProduct = createAsyncThunk(
  "products/deleteProduct",
  async (id: number, { rejectWithValue }) => {
    try {
      await apiClient.delete(`/products/${id}/`);
      return id;
    } catch (error: any) {
      return rejectWithValue(error.message || "Failed to delete product");
    }
  },
);

export const fetchProductReviews = createAsyncThunk(
  "products/fetchReviews",
  async (productId: any, thunkAPI) => {
    const { rejectWithValue } = thunkAPI as any;
    try {
      const params = productId ? { product: productId } : {};
      const response = await apiClient.get<{
        results: ProductReview[];
        count: number;
      }>("/reviews/", { params });
      return response.results;
    } catch (error: any) {
      return rejectWithValue(error.message || "Failed to fetch reviews");
    }
  },
);

export const createReview = createAsyncThunk(
  "products/createReview",
  async (
    data: { product: number; rating: number; comment?: string },
    { rejectWithValue },
  ) => {
    try {
      const review = await apiClient.post<ProductReview>("/reviews/", data);
      return review;
    } catch (error: any) {
      return rejectWithValue(error.message || "Failed to create review");
    }
  },
);

export const fetchProductComments = createAsyncThunk(
  "products/fetchComments",
  async (productId: any, thunkAPI) => {
    const { rejectWithValue } = thunkAPI as any;
    try {
      const params = productId ? { product: productId } : {};
      const response = await apiClient.get<{
        results: ProductComment[];
        count: number;
      }>("/comments/", { params });
      return response.results;
    } catch (error: any) {
      return rejectWithValue(error.message || "Failed to fetch comments");
    }
  },
);

export const createComment = createAsyncThunk(
  "products/createComment",
  async (data: { product: number; text: string }, { rejectWithValue }) => {
    try {
      const comment = await apiClient.post<ProductComment>("/comments/", data);
      return comment;
    } catch (error: any) {
      return rejectWithValue(error.message || "Failed to create comment");
    }
  },
);

const productsSlice = createSlice({
  name: "products",
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearSelectedProduct: (state) => {
      state.selectedProduct = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.loading = false;
        // backend may return { results: [...], count }
        const results = action.payload?.results ?? action.payload ?? [];
        const mapped = (results || []).map(mapApiProductToProduct);
        state.products = mapped;
        state.totalProducts = action.payload?.count ?? mapped.length;
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    builder
      .addCase(fetchProductById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProductById.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedProduct = mapApiProductToProduct(action.payload);
      })
      .addCase(fetchProductById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Create product
    builder
      .addCase(createProduct.fulfilled, (state, action) => {
        state.products.unshift(action.payload);
      })
      .addCase(createProduct.rejected, (state, action) => {
        state.error = action.payload as string;
      });

    // Update product
    builder
      .addCase(updateProduct.fulfilled, (state, action) => {
        const index = state.products.findIndex(
          (p) => p.id === action.payload.id,
        );
        if (index !== -1) {
          state.products[index] = action.payload;
        }
        if (state.selectedProduct?.id === action.payload.id) {
          state.selectedProduct = action.payload;
        }
      })
      .addCase(updateProduct.rejected, (state, action) => {
        state.error = action.payload as string;
      });

    // Delete product
    builder
      .addCase(deleteProduct.fulfilled, (state, action) => {
        state.products = state.products.filter((p) => p.id !== action.payload);
      })
      .addCase(deleteProduct.rejected, (state, action) => {
        state.error = action.payload as string;
      });

    // Fetch reviews
    builder
      .addCase(fetchProductReviews.fulfilled, (state, action) => {
        state.reviews = action.payload;
      })
      .addCase(fetchProductReviews.rejected, (state, action) => {
        state.error = action.payload as string;
      });

    // Create review
    builder
      .addCase(createReview.fulfilled, (state, action) => {
        state.reviews.unshift(action.payload);
      })
      .addCase(createReview.rejected, (state, action) => {
        state.error = action.payload as string;
      });

    // Fetch comments
    builder
      .addCase(fetchProductComments.fulfilled, (state, action) => {
        state.comments = action.payload;
      })
      .addCase(fetchProductComments.rejected, (state, action) => {
        state.error = action.payload as string;
      });

    // Create comment
    builder
      .addCase(createComment.fulfilled, (state, action) => {
        state.comments.unshift(action.payload);
      })
      .addCase(createComment.rejected, (state, action) => {
        state.error = action.payload as string;
      });
  },
});

export const { clearError, clearSelectedProduct } = productsSlice.actions;
export default productsSlice.reducer;
