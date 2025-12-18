"use client"

import React, { createContext, useContext, useState, useCallback, useMemo } from 'react'

interface CartUIContextType {
  isOpen: boolean
  openCart: () => void
  closeCart: () => void
  showToast: boolean
  toastProduct: string
  showAddToast: (productName: string) => void
  hideToast: () => void
}

const CartUIContext = createContext<CartUIContextType | undefined>(undefined)

interface CartUIProviderProps {
  children: React.ReactNode
  canUseCart: boolean
  isOpen: boolean
  setIsOpen: (open: boolean) => void
  showToast: boolean
  setShowToast: (show: boolean) => void
  toastProduct: string
  setToastProduct: (product: string) => void
}

export function CartUIProvider({ 
  children, 
  canUseCart,
  isOpen,
  setIsOpen,
  showToast,
  setShowToast,
  toastProduct,
  setToastProduct
}: CartUIProviderProps) {

  // Memoizar funciones con useCallback
  const openCart = useCallback(() => {
    if (canUseCart) {
      setIsOpen(true)
    }
  }, [canUseCart, setIsOpen])

  const closeCart = useCallback(() => {
    setIsOpen(false)
  }, [setIsOpen])

  const showAddToast = useCallback((productName: string) => {
    setToastProduct(productName)
    setShowToast(true)
  }, [setToastProduct, setShowToast])

  const hideToast = useCallback(() => {
    setShowToast(false)
    setToastProduct("")
  }, [setShowToast, setToastProduct])

  const value = useMemo<CartUIContextType>(() => ({
    isOpen,
    openCart,
    closeCart,
    showToast,
    toastProduct,
    showAddToast,
    hideToast
  }), [isOpen, openCart, closeCart, showToast, toastProduct, showAddToast, hideToast])

  return (
    <CartUIContext.Provider value={value}>
      {children}
    </CartUIContext.Provider>
  )
}

export function useCartUI() {
  const context = useContext(CartUIContext)
  if (context === undefined) {
    throw new Error('useCartUI must be used within a CartUIProvider')
  }
  return context
}

