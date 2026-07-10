import { apiClient } from "./client";
import { productService } from "./products";
import { userService } from "./users";

class MarketplaceApi {
  async getAllSellers(): Promise<any[]> {
    // Try fetching users with seller role
    const resp = await userService.getUsers({ role: "seller", page_size: 100 });
    return resp?.results || [];
  }

  async getFeaturedSellers(limit = 4): Promise<any[]> {
    // Best-effort: fetch sellers and return first `limit`
    const sellers = await this.getAllSellers();
    return sellers.slice(0, limit);
  }

  async getSeller(sellerId: string | number): Promise<any | null> {
    // Try numeric id first
    try {
      const id = Number(sellerId);
      if (!Number.isNaN(id)) return await userService.getUser(id);
    } catch (e) {
      // ignore
    }
    // Fallback: search by string identifier via users list
    const sellers = await this.getAllSellers();
    return sellers.find((s) => String(s.id) === String(sellerId)) || null;
  }

  async getSellerByUserId(userId: string | number): Promise<any | null> {
    const sellers = await this.getAllSellers();
    return (
      sellers.find(
        (s) =>
          String(s.user) === String(userId) ||
          String(s.userId) === String(userId),
      ) || null
    );
  }

  async getSellerProducts(sellerId: string | number): Promise<any[]> {
    const resp = await productService.getProducts({
      seller: sellerId,
      page_size: 200,
    });
    return resp?.results || [];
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
    const resp = await apiClient.get("/orders/", {
      params: { seller: sellerId, page_size: 200 },
    });
    return resp?.results || [];
  }

  async updateOrderStatus(
    orderId: string | number,
    status: string,
  ): Promise<any> {
    return apiClient.post(`/orders/${orderId}/set_status/`, { status });
  }

  // Merchant applications
  async submitApplication(data: any): Promise<any> {
    return apiClient.post("/merchant-applications/", data);
  }

  async getPendingApplications(): Promise<any[]> {
    const resp = await apiClient.get("/merchant-applications/", {
      params: { status: "pending", page_size: 200 },
    });
    return resp?.results || [];
  }

  async getApplications(): Promise<any[]> {
    const resp = await apiClient.get("/merchant-applications/", {
      params: { page_size: 200 },
    });
    return resp?.results || [];
  }

  async approveApplication(applicationId: string | number): Promise<any> {
    return apiClient.post(`/merchant-applications/${applicationId}/approve/`);
  }

  async rejectApplication(applicationId: string | number): Promise<any> {
    return apiClient.post(`/merchant-applications/${applicationId}/reject/`);
  }

  async suspendSeller(sellerId: string | number): Promise<any> {
    return apiClient.post(`/sellers/${sellerId}/suspend/`);
  }

  async updateStoreSettings(
    sellerId: string | number,
    data: any,
  ): Promise<any> {
    // Attempt seller patch endpoint
    try {
      return await apiClient.patch(`/sellers/${sellerId}/`, data);
    } catch (e) {
      // Fallback to merchant application or profile update
      return await apiClient.patch(`/profiles/${sellerId}/`, data).catch(() => {
        throw e;
      });
    }
  }

  // Admin
  async getPlatformAnalytics(): Promise<any> {
    return apiClient.get("/admin/analytics/");
  }

  async getRevenueChart(): Promise<any[]> {
    return apiClient.get("/admin/revenue-chart/");
  }

  async removeProduct(productId: string | number): Promise<void> {
    return productService.deleteProduct(Number(productId));
  }
}

export const marketplaceApi = new MarketplaceApi();
