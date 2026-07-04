// Register ts-node so we can require TypeScript modules in a Node (CJS) script
require("ts-node/register");

const {
  mockMerchantService,
  mockSellerService,
  mockAdminService,
} = require("../services/mock/marketplace-service");
const { delay } = require("../data/mock/marketplace-data");

async function runSimulation() {
  console.log("Starting merchant flow simulation (runner)...");

  const application = await mockMerchantService.submitApplication({
    fullName: "Test Merchant",
    businessName: "TestStore",
    phoneNumber: "+1000000000",
    email: `merchant+${Date.now()}@example.com`,
    tpin: "123456",
    businessAddress: "123 Test Lane",
    businessDescription: "A test merchant store",
  });
  console.log("Submitted application:", application.id, application.status);

  const pending = await mockMerchantService.getPendingApplications();
  const found = pending.find((p) => p.id === application.id);
  console.log("Pending contains application:", !!found);

  await mockMerchantService.approveApplication(application.id);
  console.log("Application approved by admin.");

  await delay(200);

  const sellers = await mockAdminService.getAllSellers();
  const seller = sellers.find(
    (s) => s.businessName === application.businessName,
  );
  if (!seller) {
    console.error("ERROR: Seller record not found after approval.");
    process.exit(1);
  }
  console.log("Found seller:", seller.id, seller.businessName);

  const product = await mockSellerService.createProduct({
    sellerId: seller.id,
    name: "Test Product",
    description: "A product used for simulation",
    price: 9.99,
    quantity: 10,
    images: ["https://via.placeholder.com/400"],
    category: "testing",
    status: "active",
  });
  console.log("Product created:", product.id, product.name);

  const marketProducts = await mockSellerService.getAllProducts();
  const visible = marketProducts.find((p) => p.id === product.id);
  console.log("Product visible to buyers:", !!visible);

  const updated = await mockSellerService.updateProduct(product.id, {
    name: "Test Product Updated",
  });
  console.log("Product updated name:", updated.name === "Test Product Updated");

  await mockSellerService.deleteProduct(product.id);
  console.log("Product deleted.");

  const afterDelete = await mockSellerService.getAllProducts();
  const stillVisible = afterDelete.find((p) => p.id === product.id);
  console.log("Product still visible after delete:", !!stillVisible);

  console.log("Simulation complete.");
}

runSimulation().catch((err) => {
  console.error("Simulation failed (runner):", err);
  process.exit(1);
});
