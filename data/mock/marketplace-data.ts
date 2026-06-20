// Mock data for marketplace transformation
// All data is realistic mock data for development purposes

export interface MockSeller {
  id: string;
  userId: string;
  fullName: string;
  businessName: string;
  phoneNumber: string;
  email: string;
  tpin: string;
  businessAddress: string;
  businessDescription: string;
  storeLogo: string;
  storeBanner: string;
  nrcDocument: string;
  status: "pending" | "approved" | "rejected" | "suspended";
  appliedAt: string;
  approvedAt?: string;
  rating: number;
  totalProducts: number;
  totalOrders: number;
  revenue: number;
  verified: boolean;
  socialLinks: {
    facebook?: string;
    twitter?: string;
    instagram?: string;
    whatsapp?: string;
  };
  contactInfo: {
    phone: string;
    email: string;
    address: string;
  };
}

export interface MockMerchantApplication {
  id: string;
  fullName: string;
  businessName: string;
  phoneNumber: string;
  email: string;
  tpin: string;
  businessAddress: string;
  businessDescription: string;
  storeLogo: string;
  nrcDocument: string;
  status: "pending" | "approved" | "rejected";
  appliedAt: string;
  reviewedAt?: string;
  reviewedBy?: string;
}

export interface MockProduct {
  id: string;
  name: string;
  description: string;
  category: string;
  price: number;
  quantity: number;
  sku: string;
  brand: string;
  status: "active" | "inactive" | "archived";
  images: string[];
  sellerId: string;
  sellerName: string;
  createdAt: string;
  updatedAt: string;
  rating: number;
  reviews: number;
  stockStatus: "in_stock" | "low_stock" | "out_of_stock";
}

export interface MockOrder {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  items: MockOrderItem[];
  total: number;
  status: "pending" | "processing" | "completed" | "cancelled";
  createdAt: string;
  updatedAt: string;
  shippingAddress: string;
  paymentMethod: string;
  sellerId: string;
  notes?: string;
}

export interface MockOrderItem {
  productId: string;
  productName: string;
  quantity: number;
  price: number;
  image: string;
}

export interface MockUser {
  id: string;
  email: string;
  username: string;
  firstName: string;
  lastName: string;
  role: "buyer" | "seller" | "admin";
  status: "active" | "suspended" | "banned";
  verified: boolean;
  createdAt: string;
  sellerId?: string;
}

export interface MockAnalytics {
  revenue: { month: string; amount: number }[];
  orders: { month: string; count: number }[];
  topProducts: { id: string; name: string; sales: number; revenue: number }[];
  categoryBreakdown: { category: string; count: number; revenue: number }[];
  dailyVisitors: { date: string; count: number }[];
}

// Mock Stores/Sellers
export const mockSellers: MockSeller[] = [
  {
    id: "seller-1",
    userId: "user-seller-1",
    fullName: "John Mwale",
    businessName: "Mwale Electronics",
    phoneNumber: "+260 97 1234567",
    email: "john@mwaleelectronics.com",
    tpin: "1001234567",
    businessAddress: "23 Cairo Road, Lusaka, Zambia",
    businessDescription: "Leading supplier of computer hardware and electronics in Zambia. We stock the latest tech products at competitive prices.",
    storeLogo: "https://via.placeholder.com/150",
    storeBanner: "https://via.placeholder.com/1200x300",
    nrcDocument: "/docs/nrc-sample.pdf",
    status: "approved",
    appliedAt: "2025-01-15T08:00:00Z",
    approvedAt: "2025-01-18T10:00:00Z",
    rating: 4.5,
    totalProducts: 45,
    totalOrders: 230,
    revenue: 450000,
    verified: true,
    socialLinks: {
      facebook: "https://facebook.com/mwaleelectronics",
      whatsapp: "+260971234567",
    },
    contactInfo: {
      phone: "+260 97 1234567",
      email: "john@mwaleelectronics.com",
      address: "23 Cairo Road, Lusaka, Zambia",
    },
  },
  {
    id: "seller-2",
    userId: "user-seller-2",
    fullName: "Alice Banda",
    businessName: "Banda Tech Hub",
    phoneNumber: "+260 96 7654321",
    email: "alice@bandatech.com",
    tpin: "1007654321",
    businessAddress: "45 Freedom Way, Ndola, Zambia",
    businessDescription: "Your one-stop shop for computers, laptops, and IT accessories. We offer genuine products with warranty.",
    storeLogo: "https://via.placeholder.com/150",
    storeBanner: "https://via.placeholder.com/1200x300",
    nrcDocument: "/docs/nrc-sample2.pdf",
    status: "approved",
    appliedAt: "2025-02-01T09:00:00Z",
    approvedAt: "2025-02-05T11:00:00Z",
    rating: 4.8,
    totalProducts: 32,
    totalOrders: 180,
    revenue: 320000,
    verified: true,
    socialLinks: {
      instagram: "https://instagram.com/bandatech",
      facebook: "https://facebook.com/bandatech",
    },
    contactInfo: {
      phone: "+260 96 7654321",
      email: "alice@bandatech.com",
      address: "45 Freedom Way, Ndola, Zambia",
    },
  },
  {
    id: "seller-3",
    userId: "user-seller-3",
    fullName: "Peter Zulu",
    businessName: "Zulu Computer Parts",
    phoneNumber: "+260 95 1122334",
    email: "peter@zulucparts.com",
    tpin: "1001122334",
    businessAddress: "12 Mosi Road, Livingstone, Zambia",
    businessDescription: "Specializing in computer components, spare parts, and repair services. Quality guaranteed.",
    storeLogo: "https://via.placeholder.com/150",
    storeBanner: "https://via.placeholder.com/1200x300",
    nrcDocument: "/docs/nrc-sample3.pdf",
    status: "approved",
    appliedAt: "2025-03-10T07:00:00Z",
    approvedAt: "2025-03-12T09:00:00Z",
    rating: 4.2,
    totalProducts: 28,
    totalOrders: 95,
    revenue: 185000,
    verified: true,
    socialLinks: {},
    contactInfo: {
      phone: "+260 95 1122334",
      email: "peter@zulucparts.com",
      address: "12 Mosi Road, Livingstone, Zambia",
    },
  },
  {
    id: "seller-4",
    userId: "user-seller-4",
    fullName: "Grace Phiri",
    businessName: "Grace Gadgets",
    phoneNumber: "+260 97 9988776",
    email: "grace@gracegadgets.com",
    tpin: "1009988776",
    businessAddress: "89 Katondo Street, Lusaka, Zambia",
    businessDescription: "Premium gadgets and accessories for tech enthusiasts. Authorized dealer for major brands.",
    storeLogo: "https://via.placeholder.com/150",
    storeBanner: "https://via.placeholder.com/1200x300",
    nrcDocument: "/docs/nrc-sample4.pdf",
    status: "pending",
    appliedAt: "2025-06-01T14:00:00Z",
    rating: 0,
    totalProducts: 0,
    totalOrders: 0,
    revenue: 0,
    verified: false,
    socialLinks: {},
    contactInfo: {
      phone: "+260 97 9988776",
      email: "grace@gracegadgets.com",
      address: "89 Katondo Street, Lusaka, Zambia",
    },
  },
  {
    id: "seller-5",
    userId: "user-seller-5",
    fullName: "David Chanda",
    businessName: "Chanda Tech Solutions",
    phoneNumber: "+260 96 5544332",
    email: "david@chandatech.com",
    tpin: "1005544332",
    businessAddress: "55 Makishi Road, Kitwe, Zambia",
    businessDescription: "Enterprise IT solutions and hardware supplies. Serving businesses across Zambia.",
    storeLogo: "https://via.placeholder.com/150",
    storeBanner: "https://via.placeholder.com/1200x300",
    nrcDocument: "/docs/nrc-sample5.pdf",
    status: "rejected",
    appliedAt: "2025-04-20T10:00:00Z",
    rating: 0,
    totalProducts: 0,
    totalOrders: 0,
    revenue: 0,
    verified: false,
    socialLinks: {},
    contactInfo: {
      phone: "+260 96 5544332",
      email: "david@chandatech.com",
      address: "55 Makishi Road, Kitwe, Zambia",
    },
  },
];

// Mock Merchant Applications
export const mockMerchantApplications: MockMerchantApplication[] = [
  {
    id: "app-1",
    fullName: "Grace Phiri",
    businessName: "Grace Gadgets",
    phoneNumber: "+260 97 9988776",
    email: "grace@gracegadgets.com",
    tpin: "1009988776",
    businessAddress: "89 Katondo Street, Lusaka, Zambia",
    businessDescription: "Premium gadgets and accessories for tech enthusiasts.",
    storeLogo: "https://via.placeholder.com/150",
    nrcDocument: "/docs/nrc-grace.pdf",
    status: "pending",
    appliedAt: "2025-06-01T14:00:00Z",
  },
  {
    id: "app-2",
    fullName: "Samuel Tembo",
    businessName: "Tembo Networks",
    phoneNumber: "+260 97 3344556",
    email: "samuel@tembonetworks.com",
    tpin: "1003344556",
    businessAddress: "34 Great East Road, Lusaka, Zambia",
    businessDescription: "Networking equipment and computer accessories supplier.",
    storeLogo: "https://via.placeholder.com/150",
    nrcDocument: "/docs/nrc-samuel.pdf",
    status: "pending",
    appliedAt: "2025-06-10T09:30:00Z",
  },
  {
    id: "app-3",
    fullName: "Mary Mwila",
    businessName: "Mwila Software & Hardware",
    phoneNumber: "+260 95 6677889",
    email: "mary@mwila-tech.com",
    tpin: "1006677889",
    businessAddress: "78 Independence Avenue, Lusaka, Zambia",
    businessDescription: "Software solutions and computer hardware retailer.",
    storeLogo: "https://via.placeholder.com/150",
    nrcDocument: "/docs/nrc-mary.pdf",
    status: "pending",
    appliedAt: "2025-06-12T11:15:00Z",
  },
];

// Mock Products by Seller
export const mockSellerProducts: MockProduct[] = [
  {
    id: "sp-1",
    name: "HP Pavilion Gaming Laptop 15",
    description: "High-performance gaming laptop with Intel Core i7, 16GB RAM, 512GB SSD, NVIDIA GTX 1650",
    category: "Laptops",
    price: 15000,
    quantity: 15,
    sku: "HP-PAV-15-GAMING",
    brand: "HP",
    status: "active",
    images: ["https://via.placeholder.com/600x600"],
    sellerId: "seller-1",
    sellerName: "Mwale Electronics",
    createdAt: "2025-01-20T08:00:00Z",
    updatedAt: "2025-06-01T10:00:00Z",
    rating: 4.5,
    reviews: 23,
    stockStatus: "in_stock",
  },
  {
    id: "sp-2",
    name: "Dell XPS 13 Laptop",
    description: "Ultra-portable laptop with Intel Core i5, 8GB RAM, 256GB SSD, FHD Display",
    category: "Laptops",
    price: 18500,
    quantity: 8,
    sku: "DELL-XPS-13-2024",
    brand: "Dell",
    status: "active",
    images: ["https://via.placeholder.com/600x600"],
    sellerId: "seller-1",
    sellerName: "Mwale Electronics",
    createdAt: "2025-02-01T09:00:00Z",
    updatedAt: "2025-06-01T10:00:00Z",
    rating: 4.8,
    reviews: 15,
    stockStatus: "in_stock",
  },
  {
    id: "sp-3",
    name: "Logitech MX Master 3S Mouse",
    description: "Premium wireless mouse with 8K DPI, ergonomic design, USB-C charging",
    category: "Accessories",
    price: 2500,
    quantity: 3,
    sku: "LOG-MX3S-WHITE",
    brand: "Logitech",
    status: "active",
    images: ["https://via.placeholder.com/600x600"],
    sellerId: "seller-1",
    sellerName: "Mwale Electronics",
    createdAt: "2025-03-01T10:00:00Z",
    updatedAt: "2025-06-10T12:00:00Z",
    rating: 4.6,
    reviews: 45,
    stockStatus: "low_stock",
  },
  {
    id: "sp-4",
    name: "Samsung 27\" 4K Monitor",
    description: "Ultra HD 4K monitor with HDR10, 60Hz, IPS panel, HDMI & DisplayPort",
    category: "Monitors",
    price: 6500,
    quantity: 0,
    sku: "SAM-27-4K-UHD",
    brand: "Samsung",
    status: "inactive",
    images: ["https://via.placeholder.com/600x600"],
    sellerId: "seller-1",
    sellerName: "Mwale Electronics",
    createdAt: "2025-01-25T11:00:00Z",
    updatedAt: "2025-05-20T09:00:00Z",
    rating: 4.3,
    reviews: 12,
    stockStatus: "out_of_stock",
  },
  {
    id: "sp-5",
    name: "MacBook Air M3",
    description: "Apple MacBook Air with M3 chip, 8GB RAM, 256GB SSD, 13.6-inch Liquid Retina display",
    category: "Laptops",
    price: 22000,
    quantity: 10,
    sku: "MBA-M3-2024",
    brand: "Apple",
    status: "active",
    images: ["https://via.placeholder.com/600x600"],
    sellerId: "seller-2",
    sellerName: "Banda Tech Hub",
    createdAt: "2025-02-10T08:30:00Z",
    updatedAt: "2025-06-05T11:00:00Z",
    rating: 4.9,
    reviews: 34,
    stockStatus: "in_stock",
  },
  {
    id: "sp-6",
    name: "iPad Pro 12.9 M2",
    description: "Latest iPad Pro with M2 chip, 12.9-inch Liquid Retina XDR display, 256GB",
    category: "Tablets",
    price: 18000,
    quantity: 5,
    sku: "IPAD-PRO-129-2024",
    brand: "Apple",
    status: "active",
    images: ["https://via.placeholder.com/600x600"],
    sellerId: "seller-2",
    sellerName: "Banda Tech Hub",
    createdAt: "2025-03-15T09:00:00Z",
    updatedAt: "2025-06-08T14:00:00Z",
    rating: 4.7,
    reviews: 28,
    stockStatus: "in_stock",
  },
  {
    id: "sp-7",
    name: "AirPods Pro 2nd Gen",
    description: "Wireless earbuds with Active Noise Cancellation, Spatial Audio, USB-C",
    category: "Accessories",
    price: 4500,
    quantity: 20,
    sku: "AP-PRO-2-USB-C",
    brand: "Apple",
    status: "active",
    images: ["https://via.placeholder.com/600x600"],
    sellerId: "seller-2",
    sellerName: "Banda Tech Hub",
    createdAt: "2025-04-01T10:00:00Z",
    updatedAt: "2025-06-10T16:00:00Z",
    rating: 4.4,
    reviews: 56,
    stockStatus: "in_stock",
  },
  {
    id: "sp-8",
    name: "Intel Core i7-14700K Processor",
    description: "14th Gen desktop processor, 20 cores, 28 threads, up to 5.6 GHz",
    category: "Components",
    price: 5500,
    quantity: 2,
    sku: "INTEL-I7-14700K",
    brand: "Intel",
    status: "active",
    images: ["https://via.placeholder.com/600x600"],
    sellerId: "seller-3",
    sellerName: "Zulu Computer Parts",
    createdAt: "2025-03-20T07:00:00Z",
    updatedAt: "2025-06-01T08:00:00Z",
    rating: 4.5,
    reviews: 8,
    stockStatus: "low_stock",
  },
  {
    id: "sp-9",
    name: "NVIDIA RTX 4060 Graphics Card",
    description: "8GB GDDR6, DLSS 3, Ray Tracing, PCIe 4.0",
    category: "Components",
    price: 7500,
    quantity: 4,
    sku: "NV-RTX-4060-8GB",
    brand: "NVIDIA",
    status: "active",
    images: ["https://via.placeholder.com/600x600"],
    sellerId: "seller-3",
    sellerName: "Zulu Computer Parts",
    createdAt: "2025-04-05T08:00:00Z",
    updatedAt: "2025-06-10T09:00:00Z",
    rating: 4.6,
    reviews: 14,
    stockStatus: "in_stock",
  },
  {
    id: "sp-10",
    name: "Corsair Vengeance 32GB DDR5 RAM",
    description: "32GB (2x16GB) DDR5 5600MHz, RGB, Desktop Memory Kit",
    category: "Components",
    price: 2800,
    quantity: 0,
    sku: "COR-VEN-32G-DDR5",
    brand: "Corsair",
    status: "inactive",
    images: ["https://via.placeholder.com/600x600"],
    sellerId: "seller-3",
    sellerName: "Zulu Computer Parts",
    createdAt: "2025-04-10T09:00:00Z",
    updatedAt: "2025-05-30T10:00:00Z",
    rating: 4.3,
    reviews: 6,
    stockStatus: "out_of_stock",
  },
];

// Mock Orders
export const mockSellerOrders: MockOrder[] = [
  {
    id: "ord-1",
    orderNumber: "ORD-2025-001",
    customerName: "Brian Musonda",
    customerEmail: "brian@email.com",
    items: [
      { productId: "sp-1", productName: "HP Pavilion Gaming Laptop 15", quantity: 1, price: 15000, image: "https://via.placeholder.com/100" },
    ],
    total: 15000,
    status: "completed",
    createdAt: "2025-05-01T10:00:00Z",
    updatedAt: "2025-05-05T14:00:00Z",
    shippingAddress: "15 Mwamba Road, Lusaka, Zambia",
    paymentMethod: "Mobile Money",
    sellerId: "seller-1",
  },
  {
    id: "ord-2",
    orderNumber: "ORD-2025-002",
    customerName: "Chanda Mwila",
    customerEmail: "chanda@email.com",
    items: [
      { productId: "sp-3", productName: "Logitech MX Master 3S Mouse", quantity: 2, price: 2500, image: "https://via.placeholder.com/100" },
    ],
    total: 5000,
    status: "processing",
    createdAt: "2025-06-05T09:00:00Z",
    updatedAt: "2025-06-06T11:00:00Z",
    shippingAddress: "7 Chishango Road, Kitwe, Zambia",
    paymentMethod: "Credit Card",
    sellerId: "seller-1",
  },
  {
    id: "ord-3",
    orderNumber: "ORD-2025-003",
    customerName: "Elizabeth Phiri",
    customerEmail: "elizabeth@email.com",
    items: [
      { productId: "sp-5", productName: "MacBook Air M3", quantity: 1, price: 22000, image: "https://via.placeholder.com/100" },
      { productId: "sp-7", productName: "AirPods Pro 2nd Gen", quantity: 1, price: 4500, image: "https://via.placeholder.com/100" },
    ],
    total: 26500,
    status: "pending",
    createdAt: "2025-06-12T15:00:00Z",
    updatedAt: "2025-06-12T15:00:00Z",
    shippingAddress: "22 Nkula Road, Ndola, Zambia",
    paymentMethod: "Mobile Money",
    sellerId: "seller-2",
  },
  {
    id: "ord-4",
    orderNumber: "ORD-2025-004",
    customerName: "Thomas Banda",
    customerEmail: "thomas@email.com",
    items: [
      { productId: "sp-8", productName: "Intel Core i7-14700K Processor", quantity: 1, price: 5500, image: "https://via.placeholder.com/100" },
      { productId: "sp-9", productName: "NVIDIA RTX 4060 Graphics Card", quantity: 1, price: 7500, image: "https://via.placeholder.com/100" },
    ],
    total: 13000,
    status: "pending",
    createdAt: "2025-06-14T10:30:00Z",
    updatedAt: "2025-06-14T10:30:00Z",
    shippingAddress: "5 Freedom Avenue, Lusaka, Zambia",
    paymentMethod: "Bank Transfer",
    sellerId: "seller-3",
  },
  {
    id: "ord-5",
    orderNumber: "ORD-2025-005",
    customerName: "Sarah Mwansa",
    customerEmail: "sarah@email.com",
    items: [
      { productId: "sp-2", productName: "Dell XPS 13 Laptop", quantity: 1, price: 18500, image: "https://via.placeholder.com/100" },
    ],
    total: 18500,
    status: "cancelled",
    createdAt: "2025-05-20T08:00:00Z",
    updatedAt: "2025-05-21T09:00:00Z",
    shippingAddress: "33 Mosi Avenue, Livingstone, Zambia",
    paymentMethod: "Mobile Money",
    sellerId: "seller-1",
    notes: "Customer requested cancellation",
  },
  {
    id: "ord-6",
    orderNumber: "ORD-2025-006",
    customerName: "Michael Zulu",
    customerEmail: "michael@email.com",
    items: [
      { productId: "sp-6", productName: "iPad Pro 12.9 M2", quantity: 1, price: 18000, image: "https://via.placeholder.com/100" },
    ],
    total: 18000,
    status: "processing",
    createdAt: "2025-06-10T11:00:00Z",
    updatedAt: "2025-06-11T10:00:00Z",
    shippingAddress: "12 Ngoni Road, Lusaka, Zambia",
    paymentMethod: "Credit Card",
    sellerId: "seller-2",
  },
];

// Mock Users
export const mockUsers: MockUser[] = [
  { id: "user-1", email: "buyer@princetech.com", username: "buyer1", firstName: "Test", lastName: "Buyer", role: "buyer", status: "active", verified: true, createdAt: "2025-01-01T08:00:00Z" },
  { id: "user-seller-1", email: "john@mwaleelectronics.com", username: "johnelectronics", firstName: "John", lastName: "Mwale", role: "seller", status: "active", verified: true, createdAt: "2025-01-10T08:00:00Z", sellerId: "seller-1" },
  { id: "user-seller-2", email: "alice@bandatech.com", username: "alicebanda", firstName: "Alice", lastName: "Banda", role: "seller", status: "active", verified: true, createdAt: "2025-01-20T09:00:00Z", sellerId: "seller-2" },
  { id: "user-seller-3", email: "peter@zulucparts.com", username: "peterzulu", firstName: "Peter", lastName: "Zulu", role: "seller", status: "active", verified: true, createdAt: "2025-02-15T07:00:00Z", sellerId: "seller-3" },
  { id: "user-seller-4", email: "grace@gracegadgets.com", username: "gracegadgets", firstName: "Grace", lastName: "Phiri", role: "seller", status: "active", verified: false, createdAt: "2025-06-01T14:00:00Z", sellerId: "seller-4" },
  { id: "user-seller-5", email: "david@chandatech.com", username: "davidtech", firstName: "David", lastName: "Chanda", role: "seller", status: "suspended", verified: false, createdAt: "2025-04-15T10:00:00Z", sellerId: "seller-5" },
  { id: "user-admin-1", email: "admin@princetech.com", username: "admin", firstName: "Admin", lastName: "User", role: "admin", status: "active", verified: true, createdAt: "2025-01-01T08:00:00Z" },
];

// Mock Analytics Data
export const mockAnalytics: Record<string, MockAnalytics> = {
  "seller-1": {
    revenue: [
      { month: "Jan", amount: 45000 },
      { month: "Feb", amount: 52000 },
      { month: "Mar", amount: 38000 },
      { month: "Apr", amount: 62000 },
      { month: "May", amount: 48000 },
      { month: "Jun", amount: 55000 },
    ],
    orders: [
      { month: "Jan", count: 15 },
      { month: "Feb", count: 20 },
      { month: "Mar", count: 12 },
      { month: "Apr", count: 25 },
      { month: "May", count: 18 },
      { month: "Jun", count: 22 },
    ],
    topProducts: [
      { id: "sp-1", name: "HP Pavilion Gaming Laptop 15", sales: 45, revenue: 675000 },
      { id: "sp-2", name: "Dell XPS 13 Laptop", sales: 28, revenue: 518000 },
      { id: "sp-3", name: "Logitech MX Master 3S Mouse", sales: 67, revenue: 167500 },
    ],
    categoryBreakdown: [
      { category: "Laptops", count: 30, revenue: 450000 },
      { category: "Accessories", count: 10, revenue: 25000 },
      { category: "Monitors", count: 5, revenue: 32500 },
    ],
    dailyVisitors: [
      { date: "2025-06-01", count: 45 },
      { date: "2025-06-02", count: 52 },
      { date: "2025-06-03", count: 38 },
      { date: "2025-06-04", count: 61 },
      { date: "2025-06-05", count: 55 },
    ],
  },
  "seller-2": {
    revenue: [
      { month: "Jan", amount: 32000 },
      { month: "Feb", amount: 41000 },
      { month: "Mar", amount: 39000 },
      { month: "Apr", amount: 48000 },
      { month: "May", amount: 44000 },
      { month: "Jun", amount: 52000 },
    ],
    orders: [
      { month: "Jan", count: 10 },
      { month: "Feb", count: 14 },
      { month: "Mar", count: 12 },
      { month: "Apr", count: 18 },
      { month: "May", count: 16 },
      { month: "Jun", count: 20 },
    ],
    topProducts: [
      { id: "sp-5", name: "MacBook Air M3", sales: 32, revenue: 704000 },
      { id: "sp-6", name: "iPad Pro 12.9 M2", sales: 18, revenue: 324000 },
      { id: "sp-7", name: "AirPods Pro 2nd Gen", sales: 55, revenue: 247500 },
    ],
    categoryBreakdown: [
      { category: "Laptops", count: 15, revenue: 330000 },
      { category: "Tablets", count: 8, revenue: 144000 },
      { category: "Accessories", count: 9, revenue: 40500 },
    ],
    dailyVisitors: [
      { date: "2025-06-01", count: 38 },
      { date: "2025-06-02", count: 42 },
      { date: "2025-06-03", count: 35 },
      { date: "2025-06-04", count: 48 },
      { date: "2025-06-05", count: 44 },
    ],
  },
  "seller-3": {
    revenue: [
      { month: "Jan", amount: 12000 },
      { month: "Feb", amount: 18000 },
      { month: "Mar", amount: 22000 },
      { month: "Apr", amount: 28000 },
      { month: "May", amount: 25000 },
      { month: "Jun", amount: 30000 },
    ],
    orders: [
      { month: "Jan", count: 5 },
      { month: "Feb", count: 8 },
      { month: "Mar", count: 10 },
      { month: "Apr", count: 12 },
      { month: "May", count: 11 },
      { month: "Jun", count: 14 },
    ],
    topProducts: [
      { id: "sp-8", name: "Intel Core i7-14700K Processor", sales: 15, revenue: 82500 },
      { id: "sp-9", name: "NVIDIA RTX 4060 Graphics Card", sales: 22, revenue: 165000 },
    ],
    categoryBreakdown: [
      { category: "Components", count: 15, revenue: 105000 },
    ],
    dailyVisitors: [
      { date: "2025-06-01", count: 22 },
      { date: "2025-06-02", count: 28 },
      { date: "2025-06-03", count: 19 },
      { date: "2025-06-04", count: 32 },
      { date: "2025-06-05", count: 25 },
    ],
  },
};

// Platform-wide analytics (admin)
export const mockPlatformAnalytics = {
  totalRevenue: 1250000,
  totalOrders: 510,
  totalProducts: 125,
  totalSellers: 5,
  totalBuyers: 450,
  pendingApplications: 3,
  revenueGrowth: 12.5,
  orderGrowth: 8.3,
  sellerGrowth: 25.0,
  buyerGrowth: 15.2,
};

// Helper functions
export const delay = (ms: number = 500) => new Promise((res) => setTimeout(res, ms));