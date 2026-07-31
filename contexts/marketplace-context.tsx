"use client";

// Use the real marketplace API. Seller shape is backend-defined; keep as `any` for now.
import { marketplaceApi } from "@/services/api/marketplace";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { setViewMode } from "@/store/slices/marketplaceSlice";
import React, { createContext, useContext, useEffect, useState } from "react";

interface MarketplaceContextType {
  viewMode: "buyer" | "seller" | "admin";
  setViewMode: (mode: "buyer" | "seller" | "admin") => void;
  currentSeller: any | null;
  isSeller: boolean;
  isAdmin: boolean;
  isBuyer: boolean;
  sellerLoading: boolean;
  refreshSeller: () => Promise<void>;
}

const MarketplaceContext = createContext<MarketplaceContextType | undefined>(
  undefined,
);

export function MarketplaceProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const dispatch = useAppDispatch();
  const reduxViewMode = useAppSelector((s) => s.marketplace.viewMode);
  const authUser = useAppSelector((s) => s.auth.user);
  const [currentSeller, setCurrentSeller] = useState<any | null>(null);
  const [sellerLoading, setSellerLoading] = useState(false);

  const loadSeller = async () => {
    if (!authUser) {
      setCurrentSeller(null);
      return;
    }

    const userRole = (authUser as any).role;
    if (userRole === "admin") {
      setCurrentSeller(null);
      return;
    }

    setSellerLoading(true);
    try {
      const mockUser = authUser as any;
      const userId = String(mockUser.id ?? "");
      const userEmail = String(mockUser.email ?? "").toLowerCase();
      const userName =
        `${mockUser.first_name || mockUser.firstName || ""} ${mockUser.last_name || mockUser.lastName || ""}`.trim();

      let seller = null;

      // 1) Direct sellerId from the auth payload
      if (mockUser.sellerId) {
        seller = await marketplaceApi.getSeller(mockUser.sellerId);
      }

      // 2) Match by user ID
      if (!seller && userId) {
        seller = await marketplaceApi.getSellerByUserId(userId);
      }

      // 3) Match by seller email or full name (covers legacy cases)
      if (!seller && userEmail) {
        const allSellers = await marketplaceApi.getAllSellers();
        seller =
          allSellers.find(
            (s) => String(s.email || "").toLowerCase() === userEmail,
          ) ||
          allSellers.find(
            (s) =>
              `${s.fullName || s.businessName || ""}`.toLowerCase() ===
              userName.toLowerCase(),
          );
      }

      setCurrentSeller(seller ?? null);
    } catch (err) {
      setCurrentSeller(null);
    } finally {
      setSellerLoading(false);
    }
  };

  useEffect(() => {
    loadSeller();
  }, [authUser]);

  const handleSetViewMode = (mode: "buyer" | "seller" | "admin") => {
    dispatch(setViewMode(mode));
  };

  // Auto-set view mode based on user role
  useEffect(() => {
    if (!authUser) return;
    const userRole = (authUser as any).role;
    if (userRole === "admin") {
      dispatch(setViewMode("admin"));
    } else if (userRole === "seller" && currentSeller?.status === "approved") {
      // Don't auto-switch to seller mode, let user choose
    }
  }, [authUser, currentSeller]);

  const isSeller = !!(
    (authUser as any)?.role === "seller" ||
    (currentSeller && currentSeller.status === "approved")
  );
  const isAdmin = (authUser as any)?.role === "admin";
  const isBuyer = !isSeller && !isAdmin;

  return (
    <MarketplaceContext.Provider
      value={{
        viewMode: reduxViewMode,
        setViewMode: handleSetViewMode,
        currentSeller,
        isSeller,
        isAdmin,
        isBuyer,
        sellerLoading,
        refreshSeller: loadSeller,
      }}
    >
      {children}
    </MarketplaceContext.Provider>
  );
}

export function useMarketplace() {
  const context = useContext(MarketplaceContext);
  if (context === undefined) {
    throw new Error("useMarketplace must be used within a MarketplaceProvider");
  }
  return context;
}
