"use client"

import React, { createContext, useContext, useCallback, useMemo } from 'react'

// Tipos compartidos
export interface Product {
  id: string
  name: string
  sku: string
  basePrice: number
  wholesalePrice?: number
  stock: number
  unit: string
  brand?: string
  mainImage?: string
  category: {
    name: string
    slug: string
  }
}

interface CartActionsContextType {
  addItem: (product: Product, quantity?: number) => Promise<boolean>
  removeItem: (itemId: string) => Promise<boolean>
  updateQuantity: (itemId: string, quantity: number) => Promise<boolean>
  clearCart: () => Promise<boolean>
  refreshCart: () => Promise<void>
  getTotalItems: () => number
  getTotalPrice: () => number
}

const CartActionsContext = createContext<CartActionsContextType | undefined>(undefined)

interface CartActionsProviderProps {
  children: React.ReactNode
  addItem: (product: Product, quantity?: number) => Promise<boolean>
  removeItem: (itemId: string) => Promise<boolean>
  updateQuantity: (itemId: string, quantity: number) => Promise<boolean>
  clearCart: () => Promise<boolean>
  refreshCart: () => Promise<void>
  getTotalItems: () => number
  getTotalPrice: () => number
}

export function CartActionsProvider({
  children,
  addItem,
  removeItem,
  updateQuantity,
  clearCart,
  refreshCart,
  getTotalItems,
  getTotalPrice
}: CartActionsProviderProps) {
  // Memoizar las funciones con useCallback para evitar recrearlas
  const memoizedAddItem = useCallback(addItem, [addItem])
  const memoizedRemoveItem = useCallback(removeItem, [removeItem])
  const memoizedUpdateQuantity = useCallback(updateQuantity, [updateQuantity])
  const memoizedClearCart = useCallback(clearCart, [clearCart])
  const memoizedRefreshCart = useCallback(refreshCart, [refreshCart])
  const memoizedGetTotalItems = useCallback(getTotalItems, [getTotalItems])
  const memoizedGetTotalPrice = useCallback(getTotalPrice, [getTotalPrice])

  const value = useMemo<CartActionsContextType>(() => ({
    addItem: memoizedAddItem,
    removeItem: memoizedRemoveItem,
    updateQuantity: memoizedUpdateQuantity,
    clearCart: memoizedClearCart,
    refreshCart: memoizedRefreshCart,
    getTotalItems: memoizedGetTotalItems,
    getTotalPrice: memoizedGetTotalPrice
  }), [
    memoizedAddItem,
    memoizedRemoveItem,
    memoizedUpdateQuantity,
    memoizedClearCart,
    memoizedRefreshCart,
    memoizedGetTotalItems,
    memoizedGetTotalPrice
  ])

  return (
    <CartActionsContext.Provider value={value}>
      {children}
    </CartActionsContext.Provider>
  )
}

export function useCartActions() {
  const context = useContext(CartActionsContext)
  if (context === undefined) {
    throw new Error('useCartActions must be used within a CartActionsProvider')
  }
  return context
}

