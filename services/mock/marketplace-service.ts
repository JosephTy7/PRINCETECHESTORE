// Mock Marketplace Service
// This service simulates backend API calls for marketplace functionality.
// All data is served from local mock data.
// Future: Replace with real API calls by swapping these functions.

import {
  mockSellers,
  mockMerchantApplications,
  mockSellerProducts,
  mockSellerOrders,
  mockUsers,
  mockAnalytics,
  mockPlatformAnalytics,
  delay,
  type MockSeller,
  type MockMerchantApplication,
  type MockProduct,
  type MockOrder,
  type MockUser,
  type MockAnalytics,
} from "../../data/mock/marketplace-data";

// ============================================================================
// AUTHENTICATION & USER MANAGEMENT
// ============================================================================

export interface LoginResponse {
  access: string;
  refresh: string;
  user: MockUser;
}

export interface RegisterData {
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  password: string;
  password2: string;
  role: "buyer" | "seller";
}

export interface MerchantApplicationData {
  fullName: string;
  businessName: string;
  phoneNumber: string;
  email: string;
  tpin: string;
  businessAddress: string;
  businessDescription: string;
  storeLogo?: string;
  nrcDocument?: string;
}

// Mock token generation
const generateMockToken = (userId: string): string => {
  return `mock_token_${userId}_${Date.now()}`;
};

export const mockAuthService = {
  login: async (email: string, password: string): Promise<LoginResponse> => {
    await delay(800);
    const user = mockUsers.find(
      (u) => u.email === email && password.length >= 6
    );
    if (!user) {
      throw { message: "Invalid email or password", status: 401 };
    }
    if (user.status === "suspended" || user.status === "banned") {
      throw { message: "Account is suspended", status: 403 };
    }
    return {
      access: generateMockToken(user.id),
      refresh: generateMockToken(`${user.id}_refresh`),
      user,
    };
  },

  register: async (
    data: RegisterData
  ): Promise<LoginResponse> => {
    await delay(800);
    const existing = mockUsers.find((u) => u.email === data.email);
    if (existing) {
      throw { message: "Email already registered", status: 400 };
    }
    const newUser: MockUser = {
      id: `user-${Date.now()}`,
      email: data.email,
      username: data.username,
      firstName: data.first_name,
      lastName: data.last_name,
      role: data.role,
      status: "active",
      verified: false,
      createdAt: new Date().toISOString(),
    };
    mockUsers.push(newUser);
    return {
      access: generateMockToken(newUser.id),
      refresh: generateMockToken(`${newUser.id}_refresh`),
      user: newUser,
    };
  },

  getCurrentUser: async (userId: string): Promise<MockUser> => {
    await delay(300);
    const user = mockUsers.find((u) => u.id === userId);
    if (!user) throw { message: "User not found", status: 404 };
    return user;
  },

  getAllUsers: async (): Promise<MockUser[]> => {
    await delay(500);
    return [...mockUsers];
  },

  updateUserStatus: async (
    userId: string,
    status: "active" | "suspended" | "banned"
  ): Promise<MockUser> => {
    await delay(400);
    const user = mockUsers.find((u) => u.id === userId);
    if (!user) throw { message: "User not found", status: 404 };
    user.status = status;
    return user;
  },
};

// ============================================================================
// SELLER / MERCHANT SERVICES
// ============================================================================

export const mockSellerService = {
  // Get seller profile by ID
  getSeller: async (sellerId: string): Promise<MockSeller> => {
    await delay(400);
    const seller = mockSellers.find((s) => s.id === sellerId);
    if (!seller) throw { message: "Seller not found", status: 404 };
    return seller;
  },

  // Get seller by user ID
  getSellerByUserId: async (userId: string): Promise<MockSeller | null> => {
    await delay(300);
    return mockSellers.find((s) => s.userId === userId) || null;
  },

  // Get all approved sellers (for marketplace)
  getAllSellers: async (): Promise<MockSeller[]> => {
    await delay(500);
    return mockSellers.filter((s) => s.status === "approved");
  },

  // Get featured sellers (highest rated)
  getFeaturedSellers: async (limit: number = 4): Promise<MockSeller[]> => {
    await delay(400);
    return mockSellers
      .filter((s) => s.status === "approved")
      .sort((a, b) => b.rating - a.rating)
      .slice(0, limit);
  },

  // Get seller products
  getSellerProducts: async (sellerId: string): Promise<MockProduct[]> => {
    await delay(400);
    return mockSellerProducts.filter((p) => p.sellerId === sellerId);
  },

  // Get all products (for marketplace browsing)
  getAllProducts: async (): Promise<MockProduct[]> => {
    await delay(500);
    return mockSellerProducts.filter((p) => p.status === "active");
  },

  // Create a new product
  createProduct: async (
    data: Omit<MockProduct, "id" | "createdAt" | "updatedAt" | "rating" | "reviews" | "stockStatus">
  ): Promise<MockProduct> => {
    await delay(600);
    const newProduct: MockProduct = {
      ...data,
      id: `sp-${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      rating: 0,
      reviews: 0,
      stockStatus: data.quantity > 0 ? "in_stock" : "out_of_stock",
    };
    mockSellerProducts.unshift(newProduct);
    // Update seller product count
    const seller = mockSellers.find((s) => s.id === data.sellerId);
    if (seller) seller.totalProducts += 1;
    return newProduct;
  },

  // Update a product
  updateProduct: async (
    id: string,
    data: Partial<MockProduct>
  ): Promise<MockProduct> => {
    await delay(500);
    const index = mockSellerProducts.findIndex((p) => p.id === id);
    if (index === -1) throw { message: "Product not found", status: 404 };
    mockSellerProducts[index] = {
      ...mockSellerProducts[index],
      ...data,
      updatedAt: new Date().toISOString(),
    };
    return mockSellerProducts[index];
  },

  // Delete a product
  deleteProduct: async (id: string): Promise<void> => {
    await delay(400);
    const index = mockSellerProducts.findIndex((p) => p.id === id);
    if (index === -1) throw { message: "Product not found", status: 404 };
    const product = mockSellerProducts[index];
    mockSellerProducts.splice(index, 1);
    // Update seller product count
    const seller = mockSellers.find((s) => s.id === product.sellerId);
    if (seller && seller.totalProducts > 0) seller.totalProducts -= 1;
  },

  // Get seller orders
  getSellerOrders: async (sellerId: string): Promise<MockOrder[]> => {
    await delay(400);
    return mockSellerOrders.filter((o) => o.sellerId === sellerId);
  },

  // Update order status
  updateOrderStatus: async (
    orderId: string,
    status: MockOrder["status"]
  ): Promise<MockOrder> => {
    await delay(400);
    const order = mockSellerOrders.find((o) => o.id === orderId);
    if (!order) throw { message: "Order not found", status: 404 };
    order.status = status;
    order.updatedAt = new Date().toISOString();
    return order;
  },

  // Get seller analytics
  getSellerAnalytics: async (sellerId: string): Promise<MockAnalytics> => {
    await delay(500);
    const analytics = mockAnalytics[sellerId];
    if (!analytics) {
      return {
        revenue: [],
        orders: [],
        topProducts: [],
        categoryBreakdown: [],
        dailyVisitors: [],
      };
    }
    return analytics;
  },

  // Update store settings
  updateStoreSettings: async (
    sellerId: string,
    data: Partial<MockSeller>
  ): Promise<MockSeller> => {
    await delay(500);
    const seller = mockSellers.find((s) => s.id === sellerId);
    if (!seller) throw { message: "Seller not found", status: 404 };
    Object.assign(seller, data);
    return seller;
  },
};

// ============================================================================
// MERCHANT APPLICATION SERVICES
// ============================================================================

export const mockMerchantService = {
  // Submit merchant application
  submitApplication: async (
    data: MerchantApplicationData
  ): Promise<MockMerchantApplication> => {
    await delay(800);
    const newApp: MockMerchantApplication = {
      id: `app-${Date.now()}`,
      fullName: data.fullName,
      businessName: data.businessName,
      phoneNumber: data.phoneNumber,
      email: data.email,
      tpin: data.tpin,
      businessAddress: data.businessAddress,
      businessDescription: data.businessDescription,
      storeLogo: data.storeLogo || "https://via.placeholder.com/150",
      nrcDocument: data.nrcDocument || "/docs/default.pdf",
      status: "pending",
      appliedAt: new Date().toISOString(),
    };
    mockMerchantApplications.unshift(newApp);
    return newApp;
  },

  // Get all applications (admin)
  getApplications: async (): Promise<MockMerchantApplication[]> => {
    await delay(500);
    return [...mockMerchantApplications];
  },

  // Get pending applications (admin)
  getPendingApplications: async (): Promise<MockMerchantApplication[]> => {
    await delay(400);
    return mockMerchantApplications.filter((a) => a.status === "pending");
  },

  // Approve application (admin)
  approveApplication: async (
    applicationId: string
  ): Promise<MockMerchantApplication> => {
    await delay(500);
    const app = mockMerchantApplications.find((a) => a.id === applicationId);
    if (!app) throw { message: "Application not found", status: 404 };
    app.status = "approved";
    app.reviewedAt = new Date().toISOString();

    // Create seller record
    const newSeller: MockSeller = {
      id: `seller-${Date.now()}`,
      userId: `user-${Date.now()}`,
      fullName: app.fullName,
      businessName: app.businessName,
      phoneNumber: app.phoneNumber,
      email: app.email,
      tpin: app.tpin,
      businessAddress: app.businessAddress,
      businessDescription: app.businessDescription,
      storeLogo: app.storeLogo,
      storeBanner: "https://via.placeholder.com/1200x300",
      nrcDocument: app.nrcDocument,
      status: "approved",
      appliedAt: app.appliedAt,
      approvedAt: new Date().toISOString(),
      rating: 0,
      totalProducts: 0,
      totalOrders: 0,
      revenue: 0,
      verified: true,
      socialLinks: {},
      contactInfo: {
        phone: app.phoneNumber,
        email: app.email,
        address: app.businessAddress,
      },
    };
    mockSellers.push(newSeller);

    // Create user for seller
    mockUsers.push({
      id: newSeller.userId,
      email: app.email,
      username: app.businessName.toLowerCase().replace(/\s+/g, ""),
      firstName: app.fullName.split(" ")[0],
      lastName: app.fullName.split(" ").slice(1).join(" "),
      role: "seller",
      status: "active",
      verified: true,
      createdAt: new Date().toISOString(),
      sellerId: newSeller.id,
    });

    return app;
  },

  // Reject application (admin)
  rejectApplication: async (
    applicationId: string
  ): Promise<MockMerchantApplication> => {
    await delay(400);
    const app = mockMerchantApplications.find((a) => a.id === applicationId);
    if (!app) throw { message: "Application not found", status: 404 };
    app.status = "rejected";
    app.reviewedAt = new Date().toISOString();
    return app;
  },

  // Suspend seller (admin)
  suspendSeller: async (sellerId: string): Promise<MockSeller> => {
    await delay(400);
    const seller = mockSellers.find((s) => s.id === sellerId);
    if (!seller) throw { message: "Seller not found", status: 404 };
    seller.status = "suspended";
    // Also suspend the user
    const user = mockUsers.find((u) => u.id === seller.userId);
    if (user) user.status = "suspended";
    return seller;
  },
};

// ============================================================================
// ADMIN SERVICES
// ============================================================================

export const mockAdminService = {
  // Get platform analytics
  getPlatformAnalytics: async () => {
    await delay(500);
    return mockPlatformAnalytics;
  },

  // Get all products (for moderation)
  getAllProducts: async (): Promise<MockProduct[]> => {
    await delay(500);
    return [...mockSellerProducts];
  },

  // Remove/flag product (admin)
  removeProduct: async (productId: string): Promise<void> => {
    await delay(400);
    const index = mockSellerProducts.findIndex((p) => p.id === productId);
    if (index !== -1) {
      mockSellerProducts[index].status = "archived";
    }
  },

  // Get all sellers
  getAllSellers: async (): Promise<MockSeller[]> => {
    await delay(500);
    return [...mockSellers];
  },

  // Get all orders
  getAllOrders: async (): Promise<MockOrder[]> => {
    await delay(500);
    return [...mockSellerOrders];
  },

  // Platform analytics over time
  getRevenueChart: async () => {
    await delay(400);
    return [
      { month: "Jan", revenue: 85000, orders: 42 },
      { month: "Feb", revenue: 95000, orders: 48 },
      { month: "Mar", revenue: 78000, orders: 38 },
      { month: "Apr", revenue: 112000, orders: 55 },
      { month: "May", revenue: 98000, orders: 50 },
      { month: "Jun", revenue: 125000, orders: 62 },
    ];
  },
};

// ============================================================================
// PRODUCT GALLERY / BUYER ENHANCEMENTS
// ============================================================================

export const mockGalleryService = {
  // Get product with extra images
  getProductWithGallery: async (productId: string): Promise<MockProduct & { galleryImages: string[] }> => {
    await delay(400);
    const product = mockSellerProducts.find((p) => p.id === productId);
    if (!product) throw { message: "Product not found", status: 404 };
    // Generate additional mock gallery images
    const baseColors = ["4F46E5", "FF6B6B", "10B981", "F59E0B", "8B5CF6"];
    const galleryImages = product.images.concat(
      baseColors.map(
        (color) => `https://via.placeholder.com/600x600/${color}/ffffff?text=${encodeURIComponent(product.name.slice(0, 20))}`
      )
    );
    return { ...product, galleryImages };
  },
};