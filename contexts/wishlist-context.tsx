"use client"

import { useAppSelector } from "@/store/hooks"
import type { Product } from "@/types/product"
import AsyncStorage from "@react-native-async-storage/async-storage"
import type React from "react"
import { createContext, useContext, useEffect, useState } from "react"
import { useAuth } from "./auth-context"

interface WishlistContextType {
  items: Product[]
  addToWishlist: (product: Product) => void
  removeFromWishlist: (productId: string) => void
  isInWishlist: (productId: string) => boolean
}

const WishlistContext = createContext<WishlistContextType | undefined>(undefined)

const WISHLIST_PREFIX = "@ecommerce_wishlist_"

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const { user: ctxUser } = useAuth()
  const reduxUser = useAppSelector((s) => s.auth.user)
  const user = reduxUser || ctxUser
  const [items, setItems] = useState<Product[]>([])

  const getWishlistKey = () => {
    if (!user) return null
    return `${WISHLIST_PREFIX}${user.id}`
  }

  useEffect(() => {
    loadWishlist()
  }, [user])

  useEffect(() => {
    saveWishlist()
  }, [items, user])

  const loadWishlist = async () => {
    const key = getWishlistKey()
    if (!key) {
      setItems([])
      return
    }

    try {
      const wishlistData = await AsyncStorage.getItem(key)
      if (wishlistData) {
        setItems(JSON.parse(wishlistData))
      } else {
        setItems([])
      }
    } catch (error) {
      console.error("Failed to load wishlist:", error)
      setItems([])
    }
  }

  const saveWishlist = async () => {
    const key = getWishlistKey()
    if (!key) return

    try {
      await AsyncStorage.setItem(key, JSON.stringify(items))
    } catch (error) {
      console.error("Failed to save wishlist:", error)
    }
  }

  const addToWishlist = (product: Product) => {
    setItems((currentItems) => {
      if (currentItems.some((item) => item.id === product.id)) {
        return currentItems
      }
      return [...currentItems, product]
    })
  }

  const removeFromWishlist = (productId: string) => {
    setItems((currentItems) => currentItems.filter((item) => item.id !== productId))
  }

  const isInWishlist = (productId: string) => {
    return items.some((item) => item.id === productId)
  }

  return (
    <WishlistContext.Provider value={{ items, addToWishlist, removeFromWishlist, isInWishlist }}>
      {children}
    </WishlistContext.Provider>
  )
}

export function useWishlist() {
  const context = useContext(WishlistContext)
  if (context === undefined) {
    throw new Error("useWishlist must be used within a WishlistProvider")
  }
  return context
}
