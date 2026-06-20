import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./slices/authSlice";
import cartReducer from "./slices/cartSlice";
import ordersReducer from "./slices/ordersSlice";
import productsReducer from "./slices/productsSlice";
import reviewsReducer from "./slices/reviewsSlice";
import viewHistoryReducer from "./slices/viewHistorySlice";
import wishlistReducer from "./slices/wishlistSlice";
import marketplaceReducer from "./slices/marketplaceSlice";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    products: productsReducer,
    cart: cartReducer,
    orders: ordersReducer,
    reviews: reviewsReducer,
    wishlist: wishlistReducer,
    viewHistory: viewHistoryReducer,
    marketplace: marketplaceReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
