import { apiClient } from "./client";
import { productService } from "./products";
import { userService } from "./users";

class MarketplaceApi {
  async getAllSellers(): Promise<any[]> {
    const resp = await apiClient.get<any>("/stores/applications/", {
      params: { status: "approved", page_size: 200 },
    });
    if (Array.isArray(resp)) return resp;
    return resp?.results || [];
  }

  async getFeaturedSellers(limit = 4): Promise<any[]> {
    const sellers = await this.getAllSellers();
    return sellers.slice(0, limit);
  }

  async getSeller(sellerId: string | number): Promise<any | null> {
    const sellers = await this.getAllSellers();
    return sellers.find((s) => String(s.id) === String(sellerId)) || null;
  }

  async getSellerByUserId(userId: string | number): Promise<any | null> {
    const sellers = await this.getAllSellers();
    return (
      sellers.find(
        (s) =>
          String(s.owner) === String(userId) ||
          String(s.owner?.id) === String(userId),
      ) || null
    );
  }

  async getSellerProducts(sellerId: string | number): Promise<any[]> {
    const resp = await productService.getProducts({ page_size: 200 });
    const sellerIdValue = String(sellerId);
    return (resp?.results || []).filter((product: any) => {
      const productStoreId = String(product.store?.id ?? product.store ?? "");
      return productStoreId === sellerIdValue;
    });
  }

  async getAllProducts(): Promise<any[]> {
    const resp = await productService.getProducts({ page_size: 200 });
    return resp?.results || [];
  }

  async createProduct(data: any): Promise<any> {
    return productService.createProduct(data);
  }

  async updateProduct(id: string | number, data: any): Promise<any> {
    return productService.updateProduct(Number(id), data);
  }

  async deleteProduct(id: string | number): Promise<void> {
    return productService.deleteProduct(Number(id));
  }

  async getSellerOrders(sellerId: string | number): Promise<any[]> {
    const resp = await apiClient.get<any>("/orders/", {
      params: { page_size: 200 },
    });
    const sellerIdValue = String(sellerId);
    if (Array.isArray(resp)) {
      return resp.filter((order: any) => {
        const orderSellerId = String(order.store?.id ?? order.store ?? "");
        return orderSellerId === sellerIdValue;
      });
    }
    return (resp?.results || []).filter((order: any) => {
      const orderSellerId = String(order.store?.id ?? order.store ?? "");
      return orderSellerId === sellerIdValue;
    });
  }

  async updateOrderStatus(
    orderId: string | number,
    status: string,
  ): Promise<any> {
    return apiClient.patch(`/orders/${orderId}/`, { status });
  }

  // Merchant applications
  async submitApplication(data: any): Promise<any> {
    return apiClient.post("/stores/become/", data);
  }

  async getPendingApplications(): Promise<any[]> {
    const resp = await apiClient.get<any>("/stores/applications/", {
      params: { status: "pending", page_size: 200 },
    });
    if (Array.isArray(resp)) return resp;
    return resp?.results || [];
  }

  async getApplications(): Promise<any[]> {
    const resp = await apiClient.get<any>("/stores/applications/", {
      params: { page_size: 200 },
    });
    if (Array.isArray(resp)) return resp;
    return resp?.results || [];
  }

  async approveApplication(applicationId: string | number): Promise<any> {
    return apiClient.post(`/stores/${applicationId}/approve/`);
  }

  async rejectApplication(applicationId: string | number): Promise<any> {
    return apiClient.post(`/stores/${applicationId}/reject/`);
  }

  async suspendSeller(sellerId: string | number): Promise<any> {
    return userService.suspendUser(Number(sellerId));
  }

  async updateStoreSettings(
    sellerId: string | number,
    data: any,
  ): Promise<any> {
    return apiClient.patch("/stores/me/", data);
  }

  // Admin
  async getPlatformAnalytics(): Promise<any> {
    return apiClient.get("/dashboard/summary/");
  }

  async getRevenueChart(): Promise<any[]> {
    return apiClient.get("/dashboard/revenue-overview/");
  }

  async removeProduct(productId: string | number): Promise<void> {
    return productService.deleteProduct(Number(productId));
  }
}

export const marketplaceApi = new MarketplaceApi();
