import { logger } from "@/lib/logger";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { apiClient } from "../../services/api/client";

export interface OrderItem {
  id: number;
  order: number;
  product: any; // Can be number or full product object
  unit_type?: string;
  quantity: number;
  unit_price: string | number; // API returns string
  line_total?: number;
  product_name?: string;
}

export interface Order {
  id: number;
  user: number | string;
  items: OrderItem[];
  total: number | string;
  status: "pending" | "processing" | "shipped" | "delivered" | "cancelled";
  shipping_address?: string;
  billing_address?: string;
  payment_method?: string;
  created_at: string;
  updated_at: string;
}

export interface OrdersState {
  orders: Order[];
  selectedOrder: Order | null;
  loading: boolean;
  error: string | null;
  totalOrders: number;
}

const initialState: OrdersState = {
  orders: [],
  selectedOrder: null,
  loading: false,
  error: null,
  totalOrders: 0,
};

// Get all orders
export const fetchOrders = createAsyncThunk(
  "orders/fetchOrders",
  async (params?: { page?: number; status?: string }, { rejectWithValue }) => {
    try {
      // Check if user is authenticated
      const accessToken = await AsyncStorage.getItem("access_token");
      if (!accessToken) {
        return rejectWithValue("User not authenticated");
      }

      const response = await apiClient.get<
        Order[] | { results: Order[]; count: number }
      >("/orders/", { params: { page: 1, ...params } });
      // Handle both direct array and paginated response
      if (Array.isArray(response)) {
        return { results: response, count: response.length };
      } else {
        return response;
      }
    } catch (error: any) {
      return rejectWithValue(error.message || "Failed to fetch orders");
    }
  },
);

// Get order count
export const fetchOrderCount = createAsyncThunk(
  "orders/fetchOrderCount",
  async (_, { rejectWithValue }) => {
    try {
      // Check if user is authenticated
      const accessToken = await AsyncStorage.getItem("access_token");
      if (!accessToken) {
        return rejectWithValue("User not authenticated");
      }

      const response = await apiClient.get<{ total_orders: number }>(
        "/orders/count/",
      );
      return response.total_orders;
    } catch (error: any) {
      return rejectWithValue(error.message || "Failed to fetch order count");
    }
  },
);

// Get single order
export const fetchOrderById = createAsyncThunk(
  "orders/fetchOrderById",
  async (id: number, { rejectWithValue }) => {
    try {
      // Check if user is authenticated
      const accessToken = await AsyncStorage.getItem("access_token");
      if (!accessToken) {
        return rejectWithValue("User not authenticated");
      }

      const order = await apiClient.get<Order>(`/orders/${id}/`);
      return order;
    } catch (error: any) {
      return rejectWithValue(error.message || "Failed to fetch order");
    }
  },
);

// Create order
export const createOrder = createAsyncThunk(
  "orders/createOrder",
  async (
    data: {
      items: {
        product_id?: number;
        product?: number;
        quantity: number;
        unit_price?: number | string;
        unit_type?: string;
      }[];
      shipping_address?: string;
      billing_address?: string;
      payment_method?: string;
    },
    { rejectWithValue },
  ) => {
    try {
      // Check if user is authenticated
      const accessToken = await AsyncStorage.getItem("access_token");
      if (!accessToken) {
        return rejectWithValue("User not authenticated");
      }

      const orderData = {
        items: data.items,
        shipping_address: data.shipping_address,
        billing_address: data.billing_address,
        payment_method: data.payment_method,
      };

      logger.debug("[OrdersSlice] Creating order");

      const order = await apiClient.post<Order>("/orders/", orderData);
      return order;
    } catch (error: any) {
      return rejectWithValue(error.message || "Failed to create order");
    }
  },
);

// Update order
export const updateOrder = createAsyncThunk(
  "orders/updateOrder",
  async (
    { id, data }: { id: number; data: Partial<Order> },
    { rejectWithValue },
  ) => {
    try {
      // Check if user is authenticated
      const accessToken = await AsyncStorage.getItem("access_token");
      if (!accessToken) {
        return rejectWithValue("User not authenticated");
      }

      const order = await apiClient.patch<Order>(`/orders/${id}/`, data);
      return order;
    } catch (error: any) {
      return rejectWithValue(error.message || "Failed to update order");
    }
  },
);

// Cancel order
export const cancelOrder = createAsyncThunk(
  "orders/cancelOrder",
  async (id: number, { rejectWithValue }) => {
    try {
      // Check if user is authenticated
      const accessToken = await AsyncStorage.getItem("access_token");
      if (!accessToken) {
        return rejectWithValue("User not authenticated");
      }

      const order = await apiClient.patch<Order>(`/orders/${id}/`, {
        status: "cancelled",
      });
      return order;
    } catch (error: any) {
      return rejectWithValue(error.message || "Failed to cancel order");
    }
  },
);

// Delete order
export const deleteOrder = createAsyncThunk(
  "orders/deleteOrder",
  async (id: number, { rejectWithValue }) => {
    try {
      // Check if user is authenticated
      const accessToken = await AsyncStorage.getItem("access_token");
      if (!accessToken) {
        return rejectWithValue("User not authenticated");
      }

      await apiClient.delete(`/orders/${id}/`);
      return id;
    } catch (error: any) {
      return rejectWithValue(error.message || "Failed to delete order");
    }
  },
);

const ordersSlice = createSlice({
  name: "orders",
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearSelectedOrder: (state) => {
      state.selectedOrder = null;
    },
  },
  extraReducers: (builder) => {
    // Fetch orders
    builder
      .addCase(fetchOrders.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchOrders.fulfilled, (state, action) => {
        state.loading = false;
        state.orders = action.payload.results;
        state.totalOrders = action.payload.count;
      })
      .addCase(fetchOrders.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Fetch order count
    builder
      .addCase(fetchOrderCount.pending, (state) => {
        state.error = null;
      })
      .addCase(fetchOrderCount.fulfilled, (state, action) => {
        state.totalOrders = action.payload;
      })
      .addCase(fetchOrderCount.rejected, (state, action) => {
        state.error = action.payload as string;
      });

    // Fetch order by ID
    builder
      .addCase(fetchOrderById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchOrderById.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedOrder = action.payload;
      })
      .addCase(fetchOrderById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Create order
    builder
      .addCase(createOrder.pending, (state) => {
        state.loading = true;
      })
      .addCase(createOrder.fulfilled, (state, action) => {
        state.loading = false;
        state.orders.unshift(action.payload);
      })
      .addCase(createOrder.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Update order
    builder
      .addCase(updateOrder.fulfilled, (state, action) => {
        const index = state.orders.findIndex((o) => o.id === action.payload.id);
        if (index !== -1) {
          state.orders[index] = action.payload;
        }
        if (state.selectedOrder?.id === action.payload.id) {
          state.selectedOrder = action.payload;
        }
      })
      .addCase(updateOrder.rejected, (state, action) => {
        state.error = action.payload as string;
      });

    // Cancel order
    builder
      .addCase(cancelOrder.fulfilled, (state, action) => {
        const index = state.orders.findIndex((o) => o.id === action.payload.id);
        if (index !== -1) {
          state.orders[index] = action.payload;
        }
        if (state.selectedOrder?.id === action.payload.id) {
          state.selectedOrder = action.payload;
        }
      })
      .addCase(cancelOrder.rejected, (state, action) => {
        state.error = action.payload as string;
      });

    // Delete order
    builder
      .addCase(deleteOrder.fulfilled, (state, action) => {
        state.orders = state.orders.filter((o) => o.id !== action.payload);
      })
      .addCase(deleteOrder.rejected, (state, action) => {
        state.error = action.payload as string;
      });
  },
});

export const { clearError, clearSelectedOrder } = ordersSlice.actions;
export default ordersSlice.reducer;
