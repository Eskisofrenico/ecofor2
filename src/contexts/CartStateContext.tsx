"use client"

import React, { createContext, useContext, useMemo } from 'react'
import { useSession } from 'next-auth/react'
import { SHIPPING, calculateShippingCost, isFreeShipping, getDeliveryTime } from '@/lib/constants/business'

// Tipos compartidos
export interface CartItem {
  id: string
  productId: string
  name: string
  sku: string
  basePrice: number
  finalPrice: number
  quantity: number
  stock: number
  unit: string
  brand?: string
  category: {
    name: string
    slug: string
  }
  discount?: {
    percentage: number
    amount: number
    reason: string
  }
  product: {
    id: string
    name: string
    sku: string
    mainImage?: string | null
    unit: string
    brand?: string
    stock: number
    active: boolean
    category: {
      name: string
      slug: string
    }
  }
}

export interface CartSummary {
  subtotal: number
  totalDiscount: number
  total: number
  totalItems: number
  freeShipping: boolean
  remainingForFreeShipping: number
  estimatedDelivery: string
}

interface CartStateContextType {
  items: CartItem[]
  summary: CartSummary
  loading: boolean
  itemOperationsLoading: boolean
  error: string | null
  canUseCart: boolean
}

const CartStateContext = createContext<CartStateContextType | undefined>(undefined)

interface CartStateProviderProps {
  children: React.ReactNode
  items: CartItem[]
  loading: boolean
  itemOperationsLoading: boolean
  error: string | null
}

export function CartStateProvider({ 
  children, 
  items, 
  loading, 
  itemOperationsLoading, 
  error 
}: CartStateProviderProps) {
  const { data: session } = useSession()
  const canUseCart = Boolean(session?.user?.validated)

  // Memoizar el cálculo del resumen para evitar recálculos innecesarios
  const summary = useMemo<CartSummary>(() => {
    const subtotal = items.reduce((sum, item) => sum + (item.basePrice * item.quantity), 0)
    const totalDiscount = items.reduce((sum, item) => sum + (item.discount?.amount || 0), 0)
    const total = items.reduce((sum, item) => sum + (item.finalPrice * item.quantity), 0)
    const totalItems = items.reduce((sum, item) => sum + item.quantity, 0)
    
    const freeShipping = isFreeShipping(total)
    const remainingForFreeShipping = Math.max(0, SHIPPING.FREE_SHIPPING_MINIMUM - total)
    const estimatedDelivery = getDeliveryTime('Gran Concepción')
    
    return {
      subtotal,
      totalDiscount,
      total,
      totalItems,
      freeShipping,
      remainingForFreeShipping,
      estimatedDelivery
    }
  }, [items])

  const value = useMemo<CartStateContextType>(() => ({
    items,
    summary,
    loading,
    itemOperationsLoading,
    error,
    canUseCart
  }), [items, summary, loading, itemOperationsLoading, error, canUseCart])

  return (
    <CartStateContext.Provider value={value}>
      {children}
    </CartStateContext.Provider>
  )
}

export function useCartState() {
  const context = useContext(CartStateContext)
  if (context === undefined) {
    throw new Error('useCartState must be used within a CartStateProvider')
  }
  return context
}

