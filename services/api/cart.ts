import { apiClient } from "./client";

interface CartItem {
  id: number;
  product: number;
  quantity: number;
  price: number;
  product_name?: string;
}

interface Cart {
  id: number;
  user: number;
  items: CartItem[];
  total_price: number;
  created_at: string;
  updated_at: string;
}

interface AddToCartRequest {
  product: number;
  quantity: number;
}

interface UpdateCartItemRequest {
  quantity: number;
}

class CartService {
  async getMyCart(): Promise<Cart> {
    return apiClient.get("/carts/");
  }

  async getCartItems(
    cartId: number,
    params?: any,
  ): Promise<{ results: CartItem[]; count: number } | CartItem[]> {
    const response = await apiClient.get<any>(`/carts/${cartId}/items/`, {
      params,
    });
    if (Array.isArray(response)) {
      return response;
    }
    return response;
  }

  async addToCart(cartId: number, data: AddToCartRequest): Promise<CartItem> {
    return apiClient.post(`/carts/${cartId}/items/`, data);
  }

  async updateCartItem(
    cartId: number,
    itemId: number,
    data: UpdateCartItemRequest,
  ): Promise<CartItem> {
    return apiClient.patch(`/carts/${cartId}/items/${itemId}/`, data);
  }

  async removeFromCart(cartId: number, itemId: number): Promise<void> {
    return apiClient.delete(`/carts/${cartId}/items/${itemId}/`);
  }

  async clearCart(cartId: number): Promise<void> {
    const cart = await apiClient.get<any>("/carts/");
    const items: { id: number }[] = Array.isArray(cart?.items)
      ? cart.items
      : [];

    await Promise.all(
      items.map((item) => this.removeFromCart(cartId, item.id)),
    );
  }
}

export const cartService = new CartService();
export type { AddToCartRequest, Cart, CartItem, UpdateCartItemRequest };

