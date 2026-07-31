# Debug Report: Out of Stock Products Showing as In Stock

## Summary

Products marked as **out of stock on the dashboard** are still appearing as **in stock in the app** because the frontend UI components are not properly checking or displaying the stock status.

---

## Root Causes Identified

### 🔴 **Issue 1: Product Card Component Missing Stock Status Check**

**Location**: [components/product-card.tsx](components/product-card.tsx)

The `ProductCard` component (used in the explore/browse screen) does NOT:

- Check the `product.stock` or `product.status` properties
- Display "Out of Stock" badge or message
- Disable the "Add to Cart" button for out-of-stock items

**Impact**: Users can see out-of-stock products and attempt to add them to cart from the product listing.

---

### 🔴 **Issue 2: Mock Data Always Shows `inStock: true`**

**Location**: [data/products.ts](data/products.ts) (lines 15, 58, 100, 143, 186, 229, 272, 315, 358, 401, 443, 461, 479, 497, 515+)

All mock products have hardcoded `inStock: true`. If the app falls back to mock data, all products appear in stock.

**Impact**: If API calls fail or products aren't fetched, users see all products as in stock.

---

### ✅ **Issue 3: API Response Normalization Works Correctly**

**Location**: [store/slices/productsSlice.ts](store/slices/productsSlice.ts#L91)

The code correctly normalizes the API response:

```typescript
const stock_status = api.stock_status ?? (quantity > 0 ? "in" : "out");
const status =
  stock_status === "in"
    ? "active"
    : stock_status === "out"
      ? "inactive"
      : "archived";
```

✅ This is working correctly - `product.stock` and `product.status` have the right values in Redux state.

---

### ✅ **Issue 4: Product Detail Page Has Stock Check (But Inconsistent)**

**Location**: [app/product/[id].tsx](app/product/[id].tsx#L324)

Stock status IS checked on the product detail page:

```tsx
{
  product.stock > 0 || product.stock === 0
    ? product.stock > 0
      ? "In Stock"
      : "Out of stock"
    : "Out of stock";
}
```

✅ This works - users see "Out of stock" on the detail page
⚠️ But this is inconsistent with the product card component

---

## What's Happening

1. **Dashboard updates product stock** → Backend updated with `stock: 0` or `stock_status: "out"`
2. **App fetches products** → API returns correct stock status
3. **Redux normalizes data** → `product.stock = 0`, `product.status = "inactive"` ✅
4. **Product card renders** → IGNORES stock status, shows all as available ❌
5. **User adds out-of-stock item to cart** → Backend prevents purchase, but UX is confusing

---

## Recommended Fixes

### Fix 1: Update Product Card Component

Add stock status check and disable add-to-cart for out-of-stock items:

- Display "Out of Stock" badge/text
- Disable the add-to-cart button when `product.stock <= 0`
- Show visual indication (grayed out, overlay, etc.)

### Fix 2: Remove Mock Data Hardcoding

Update [data/products.ts](data/products.ts) to either:

- Remove `inStock: true` from all products
- Set it based on actual stock values
- Only use mock data for development/fallback

### Fix 3: Add Auto-Refresh

Implement periodic product refresh to keep stock status current:

- Refresh products list when app comes to foreground
- Add "Refresh" button in explore screen
- Consider WebSocket updates for real-time stock

### Fix 4: Consistent UI/UX

Ensure all product displays (card, search results, etc.) show the same stock status indication.

---

## Files to Modify

1. **[components/product-card.tsx](components/product-card.tsx)** - Add stock status display
2. **[data/products.ts](data/products.ts)** - Fix or remove hardcoded `inStock: true`
3. **Consider**: [app/(tabs)/explore.tsx](<app/(tabs)/explore.tsx>) - Could add refresh button
4. **Consider**: [app/(tabs)/index.tsx](<app/(tabs)/index.tsx>) - Could add refresh logic

---

## API Endpoints Being Used

- `GET /products/` - Fetches all products (stock status should be here)
- `GET /products/{id}/` - Fetches single product (stock status should be here)
- The API appears to be working correctly based on normalization code

---

## Testing Steps to Verify

1. Open dashboard and set a product's stock to 0
2. Close app completely (clear cache if needed)
3. Open app and view the product in explore screen
4. ✅ **Should show**: "Out of Stock" badge
5. ✅ **Should prevent**: Adding to cart
6. ✅ **Check**: Product detail page shows "Out of stock" message
