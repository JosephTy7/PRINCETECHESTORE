import type { Product } from "@/types/product";

export const MOCK_PRODUCTS: Product[] = [
  {
    id: "1",
    name: "Alienware 17R2 Workstation / Gaming Laptop",
    price: "10,000",
    originalPrice: "11,500",
  image: require("../assets/images/1.jpg"),
    rating: 4.8,
    reviews: 46,
    category: "Computers",
    description:
      "High-performance gaming laptop featuring Intel Core i7-4720HQ, 16GB RAM, 128GB SSD + 1TB HDD, and Nvidia GeForce GTX 970 4GB graphics. 17.3-inch FHD display, sleek design, Windows 11 Pro.",
    inStock: true,
    seller: {
      name: "PrinceTech Innovations Limited",
      rating: 4.8,
      verified: true,
    },
    highlights: [
      "Comes with 5 free games",
      "3 months warranty",
      "Receipt provided upon purchase"
    ],
    userReviews: [
      {
        id: "r1",
        userId: "u1",
        userName: "John Mwale",
        rating: 5,
        comment: "Super smooth performance for heavy games. Worth every kwacha!",
        createdAt: "2025-01-12",
        helpful: 9,
      },
      {
        id: "r2",
        userId: "u2",
        userName: "Tina Phiri",
        rating: 4,
        comment: "Design feels premium and battery lasts longer than expected.",
        createdAt: "2025-01-10",
        helpful: 5,
      },
    ],
  },
  {
    id: "2",
    name: "HP Elitebook G1 Gaming Laptop",
    price: "14,000",
    originalPrice: "16,000",
  image: require("../assets/images/2.jpg"),
    rating: 4.7,
    reviews: 38,
    category: "Computers",
    description:
      "Powerful laptop with Intel Core i5 8th Gen, 16GB RAM, 512GB SSD, Nvidia GeForce GTX 1050 4GB graphics, and 15.6-inch FHD screen. Windows 11 Pro included.",
    inStock: true,
    seller: {
      name: "PrinceTech Innovations Limited",
      rating: 4.8,
      verified: true,
    },
    highlights: [
      "Free laptop bag + 5 free games",
      "3 months warranty",
      "Receipt provided upon purchase"
    ],
    userReviews: [
      {
        id: "r3",
        userId: "u3",
        userName: "Peter Mwape",
        rating: 5,
        comment: "Excellent build quality and smooth performance on all games.",
        createdAt: "2025-02-02",
        helpful: 7,
      },
      {
        id: "r4",
        userId: "u4",
        userName: "Grace Tembo",
        rating: 4,
        comment: "Battery life is good and screen clarity is superb.",
        createdAt: "2025-02-05",
        helpful: 5,
      },
    ],
  },
  {
    id: "3",
    name: "Duo Monitor Setup",
    price: "1,650",
    originalPrice: "1,900",
  image: require("../assets/images/3.jpg"),
    rating: 4.5,
    reviews: 20,
    category: "Accessories",
    description: "High-quality dual monitor setup for productivity and gaming.",
    inStock: true,
    seller: {
      name: "PrinceTech Innovations Limited",
      rating: 4.8,
      verified: true,
    },
    highlights: [
      "Supports dual monitors",
      "Easy setup",
      "Receipt provided upon purchase"
    ],
    userReviews: [
      {
        id: "r5",
        userId: "u5",
        userName: "Chanda Lungu",
        rating: 5,
        comment: "Great setup for multitasking. Works perfectly.",
        createdAt: "2025-03-01",
        helpful: 3,
      },
      {
        id: "r6",
        userId: "u6",
        userName: "Brian Mumba",
        rating: 4,
        comment: "Easy to install, looks sleek on my desk.",
        createdAt: "2025-03-03",
        helpful: 2,
      },
    ],
  },
  {
    id: "4",
    name: "MSI Workstation",
    price: "23,500",
    originalPrice: 26000,
  image: require("../assets/images/4.jpg"),
    rating: 4.9,
    reviews: 25,
    category: "Computers",
    description:
      "MSI high-performance workstation with Intel Core i5 12th Gen, 16GB RAM, 512GB SSD, Nvidia RTX 2060Ti 12GB graphics, liquid cooling, and Windows 11 Pro.",
    inStock: true,
    seller: {
      name: "PrinceTech Innovations Limited",
      rating: 4.8,
      verified: true,
    },
    highlights: [
      "Liquid cooled with good airflow",
      "3 months warranty",
      "Receipt provided upon purchase"
    ],
    userReviews: [
      {
        id: "r7",
        userId: "u7",
        userName: "Mary Phiri",
        rating: 5,
        comment: "Perfect for video editing and gaming. Super quiet too!",
        createdAt: "2025-03-10",
        helpful: 6,
      },
      {
        id: "r8",
        userId: "u8",
        userName: "Elvis Banda",
        rating: 4,
        comment: "High performance and smooth experience.",
        createdAt: "2025-03-12",
        helpful: 4,
      },
    ],
  },
  {
    id: "5",
    name: "Acer Wireless Gaming Mouse",
    price: "750",
    originalPrice: "900",
  image: require("../assets/images/5.jpg"),
    rating: 4.6,
    reviews: 40,
    category: "Accessories",
    description:
      "Wireless gaming mouse with RGB lighting, more than 2400 DPI, rechargeable battery, and modern design.",
    inStock: true,
    seller: {
      name: "PrinceTech Innovations Limited",
      rating: 4.8,
      verified: true,
    },
    highlights: [
      "Full RGB support",
      "Wireless with rechargeable battery",
      "High DPI and ergonomic design"
    ],
    userReviews: [
      {
        id: "r9",
        userId: "u9",
        userName: "Simba Chanda",
        rating: 5,
        comment: "Feels great in hand and very responsive for gaming.",
        createdAt: "2025-04-01",
        helpful: 5,
      },
      {
        id: "r10",
        userId: "u10",
        userName: "Alice Mwansa",
        rating: 4,
        comment: "Battery lasts long and design looks cool.",
        createdAt: "2025-04-03",
        helpful: 3,
      },
    ],
  },
  {
    id: "6",
    name: "HPOMEN 15 Gaming Laptop",
    price: "19,000",
    originalPrice: "22,000",
  image: require("../assets/images/6.jpg"),
    rating: 4.7,
    reviews: 32,
    category: "Computers",
    description:
      "HPOMEN 15 Gaming Laptop with Intel Core i5 8th Gen, 16GB RAM, 512GB SSD, Nvidia RTX 2060 6GB, 15.6-inch FHD display, Windows 11 Pro + MS Office.",
    inStock: true,
    seller: {
      name: "PrinceTech Innovations Limited",
      rating: 4.8,
      verified: true,
    },
    highlights: [
      "High performance gaming laptop",
      "3 months warranty",
      "Receipt provided upon purchase"
    ],
    userReviews: [
      {
        id: "r11",
        userId: "u11",
        userName: "James Phiri",
        rating: 5,
        comment: "Runs all my games smoothly and looks sleek.",
        createdAt: "2025-04-05",
        helpful: 6,
      },
      {
        id: "r12",
        userId: "u12",
        userName: "Lydia Banda",
        rating: 4,
        comment: "Battery life is decent and performance is strong.",
        createdAt: "2025-04-06",
        helpful: 3,
      },
    ],
  },
  {
    id: "7",
    name: "ASUS TUF FX506LU Gaming Laptop",
    price: "K16,500",
    originalPrice: "K18,500",
  image: require("../assets/images/7.jpg"),
    rating: 4.6,
    reviews: 30,
    category: "Computers",
    description:
      "ASUS TUF FX506LU with Intel Core i5 8th Gen, 16GB RAM, 512GB SSD, Nvidia GTX 1160Ti 6GB, 15.6-inch FHD display, Windows 11 Pro + MS Office.",
    inStock: true,
    seller: {
      name: "PrinceTech Innovations Limited",
      rating: 4.8,
      verified: true,
    },
    highlights: [
      "Gaming-ready laptop",
      "3 months warranty",
      "Receipt provided upon purchase"
    ],
    userReviews: [
      {
        id: "r13",
        userId: "u13",
        userName: "Felicity Tembo",
        rating: 5,
        comment: "Great for competitive gaming and streaming.",
        createdAt: "2025-04-10",
        helpful: 4,
      },
      {
        id: "r14",
        userId: "u14",
        userName: "Brian Mwale",
        rating: 4,
        comment: "Good value for the specs and smooth performance.",
        createdAt: "2025-04-11",
        helpful: 3,
      },
    ],
  },
  {
    id: "8",
    name: "HP Gaming Combo",
    price: "1,650",
    originalPrice: "1,900",
  image: require("../assets/images/8.jpg"),
    rating: 4.5,
    reviews: 22,
    category: "Accessories",
    description:
      "Gaming combo set with keyboard, mouse, headset, and mousepad. RGB support and sleek design.",
    inStock: true,
    seller: {
      name: "PrinceTech Innovations Limited",
      rating: 4.8,
      verified: true,
    },
    highlights: [
      "RGB support",
      "All accessories included",
      "Receipt provided upon purchase"
    ],
    userReviews: [
      {
        id: "r15",
        userId: "u15",
        userName: "Charles Lungu",
        rating: 5,
        comment: "All-in-one combo works perfectly for my gaming setup.",
        createdAt: "2025-04-15",
        helpful: 3,
      },
      {
        id: "r16",
        userId: "u16",
        userName: "Emily Phiri",
        rating: 4,
        comment: "Good quality accessories and sleek design.",
        createdAt: "2025-04-16",
        helpful: 2,
      },
    ],
  },
  {
    id: "9",
    name: "AOC Monitor",
    price: "5,500",
    originalPrice: "6,400",
  image: require("../assets/images/9.jpg"),
    rating: 4.7,
    reviews: 28,
    category: "Monitors",
    description:
      "27-inch IPS Panel monitor with 1920x1080p resolution at 75Hz, sharp and high-quality images for gaming or productivity.",
    inStock: true,
    seller: {
      name: "PrinceTech Innovations Limited",
      rating: 4.8,
      verified: true,
    },
    highlights: [
      "High-quality display",
      "Great for gaming and productivity",
      "Limited stock"
    ],
    userReviews: [
      {
        id: "r17",
        userId: "u17",
        userName: "Nathan Tembo",
        rating: 5,
        comment: "Crisp visuals and smooth performance for my work.",
        createdAt: "2025-04-20",
        helpful: 5,
      },
      {
        id: "r18",
        userId: "u18",
        userName: "Rachael Mwape",
        rating: 4,
        comment: "Colors are vibrant and viewing angles are great.",
        createdAt: "2025-04-21",
        helpful: 2,
      },
    ],
  },
  {
    id: "10",
    name: "Aorus Pro Workstation / Desktop",
    price: "85,500",
    originalPrice: "98,000",
  image: require("../assets/images/10.jpg"),
    rating: 4.9,
    reviews: 40,
    category: "Computers",
    description:
      "High-end Aorus Pro desktop for video editing, 3D rendering, drone mapping, with Intel i7 14th Gen, RTX 4070 Super 12GB, 1TB SSD + 4TB HDD, 64GB RAM, liquid cooling, and Windows 11 Pro.",
    inStock: true,
    seller: {
      name: "PrinceTech Innovations Limited",
      rating: 4.8,
      verified: true,
    },
    highlights: [
      "Includes keyboard, mouse, power cable",
      "1-year warranty",
      "10 free games"
    ],
    userReviews: [
      {
        id: "r19",
        userId: "u19",
        userName: "Victor Phiri",
        rating: 5,
        comment: "Blazing fast for all creative work. Excellent cooling system.",
        createdAt: "2025-04-25",
        helpful: 8,
      },
      {
        id: "r20",
        userId: "u20",
        userName: "Martha Banda",
        rating: 4,
        comment: "Handles multiple workloads easily. Highly recommend!",
        createdAt: "2025-04-26",
        helpful: 6,
      },
    ],
  },
    {
    id: "11",
    name: "MSI Workstation / Video Editing Desktop",
    price: "23,500",
    originalPrice: "27,000",
  image: require("../assets/images/11.jpg"),
    rating: 4.8,
    reviews: 33,
    category: "Computers",
    description: "MSI desktop with Intel i5 12th Gen, RTX 2060Ti Super 12GB, 1TB storage, 16GB RAM, liquid cooling, Windows 11 Pro, keyboard & mouse included.",
    inStock: true,
    seller: { name: "PrinceTech Innovations Limited", rating: 4.8, verified: true },
    highlights: ["1-year warranty", "Comes with all necessary software", "Keyboard & mouse included"],
    userReviews: [
      { id: "r21", userId: "u21", userName: "Sylvia Phiri", rating: 5, comment: "Perfect for rendering and gaming, very quiet.", createdAt: "2025-05-01", helpful: 5 },
      { id: "r22", userId: "u22", userName: "Kelvin Banda", rating: 4, comment: "High performance, handles everything smoothly.", createdAt: "2025-05-02", helpful: 3 }
    ]
  },
  {
    id: "12",
    name: "E-sports Electric Adjustable Table",
    price: "6,000",
    originalPrice: "7,000",
  image: require("../assets/images/12.jpg"),
    rating: 4.6,
    reviews: 21,
    category: "Furniture",
    description: "Brown table with black legs, electric height adjustment, 120x60x75cm, modern design for gaming or work.",
    inStock: true,
    seller: { name: "PrinceTech Innovations Limited", rating: 4.8, verified: true },
    highlights: ["All accessories included", "3 months warranty", "We deliver nationwide"],
    userReviews: [
      { id: "r23", userId: "u23", userName: "Linda Mwale", rating: 5, comment: "Adjustable height is very convenient for work and gaming.", createdAt: "2025-05-05", helpful: 3 },
      { id: "r24", userId: "u24", userName: "Paul Tembo", rating: 4, comment: "Sturdy and looks modern on my desk.", createdAt: "2025-05-06", helpful: 2 }
    ]
  },
  {
    id: "13",
    name: "Acer Predator Workstation / Gaming Laptop",
    price: "29,500",
    originalPrice: "34,000",
  image: require("../assets/images/13.jpg"),
    rating: 4.9,
    reviews: 28,
    category: "Computers",
    description: "Acer Predator with Intel i5 13th Gen, 16GB DDR5 RAM, 1TB SSD, RTX 4060 8GB graphics, 16-inch 2K 144Hz display, Windows 11 Pro.",
    inStock: true,
    seller: { name: "PrinceTech Innovations Limited", rating: 4.8, verified: true },
    highlights: ["Free laptop bag + 5 games", "3 months warranty", "Excellent battery life"],
    userReviews: [
      { id: "r25", userId: "u25", userName: "Thomas Phiri", rating: 5, comment: "Very fast and smooth, perfect for gaming.", createdAt: "2025-05-10", helpful: 6 },
      { id: "r26", userId: "u26", userName: "Mercy Banda", rating: 4, comment: "Screen quality is amazing, runs all software without lag.", createdAt: "2025-05-11", helpful: 4 }
    ]
  },
  {
    id: "14",
    name: "Duo Monitor Stands",
    price: "1,650",
    originalPrice: "1,900",
  image: require("../assets/images/14.jpg"),
    rating: 4.5,
    reviews: 19,
    category: "Accessories",
    description: "Monitor stand supporting 14–34 inch screens, up to 10KG, sturdy and easy to adjust.",
    inStock: true,
    seller: { name: "PrinceTech Innovations Limited", rating: 4.8, verified: true },
    highlights: ["Supports multiple monitors", "Easy to assemble", "Receipt provided"],
    userReviews: [
      { id: "r27", userId: "u27", userName: "Chris Mwape", rating: 5, comment: "Very stable and easy to adjust height.", createdAt: "2025-05-15", helpful: 2 },
      { id: "r28", userId: "u28", userName: "Fiona Tembo", rating: 4, comment: "Good quality stand, easy to set up.", createdAt: "2025-05-16", helpful: 1 }
    ]
  },
  {
    id: "15",
    name: "Thermal Cooling Paste",
    price: "150",
    originalPrice: "180",
  image: require("../assets/images/15.jpg"),
    rating: 4.6,
    reviews: 34,
    category: "Accessories",
    description: "Thermal paste for CPU cooling to improve performance and prevent overheating.",
    inStock: true,
    seller: { name: "PrinceTech Innovations Limited", rating: 4.8, verified: true },
    highlights: ["Improves cooling efficiency", "Easy to apply", "Affordable solution"],
    userReviews: [
      { id: "r29", userId: "u29", userName: "Patrick Lungu", rating: 5, comment: "Makes my PC run cooler and quieter.", createdAt: "2025-05-20", helpful: 3 },
      { id: "r30", userId: "u30", userName: "Anna Mwale", rating: 4, comment: "Good value for money, noticeable cooling effect.", createdAt: "2025-05-21", helpful: 2 }
    ]
  },
  {
    id: "16",
    name: "PC Games",
    price: "20",
    originalPrice: "25",
  image: require("../assets/images/16.jpg"),
    rating: 4.7,
    reviews: 50,
    category: "Games",
    description: "Affordable PC games collection, priced from K20 to K50, suitable for all gaming setups.",
    inStock: true,
    seller: { name: "PrinceTech Innovations Limited", rating: 4.8, verified: true },
    highlights: ["Low-cost games", "Wide variety", "Easy installation"],
    userReviews: [
      { id: "r31", userId: "u31", userName: "Mike Phiri", rating: 5, comment: "Great selection for cheap games.", createdAt: "2025-05-25", helpful: 5 },
      { id: "r32", userId: "u32", userName: "Susan Banda", rating: 4, comment: "Good quality games at affordable prices.", createdAt: "2025-05-26", helpful: 3 }
    ]
  },
  {
    id: "17",
    name: "High Quality Gaming Chair",
    price: "5,500",
    originalPrice: "6,300",
  image: require("../assets/images/17.jpg"),
    rating: 4.8,
    reviews: 27,
    category: "Furniture",
    description: "Comfortable gaming chair with armrest, neck support, adjustable height, and 360-degree rotation.",
    inStock: true,
    seller: { name: "PrinceTech Innovations Limited", rating: 4.8, verified: true },
    highlights: ["Adjustable armrest & height", "Ergonomic design", "3 months warranty"],
    userReviews: [
      { id: "r33", userId: "u33", userName: "Liam Mwale", rating: 5, comment: "Very comfortable for long gaming sessions.", createdAt: "2025-05-30", helpful: 4 },
      { id: "r34", userId: "u34", userName: "Rachel Phiri", rating: 4, comment: "Good quality and looks great in my setup.", createdAt: "2025-05-31", helpful: 2 }
    ]
  },
  {
    id: "18",
    name: "Gaming CPUs",
    price: "12,000",
    originalPrice: "13,500",
  image: require("../assets/images/18.jpg"),
    rating: 4.7,
    reviews: 22,
    category: "Computers",
    description: "High-performance gaming CPUs suitable for desktop builds, smooth multitasking and gaming.",
    inStock: true,
    seller: { name: "PrinceTech Innovations Limited", rating: 4.8, verified: true },
    highlights: ["Efficient for gaming", "High clock speeds", "Reliable brand"],
    userReviews: [
      { id: "r35", userId: "u35", userName: "Oscar Tembo", rating: 5, comment: "Boosted my gaming setup significantly.", createdAt: "2025-06-01", helpful: 3 },
      { id: "r36", userId: "u36", userName: "Grace Mwape", rating: 4, comment: "Fast and reliable CPU for gaming.", createdAt: "2025-06-02", helpful: 2 }
    ]
  },
  {
    id: "19",
    name: "Gaming Headsets",
    price: "1,200",
    originalPrice: "1,400",
  image: require("../assets/images/19.jpg"),
    rating: 4.6,
    reviews: 35,
    category: "Accessories",
    description: "High-quality gaming headsets with surround sound, noise cancellation, and comfortable fit.",
    inStock: true,
    seller: { name: "PrinceTech Innovations Limited", rating: 4.8, verified: true },
    highlights: ["Noise cancellation", "Comfortable fit", "RGB lighting"],
    userReviews: [
      { id: "r37", userId: "u37", userName: "Felix Lungu", rating: 5, comment: "Sound quality is excellent for gaming and calls.", createdAt: "2025-06-05", helpful: 4 },
      { id: "r38", userId: "u38", userName: "Olivia Phiri", rating: 4, comment: "Very comfortable and easy to use.", createdAt: "2025-06-06", helpful: 3 }
    ]
  },
  {
    id: "20",
    name: "Maono DM20 Podcast / Gaming Mic",
    price: "1,850",
    originalPrice: "2,100",
  image: require("../assets/images/20.jpg"),
    rating: 4.7,
    reviews: 30,
    category: "Accessories",
    description: "Microphone with pop filter, mic stand, noise cancellation, RGB support, and one-click mute.",
    inStock: true,
    seller: { name: "PrinceTech Innovations Limited", rating: 4.8, verified: true },
    highlights: ["Pop filter & stand included", "Noise cancellation", "RGB lighting & mute button"],
    userReviews: [
      { id: "r39", userId: "u39", userName: "Alice Tembo", rating: 5, comment: "Clear sound quality and perfect for streaming.", createdAt: "2025-06-10", helpful: 5 },
      { id: "r40", userId: "u40", userName: "Brian Mwale", rating: 4, comment: "Works great for gaming and recording.", createdAt: "2025-06-11", helpful: 3 }
    ]
  },
  {
    id: "21",
    name: "Gaming Keyboard with Lights",
    price: "1,500",
    originalPrice: "1,700",
  image: require("../assets/images/21.jpg"),
    rating: 4.6,
    reviews: 28,
    category: "Accessories",
    description: "RGB backlit gaming keyboard with mechanical keys, durable design, and anti-ghosting support.",
    inStock: true,
    seller: { name: "PrinceTech Innovations Limited", rating: 4.8, verified: true },
    highlights: ["Mechanical keys", "RGB lighting", "Anti-ghosting technology"],
    userReviews: [
      { id: "r41", userId: "u41", userName: "Liam Phiri", rating: 5, comment: "Keys feel great and lighting looks amazing.", createdAt: "2025-06-15", helpful: 4 },
      { id: "r42", userId: "u42", userName: "Fiona Mwale", rating: 4, comment: "Good quality keyboard, very responsive.", createdAt: "2025-06-16", helpful: 3 }
    ]
  },
  {
    id: "22",
    name: "Gaming Chair RGB Edition",
    price: "6,000",
    originalPrice: "6,800",
  image: require("../assets/images/22.jpg"),
    rating: 4.8,
    reviews: 26,
    category: "Furniture",
    description: "Premium gaming chair with RGB lighting, adjustable height, ergonomic armrest & neck support, 360-degree rotation.",
    inStock: true,
    seller: { name: "PrinceTech Innovations Limited", rating: 4.8, verified: true },
    highlights: ["Ergonomic & adjustable", "RGB lighting", "3 months warranty"],
    userReviews: [
      { id: "r43", userId: "u43", userName: "Elvis Tembo", rating: 5, comment: "Extremely comfortable and stylish with RGB lights.", createdAt: "2025-06-20", helpful: 5 },
      { id: "r44", userId: "u44", userName: "Joyce Banda", rating: 4, comment: "Great chair, perfect for long gaming sessions.", createdAt: "2025-06-21", helpful: 3 }
    ]
  },
  {
    id: 5,
    name: "DELL",
    price: "1.18",
    originalPrice: "1.18",
    image: "http://127.0.0.1:8000/media/products/main/20251013_142933.jpg",
    rating: "0.00",
    reviews: 0,
    category: "Gaming Laptops",
    category_name: "Gaming Laptops",
    subcategory: 1,
    subcategory_name: "Pcs",
    description: "sdfghjkl",
    stock_status: "in",
    inStock: true,
    quantity: 4,
    verified: true,
    total_reviews: 0,
    preorder_available: false,
    preorder_until: null,
    created_at: "2025-12-10T09:52:33.581498Z",
    updated_at: "2025-12-16T12:47:58.821037Z",
    seller: { name: "PrinceTech Innovations Limited", rating: 0, verified: true },
    highlights: ["In stock", "Gaming Laptop"],
    userReviews: [],
    extra_images: []
  }
];

