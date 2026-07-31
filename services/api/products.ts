import { apiClient } from './client';

interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  image?: string;
  stock: number;
  status: 'active' | 'inactive' | 'archived';
  created_at: string;
  updated_at: string;
  category?: string;
  rating?: number;
}

interface CreateProductRequest {
  name: string;
  description: string;
  price: number;
  stock: number;
  image?: string;
  category?: string;
}

interface UpdateProductRequest extends Partial<CreateProductRequest> {}

interface ProductReview {
  id: number;
  product: number;
  user: number;
  rating: number;
  comment?: string;
  created_at: string;
  updated_at: string;
}

interface CreateReviewRequest {
  product: number;
  rating: number;
  comment?: string;
}

interface ProductComment {
  id: number;
  product: number;
  user: number;
  text: string;
  created_at: string;
  updated_at: string;
}

interface CreateCommentRequest {
  product: number;
  text: string;
}

class ProductService {
  // Products
  async getProducts(params?: any): Promise<{ results: Product[]; count: number }> {
    return apiClient.get('/products/', { params });
  }

  async createProduct(data: CreateProductRequest): Promise<Product> {
    return apiClient.post('/products/', data);
  }

  async getProduct(id: number): Promise<Product> {
    return apiClient.get(`/products/${id}/`);
  }

  async updateProduct(id: number, data: UpdateProductRequest): Promise<Product> {
    return apiClient.put(`/products/${id}/`, data);
  }

  async partialUpdateProduct(id: number, data: UpdateProductRequest): Promise<Product> {
    return apiClient.patch(`/products/${id}/`, data);
  }

  async deleteProduct(id: number): Promise<void> {
    return apiClient.delete(`/products/${id}/`);
  }

  async buyProduct(id: number, quantity: number): Promise<any> {
    return apiClient.post(`/products/${id}/buy/`, { quantity });
  }

  async setProductStatus(id: number, status: 'active' | 'inactive' | 'archived'): Promise<Product> {
    return apiClient.post(`/products/${id}/set_status/`, { status });
  }

  // Reviews
  async getReviews(params?: any): Promise<{ results: ProductReview[]; count: number }> {
    return apiClient.get('/reviews/', { params });
  }

  async createReview(data: CreateReviewRequest): Promise<ProductReview> {
    return apiClient.post('/reviews/', data);
  }

  async getReview(id: number): Promise<ProductReview> {
    return apiClient.get(`/reviews/${id}/`);
  }

  async updateReview(id: number, data: Partial<CreateReviewRequest>): Promise<ProductReview> {
    return apiClient.put(`/reviews/${id}/`, data);
  }

  async partialUpdateReview(id: number, data: Partial<CreateReviewRequest>): Promise<ProductReview> {
    return apiClient.patch(`/reviews/${id}/`, data);
  }

  async deleteReview(id: number): Promise<void> {
    return apiClient.delete(`/reviews/${id}/`);
  }

  // Comments
  async getComments(params?: any): Promise<{ results: ProductComment[]; count: number }> {
    return apiClient.get('/comments/', { params });
  }

  async createComment(data: CreateCommentRequest): Promise<ProductComment> {
    return apiClient.post('/comments/', data);
  }

  async getComment(id: number): Promise<ProductComment> {
    return apiClient.get(`/comments/${id}/`);
  }

  async updateComment(id: number, data: Partial<CreateCommentRequest>): Promise<ProductComment> {
    return apiClient.put(`/comments/${id}/`, data);
  }

  async partialUpdateComment(id: number, data: Partial<CreateCommentRequest>): Promise<ProductComment> {
    return apiClient.patch(`/comments/${id}/`, data);
  }

  async deleteComment(id: number): Promise<void> {
    return apiClient.delete(`/comments/${id}/`);
  }
}

export const productService = new ProductService();
export type {
    CreateCommentRequest, CreateProductRequest, CreateReviewRequest, Product, ProductComment, ProductReview, UpdateProductRequest
};

