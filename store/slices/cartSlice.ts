import { logger } from "@/lib/logger";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { apiClient } from "../../services/api/client";
import type { RootState } from "../index";

export interface CartItem {
  id: number;
  product: number;
  quantity: number;
  price: number;
  product_name?: string;
  product_description?: string;
  product_rating?: number;
}

export interface Cart {
  id: number;
  user: number;
  items: CartItem[];
  total_price: number;
  created_at: string;
  updated_at: string;
}

export interface CartState {
  cart: Cart | null;
  loading: boolean;
  error: string | null;
}

const initialState: CartState = {
  cart: null,
  loading: false,
  error: null,
};

// Get current user's cart
export const fetchCart = createAsyncThunk(
  "cart/fetchCart",
  async (_, { rejectWithValue, getState }) => {
    try {
      // Check if user is authenticated before attempting to fetch cart
      const accessToken = await AsyncStorage.getItem("access_token");
      if (!accessToken) {
        logger.debug("[CartSlice] No access token, skipping cart fetch");
        return rejectWithValue("User not authenticated");
      }

      const cart = await apiClient.get<Cart>("/carts/");
      // Get products from state to include in the response
      const state = getState() as RootState;
      const products = state.products.products || [];
      return { cart, products };
    } catch (error: any) {
      return rejectWithValue(error.message || "Failed to fetch cart");
    }
  },
);

// Add to cart
export const addToCart = createAsyncThunk(
  "cart/addToCart",
  async (
    {
      cartId,
      product,
      quantity,
      unitPrice,
      unitType,
    }: {
      cartId: number;
      product: number;
      quantity: number;
      unitPrice?: number;
      unitType?: string;
    },
    { rejectWithValue, getState },
  ) => {
    try {
      // Check if user is authenticated
      const accessToken = await AsyncStorage.getItem("access_token");
      if (!accessToken) {
        return rejectWithValue("User not authenticated");
      }

      const state = getState() as RootState;

      // Get product details from local products state
      const products = state.products.products || [];
      const productData = products.find((p) => p.id === product);
      const productImage = productData?.image;
      const productName = productData?.name;
      const productDescription = productData?.description;
      const productRating = productData?.rating;
      const stockFromData = Number(productData?.stock);
      const productStock = Number.isFinite(stockFromData)
        ? stockFromData
        : undefined;

      // Check if item already exists in cart (same product and unitType)
      const cart = state.cart.cart;
      const existing = cart?.items?.find(
        (it: any) =>
          it.product === product && (!unitType || it.unit_type === unitType),
      );
      if (existing) {
        const newQuantity = existing.quantity + quantity;
        if (
          typeof productStock === "number" &&
          Number(newQuantity) > productStock
        ) {
          return rejectWithValue(
            `Only ${productStock} item${productStock === 1 ? "" : "s"} available in stock`,
          );
        }

        // If exists, update quantity
        const updated = await apiClient.patch<CartItem>(
          `/carts/${cartId}/items/${existing.id}/`,
          {
            quantity: newQuantity,
          },
        );
        return updated;
      }
      // Check stock before adding new item
      if (typeof productStock === "number" && Number(quantity) > productStock) {
        return rejectWithValue(
          `Only ${productStock} item${productStock === 1 ? "" : "s"} available in stock`,
        );
      }

      // Otherwise, add new item
      const item = await apiClient.post<CartItem>(`/carts/${cartId}/items/`, {
        cart: cartId,
        product_id: product,
        quantity,
        unit_price: unitPrice || 0,
        ...(unitType ? { unit_type: unitType } : {}),
      });

      // Add product details to the response
      return {
        ...item,
        product_image: productImage,
        product_name: productName,
        product_description: productDescription,
        product_rating: productRating,
      };
    } catch (error: any) {
      return rejectWithValue(error.message || "Failed to add item to cart");
    }
  },
);

// Update cart item
export const updateCartItem = createAsyncThunk(
  "cart/updateCartItem",
  async (
    {
      cartId,
      itemId,
      quantity,
    }: { cartId: number; itemId: number; quantity: number },
    { rejectWithValue, getState },
  ) => {
    try {
      const state = getState() as RootState;
      const cart = state.cart.cart;
      const item = cart?.items.find((it) => it.id === itemId);
      if (!item) {
        return rejectWithValue("Item not found");
      }

      // Check stock before updating
      const products = state.products.products || [];
      const productData = products.find((p) => p.id === item.product);
      const stockFromData = Number(productData?.stock);
      const productStock = Number.isFinite(stockFromData)
        ? stockFromData
        : undefined;
      if (typeof productStock === "number" && Number(quantity) > productStock) {
        return rejectWithValue(
          `Only ${productStock} item${productStock === 1 ? "" : "s"} available in stock`,
        );
      }

      // Update the item directly
      const updated = await apiClient.patch<CartItem>(
        `/carts/${cartId}/items/${itemId}/`,
        { quantity },
      );
      return updated;
    } catch (error: any) {
      return rejectWithValue(error.message || "Failed to update cart item");
    }
  },
);

// Remove from cart
export const removeFromCart = createAsyncThunk(
  "cart/removeFromCart",
  async (
    { cartId, itemId }: { cartId: number; itemId: number },
    { rejectWithValue },
  ) => {
    try {
      // Check if user is authenticated
      const accessToken = await AsyncStorage.getItem("access_token");
      if (!accessToken) {
        return rejectWithValue("User not authenticated");
      }

      await apiClient.delete(`/carts/${cartId}/items/${itemId}/`);
      return itemId;
    } catch (error: any) {
      return rejectWithValue(
        error.message || "Failed to remove item from cart",
      );
    }
  },
);

// Clear cart
export const clearCart = createAsyncThunk(
  "cart/clearCart",
  async (cartId: number, { rejectWithValue }) => {
    try {
      // Check if user is authenticated
      const accessToken = await AsyncStorage.getItem("access_token");
      if (!accessToken) {
        return rejectWithValue("User not authenticated");
      }

      await apiClient.post(`/carts/${cartId}/clear/`);
      return cartId;
    } catch (error: any) {
      return rejectWithValue(error.message || "Failed to clear cart");
    }
  },
);

// Checkout cart -> create order on backend and clear cart server-side
export const checkoutCart = createAsyncThunk(
  "cart/checkoutCart",
  async (
    {
      cartId,
      shipping_address,
      billing_address,
    }: { cartId: number; shipping_address?: string; billing_address?: string },
    { rejectWithValue },
  ) => {
    try {
      // Check if user is authenticated
      const accessToken = await AsyncStorage.getItem("access_token");
      if (!accessToken) {
        return rejectWithValue("User not authenticated");
      }

      const order = await apiClient.post(`/carts/${cartId}/checkout/`, {
        shipping_address,
        billing_address,
      });
      return order; // backend should return created Order
    } catch (error: any) {
      return rejectWithValue(error.message || "Failed to checkout cart");
    }
  },
);

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // Fetch cart
    builder
      .addCase(fetchCart.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCart.fulfilled, (state, action) => {
        state.loading = false;
        // Normalize items: backend may return `product` as an object or id
        const { cart, products } = action.payload as {
          cart: Cart;
          products: any[];
        };

        const items = (cart.items || []).map((it: any) => {
          const productObj =
            typeof it.product === "object" ? it.product : undefined;
          const productId =
            typeof it.product === "number"
              ? it.product
              : (productObj?.id ?? null);
          const price =
            Number(it.unit_price ?? it.price ?? productObj?.price) || 0;
          const quantity = Number(it.quantity) || 0;

          // Get product image from local products state
          const localProduct = products.find((p) => p.id === productId);
          const productImage =
            it.product_image ??
            productObj?.image ??
            productObj?.thumbnail ??
            localProduct?.image;

          return {
            id: it.id,
            product: productId,
            quantity,
            price,
            product_name:
              it.product_name ??
              productObj?.name ??
              productObj?.title ??
              localProduct?.name ??
              "",
            product_description:
              productObj?.description ?? localProduct?.description ?? "",
            product_rating: productObj?.rating ?? localProduct?.rating ?? 0,
            product_image:
              typeof productImage === "string" ? productImage : undefined,
          } as CartItem & { product_image?: string };
        });

        state.cart = {
          ...cart,
          items,
          total_price:
            Number(cart.total_price) ||
            items.reduce(
              (s: number, i: any) =>
                s + (Number(i.price) || 0) * (Number(i.quantity) || 0),
              0,
            ),
        } as Cart;
      })
      .addCase(fetchCart.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Add to cart
    builder
      .addCase(addToCart.fulfilled, (state, action) => {
        if (state.cart) {
          const it: any = action.payload;
          const productObj =
            typeof it.product === "object" ? it.product : undefined;
          const productId =
            typeof it.product === "number"
              ? it.product
              : (productObj?.id ?? null);
          const price =
            Number(it.unit_price ?? it.price ?? productObj?.price) || 0;
          const quantity = Number(it.quantity) || 0;
          const normalized = {
            id: it.id,
            product: productId,
            quantity,
            price,
            product_name:
              it.product_name ?? productObj?.name ?? productObj?.title ?? "",
            product_description:
              it.product_description ?? productObj?.description ?? "",
            product_rating: it.product_rating ?? productObj?.rating ?? 0,
            product_image:
              it.product_image ??
              productObj?.image ??
              productObj?.thumbnail ??
              undefined,
          } as CartItem & { product_image?: string };
          state.cart.items.push(normalized);
          state.cart.total_price =
            Number(state.cart.total_price) + price * quantity;
        }
      })
      .addCase(addToCart.rejected, (state, action) => {
        state.error = action.payload as string;
      });

    // Update cart item
    builder
      .addCase(updateCartItem.fulfilled, (state, action) => {
        if (state.cart) {
          const it: any = action.payload;
          const index = state.cart.items.findIndex((item) => item.id === it.id);
          if (index !== -1) {
            const productObj =
              typeof it.product === "object" ? it.product : undefined;
            const productId =
              typeof it.product === "number"
                ? it.product
                : (productObj?.id ?? null);
            const price =
              Number(it.unit_price ?? it.price ?? productObj?.price) || 0;
            const quantity = Number(it.quantity) || 0;

            // Get existing item to preserve product details
            const existingItem = state.cart.items[index];

            state.cart.items[index] = {
              id: it.id,
              product: productId,
              quantity,
              price,
              product_name:
                it.product_name ??
                productObj?.name ??
                productObj?.title ??
                existingItem.product_name ??
                "",
              product_description:
                it.product_description ??
                productObj?.description ??
                existingItem.product_description ??
                "",
              product_rating:
                it.product_rating ??
                productObj?.rating ??
                existingItem.product_rating ??
                0,
              product_image:
                it.product_image ??
                productObj?.image ??
                productObj?.thumbnail ??
                existingItem.product_image ??
                undefined,
            } as CartItem & { product_image?: string };
            // Recompute total_price
            state.cart.total_price = state.cart.items.reduce(
              (s, i) => s + (Number(i.price) || 0) * (Number(i.quantity) || 0),
              0,
            );
          }
        }
      })
      .addCase(updateCartItem.rejected, (state, action) => {
        state.error = action.payload as string;
      });

    // Remove from cart
    builder
      .addCase(removeFromCart.fulfilled, (state, action) => {
        if (state.cart) {
          state.cart.items = state.cart.items.filter(
            (item) => item.id !== action.payload,
          );
        }
      })
      .addCase(removeFromCart.rejected, (state, action) => {
        state.error = action.payload as string;
      });

    // Clear cart
    builder
      .addCase(clearCart.fulfilled, (state) => {
        if (state.cart) {
          state.cart.items = [];
        }
      })
      .addCase(clearCart.rejected, (state, action) => {
        state.error = action.payload as string;
      });
  },
});

export const { clearError } = cartSlice.actions;
export default cartSlice.reducer;
