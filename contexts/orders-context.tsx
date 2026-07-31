"use client"

import type React from "react"
import { createContext, useContext, useState, useEffect } from "react"
import AsyncStorage from "@react-native-async-storage/async-storage"
import type { Order } from "@/types/product"

interface OrdersContextType {
  orders: Order[]
  addOrder: (order: Order) => void
  getOrderById: (orderId: string) => Order | undefined
}

const OrdersContext = createContext<OrdersContextType | undefined>(undefined)

const ORDERS_KEY = "@ecommerce_orders"

export function OrdersProvider({ children }: { children: React.ReactNode }) {
  const [orders, setOrders] = useState<Order[]>([])

  useEffect(() => {
    loadOrders()
  }, [])

  useEffect(() => {
    saveOrders()
  }, [orders])

  const loadOrders = async () => {
    try {
      const ordersData = await AsyncStorage.getItem(ORDERS_KEY)
      if (ordersData) {
        setOrders(JSON.parse(ordersData))
      }
    } catch (error) {
      console.error("Failed to load orders:", error)
    }
  }

  const saveOrders = async () => {
    try {
      await AsyncStorage.setItem(ORDERS_KEY, JSON.stringify(orders))
    } catch (error) {
      console.error("Failed to save orders:", error)
    }
  }

  const addOrder = (order: Order) => {
    setOrders((currentOrders) => [order, ...currentOrders])
  }

  const getOrderById = (orderId: string) => {
    return orders.find((order) => order.id === orderId)
  }

  return <OrdersContext.Provider value={{ orders, addOrder, getOrderById }}>{children}</OrdersContext.Provider>
}

export function useOrders() {
  const context = useContext(OrdersContext)
  if (context === undefined) {
    throw new Error("useOrders must be used within an OrdersProvider")
  }
  return context
}
