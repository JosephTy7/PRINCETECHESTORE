import { apiClient } from './client';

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
    return apiClient.get('/carts/');
  }

  async getCartItems(cartId: number, params?: any): Promise<{ results: CartItem[]; count: number }> {
    return apiClient.get(`/carts/${cartId}/items/`, { params });
  }

  async addToCart(cartId: number, data: AddToCartRequest): Promise<CartItem> {
    return apiClient.post(`/carts/${cartId}/items/`, data);
  }

  async updateCartItem(cartId: number, itemId: number, data: UpdateCartItemRequest): Promise<CartItem> {
    return apiClient.patch(`/carts/${cartId}/items/${itemId}/`, data);
  }

  async removeFromCart(cartId: number, itemId: number): Promise<void> {
    return apiClient.delete(`/carts/${cartId}/items/${itemId}/`);
  }

  async clearCart(cartId: number): Promise<void> {
    return apiClient.post(`/carts/${cartId}/clear/`);
  }
}

export const cartService = new CartService();
export type { AddToCartRequest, Cart, CartItem, UpdateCartItemRequest };

