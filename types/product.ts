import type { ImageSourcePropType } from "react-native";

export interface Product {
  id: string | number;
  name: string;
  price: number | string;
  originalPrice?: number | string;
  // Local assets use ImageSourcePropType (require(...)), remote images use string URIs
  image: string | ImageSourcePropType;
  rating: number | string;
  reviews: number;
  category: string;
  category_name?: string;
  subcategory?: number;
  subcategory_name?: string;
  description: string;
  inStock?: boolean;
  stock_status?: "in" | "out" | "coming";
  status?: "active" | "inactive" | "archived" | "coming";
  quantity?: number;
  verified?: boolean;
  total_reviews?: number;
  preorder_available?: boolean;
  preorder_until?: string | null;
  created_at?: string;
  updated_at?: string;
  seller?: {
    name: string;
    rating: number;
    verified: boolean;
  };
  userReviews?: Review[];
  reviews?: Review[];
  extra_images?: string[];
}

export interface Review {
  id: string;
  userId: string;
  userName: string;
  rating: number;
  comment: string;
  createdAt: string;
  helpful: number;
}

export interface RegisterRequest {
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  password: string;
  password2: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface Order {
  id: string;
  items: CartItem[];
  total: number;
  status: "pending" | "processing" | "shipped" | "delivered";
  createdAt: string;
  shippingAddress: string;
  paymentMethod: string;
}
