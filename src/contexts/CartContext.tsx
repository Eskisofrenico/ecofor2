"use client"

import React, { createContext, useContext, useState, useEffect, useMemo, useCallback, useRef } from 'react'
import { useSession } from 'next-auth/react'
import { usePathname } from 'next/navigation'
import { useCSRF } from '@/hooks/useCSRF'
import { SHIPPING, calculateShippingCost, isFreeShipping, getDeliveryTime, formatPrice } from '@/lib/constants/business'
import { CartStateProvider, type CartItem, type CartSummary } from './CartStateContext'
import { CartActionsProvider, type Product } from './CartActionsContext'
import { CartUIProvider } from './CartUIContext'

// Product interface moved to CartActionsContext
// Re-export for backward compatibility
export type { Product } from './CartActionsContext'

// Interfaz para ServerCartItem - corrige el tipo any en transformServerItem
interface ServerCartItem {
  id: string
  productId: string
  quantity: number
  unitPrice: number
  discount?: number
  product?: {
    id?: string
    name?: string
    sku?: string
    mainImage?: string | null
    unit?: string
    brand?: string
    stock?: number
    active?: boolean
    category?: {
      name?: string
      slug?: string
    }
  }
}

// CartItem and CartSummary interfaces moved to CartStateContext
// Re-export for backward compatibility
export type { CartItem, CartSummary } from './CartStateContext'

export interface CartContextType {
  items: CartItem[]
  summary: CartSummary
  loading: boolean
  itemOperationsLoading: boolean
  error: string | null
  addItem: (product: Product, quantity?: number) => Promise<boolean> // Corregido: Product en lugar de any
  removeItem: (itemId: string) => Promise<boolean>
  updateQuantity: (itemId: string, quantity: number) => Promise<boolean>
  clearCart: () => Promise<boolean>
  refreshCart: () => Promise<void>
  getTotalItems: () => number
  getTotalPrice: () => number
  isOpen: boolean
  openCart: () => void
  closeCart: () => void
  canUseCart: boolean
  // Toast para notificaciones
  showToast: boolean
  toastProduct: string
  showAddToast: (productName: string) => void
  hideToast: () => void
}

const CartContext = createContext<CartContextType | undefined>(undefined)


export function CartProvider({ children }: { children: React.ReactNode }) {
  const { data: session } = useSession()
  const { token: csrfToken, isLoading: csrfLoading, error: csrfError, refreshToken: refreshCSRFToken } = useCSRF()
  const [items, setItems] = useState<CartItem[]>([])
  const [isOpen, setIsOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [itemOperationsLoading, setItemOperationsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  
  // Estados para el toast
  const [showToast, setShowToast] = useState(false)
  const [toastProduct, setToastProduct] = useState("")

  const canUseCart = Boolean(session?.user?.validated)

  // Helper function para obtener token CSRF fresco
  const getFreshCSRFToken = async (): Promise<string> => {
    const response = await fetch("/api/csrf-token", {
      method: "GET",
      credentials: 'include', // Necesario para que NextAuth pueda leer las cookies de sesión
      headers: {
        "Content-Type": "application/json"
      }
    })
    
    if (!response.ok) {
      throw new Error('No se pudo obtener nuevo token CSRF')
    }
    
    const data = await response.json()
    return data.token
  }

  // Helper function para hacer llamadas API con token CSRF fresco
  const apiCallWithFreshToken = async (url: string, options: RequestInit = {}) => {
    const freshToken = await getFreshCSRFToken()
    
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      'X-CSRF-Token': freshToken,
      ...options.headers,
    }

    const response = await fetch(url, {
      headers,
      ...options,
    })

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.error || 'Error en la solicitud')
    }

    return data
  }

  // Helper para detectar IDs temporales
  const isTemporaryId = (id: string): boolean => {
    return id.startsWith('temp-')
  }

  // Helper para obtener el ID real del servidor para un item temporal
  const getRealItemId = (temporaryId: string): string | null => {
    // Extraer el productId del ID temporal (formato: temp-productId-timestamp)
    const productId = temporaryId.split('-')[1]
    const item = items.find(item => item.productId === productId && !isTemporaryId(item.id))
    return item ? item.id : null
  }

  // API helper functions - memoizadas para evitar recreaciones
  const apiCall = useCallback(async (url: string, options: RequestInit = {}) => {
    // Verificar autenticación antes de hacer llamadas a APIs protegidas
    if (url.includes('/api/cart') && !canUseCart) {
      throw new Error('Usuario no autenticado')
    }

    // Verificar que tenemos token CSRF para operaciones que lo requieren
    const requiresCSRF = ['POST', 'PUT', 'PATCH', 'DELETE'].includes(options.method || 'GET')
    if (requiresCSRF && !csrfToken && !csrfLoading) {
      throw new Error('Token CSRF requerido')
    }

    try {
      const headers: HeadersInit = {
        'Content-Type': 'application/json',
        ...options.headers,
      }

      // Agregar token CSRF si está disponible y es necesario
      if (requiresCSRF && csrfToken) {
        (headers as Record<string, string>)['X-CSRF-Token'] = csrfToken
      }

      const response = await fetch(url, {
        headers,
        ...options,
        credentials: 'include', // Necesario para que NextAuth pueda leer las cookies de sesión
      })

      const data = await response.json()

      if (!response.ok) {
        // No mostrar errores 401 en consola ya que es comportamiento esperado
        if (response.status === 401) {
          throw new Error('Usuario no autorizado')
        }
        throw new Error(data.error || 'Error en la solicitud')
      }

      return data
    } catch (err) {
      // Solo mostrar errores que no sean 401 (no autenticado)
      if (err instanceof Error && !err.message.includes('Usuario no autorizado')) {
        console.error('API Error:', err)
      }
      throw err
    }
  }, [canUseCart, csrfToken, csrfLoading])

  // Transformar datos del servidor al formato del contexto - memoizada
  const transformServerItem = useCallback((serverItem: ServerCartItem): CartItem => {
    const basePrice = serverItem.unitPrice
    const finalPrice = serverItem.unitPrice * (1 - (serverItem.discount || 0) / 100)
    
    return {
      id: serverItem.id,
      productId: serverItem.productId,
      name: serverItem.product?.name || 'Producto sin nombre',
      sku: serverItem.product?.sku || '',
      basePrice: basePrice,
      finalPrice: finalPrice,
      quantity: serverItem.quantity,
      stock: serverItem.product?.stock || 0,
      unit: serverItem.product?.unit || 'unidad',
      brand: serverItem.product?.brand || '',
      category: {
        name: serverItem.product?.category?.name || 'Sin categoría',
        slug: serverItem.product?.category?.slug || 'sin-categoria'
      },
      discount: serverItem.discount && serverItem.discount > 0 ? {
        percentage: serverItem.discount,
        amount: (basePrice * serverItem.quantity * serverItem.discount) / 100,
        reason: `${serverItem.discount}% descuento aplicado`
      } : undefined,
      product: {
        id: serverItem.product?.id || serverItem.productId,
        name: serverItem.product?.name || 'Producto sin nombre',
        sku: serverItem.product?.sku || '',
        mainImage: serverItem.product?.mainImage || null,
        unit: serverItem.product?.unit || 'unidad',
        brand: serverItem.product?.brand || '',
        stock: serverItem.product?.stock || 0,
        active: serverItem.product?.active !== false,
        category: {
          name: serverItem.product?.category?.name || 'Sin categoría',
          slug: serverItem.product?.category?.slug || 'sin-categoria'
        }
      }
    }
  }, [])

  // Cargar carrito desde el servidor - memoizado con useCallback
  const refreshCart = useCallback(async (): Promise<void> => {
    if (!canUseCart || !session?.user?.validated) {
      setItems([])
      setError(null)
      return
    }

    try {
      setLoading(true)
      setError(null)
      
      const response = await apiCall('/api/cart')
      const transformedItems = response.cart.items.map(transformServerItem)
      
      setItems(transformedItems)
    } catch (err) {
      // No mostrar errores 401 (no autenticado) ya que es comportamiento esperado
      const isUnauthorized = err instanceof Error && (
        err.message.includes('Usuario no autenticado') ||
        err.message.includes('Usuario no autorizado') ||
        err.message.includes('401')
      )
      
      // Solo mostrar error si el usuario está autenticado y validado pero hay un problema real
      if (session?.user?.validated && err instanceof Error && !isUnauthorized) {
        setError(err.message)
        console.error('Error loading cart:', err)
      } else {
        // Si no está autenticado o validado, simplemente limpiar el carrito sin error
        setItems([])
        setError(null)
      }
    } finally {
      setLoading(false)
    }
  }, [canUseCart, session?.user?.validated, apiCall, transformServerItem, setItems, setError, setLoading])

  // Calcular resumen del carrito - memoizado para evitar recálculos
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

  // Cargar carrito inicial cuando el usuario puede usarlo
  const pathname = usePathname()
  const refreshCartRef = useRef(refreshCart)
  const hasLoadedRef = useRef(false)
  const lastPathnameRef = useRef<string | null>(null)
  const lastUserIdRef = useRef<string | undefined>(undefined)
  const lastValidatedRef = useRef<boolean | undefined>(undefined)
  
  // Mantener ref actualizado
  useEffect(() => {
    refreshCartRef.current = refreshCart
  }, [refreshCart])
  
  useEffect(() => {
    // Solo cargar el carrito si estamos en una página que lo necesita
    const cartPages = ['/catalogo', '/checkout', '/dashboard']
    const isCartPage = cartPages.some(page => pathname.startsWith(page))
    
    // Detectar cambios relevantes (solo los que realmente importan)
    const pathnameChanged = lastPathnameRef.current !== pathname
    const userIdChanged = lastUserIdRef.current !== session?.user?.id
    const validatedChanged = lastValidatedRef.current !== session?.user?.validated
    const shouldLoad = canUseCart && session?.user?.validated && isCartPage
    
    // Actualizar refs
    lastPathnameRef.current = pathname
    lastUserIdRef.current = session?.user?.id
    lastValidatedRef.current = session?.user?.validated
    
    if (shouldLoad) {
      // Solo cargar si cambió la ruta, el usuario, o la validación, o si es la primera vez
      if (pathnameChanged || userIdChanged || validatedChanged || !hasLoadedRef.current) {
        hasLoadedRef.current = true
        // Agregar un pequeño delay para evitar múltiples llamadas
        const timeoutId = setTimeout(() => {
          refreshCartRef.current()
        }, 100)
        
        return () => clearTimeout(timeoutId)
      }
    } else {
      // Solo limpiar si realmente cambió algo relevante
      if (pathnameChanged || userIdChanged || validatedChanged) {
        // Usar función de actualización para evitar dependencias
        setItems(prevItems => prevItems.length > 0 ? [] : prevItems)
        setIsOpen(prevIsOpen => prevIsOpen ? false : prevIsOpen)
        setError(prevError => prevError ? null : prevError)
        hasLoadedRef.current = false
      }
    }
  }, [canUseCart, session?.user?.id, session?.user?.validated, pathname])

  // Agregar producto al carrito
  const addItem = async (product: Product, quantity: number = 1): Promise<boolean> => { // Corregido: Product en lugar de any
    if (!canUseCart) return false
    
    // Esperar a que el token CSRF esté disponible
    if (csrfLoading) {
      setError('Cargando token de seguridad...')
      return false
    }
    
    if (!csrfToken) {
      setError('Token de seguridad no disponible')
      return false
    }
    
    // Actualización optimista: agregar inmediatamente al estado local
    const optimisticItem: CartItem = {
      id: `temp-${product.id}-${Date.now()}`, // ID temporal
      productId: product.id,
      name: product.name,
      sku: product.sku,
      basePrice: product.basePrice,
      finalPrice: product.basePrice,
      quantity: quantity,
      stock: product.stock,
      unit: product.unit || 'unidad',
      brand: product.brand,
      category: product.category,
      product: {
        id: product.id,
        name: product.name,
        sku: product.sku,
        mainImage: product.mainImage || '',
        unit: product.unit || 'unidad',
        brand: product.brand || '',
        stock: product.stock,
        active: true,
        category: product.category
      }
    }

    // Agregar optimistamente al carrito local
    setItems(prevItems => {
      // Verificar si el producto ya existe
      const existingItemIndex = prevItems.findIndex(item => item.productId === product.id)
      
      if (existingItemIndex >= 0) {
        // Si existe, actualizar cantidad
        const updatedItems = [...prevItems]
        updatedItems[existingItemIndex] = {
          ...updatedItems[existingItemIndex],
          quantity: updatedItems[existingItemIndex].quantity + quantity
        }
        return updatedItems
      } else {
        // Si no existe, agregar nuevo item
        return [...prevItems, optimisticItem]
      }
    })

    // Limpiar toasts anteriores y mostrar nuevo toast
    hideToast()
    setTimeout(() => {
      showAddToast(product.name)
    }, 100) // Pequeño delay para evitar conflictos
    
    try {
      setError(null)

      // Verificar que tenemos token CSRF antes de hacer la solicitud
      if (!csrfToken) {
        console.warn('No hay token CSRF disponible, intentando obtener uno...')
        await refreshCSRFToken()
        // Si aún no hay token después de refrescar, lanzar error
        if (!csrfToken) {
          throw new Error('No se pudo obtener token CSRF. Por favor, recarga la página.')
        }
      }

      // Llamada a la API en segundo plano
      const response = await apiCall('/api/cart', {
        method: 'POST',
        body: JSON.stringify({
          productId: product.id,
          quantity: quantity
        })
      })

      // Actualizar el item temporal con el ID real del servidor
      if (response.item) {
        setItems(prevItems =>
          prevItems.map(item =>
            item.id === optimisticItem.id
              ? transformServerItem(response.item)
              : item
          )
        )
      } else {
        // Si no hay respuesta del servidor, recargar carrito completo
        await refreshCart()
      }
      
      return true

    } catch (err) {
      // En caso de error, revertir el cambio optimista
      setItems(prevItems => {
        const existingItemIndex = prevItems.findIndex(item => item.productId === product.id)
        
        if (existingItemIndex >= 0) {
          const updatedItems = [...prevItems]
          const newQuantity = updatedItems[existingItemIndex].quantity - quantity
          
          if (newQuantity <= 0) {
            // Remover item si la cantidad queda en 0 o menos
            return updatedItems.filter((_, index) => index !== existingItemIndex)
          } else {
            // Actualizar cantidad
            updatedItems[existingItemIndex] = {
              ...updatedItems[existingItemIndex],
              quantity: newQuantity
            }
            return updatedItems
          }
        }
        
        // Remover item temporal si no existía antes
        return prevItems.filter(item => item.id !== optimisticItem.id)
      })

      const errorMessage = err instanceof Error ? err.message : 'Error al agregar producto'
      
      // Si es error de CSRF, intentar renovar el token y reintentar
      if (errorMessage.includes('CSRF') || errorMessage.includes('Token') || errorMessage.includes('403')) {
        console.log('Error de CSRF detectado, renovando token...')
        try {
          // Renovar token CSRF en el contexto
          await refreshCSRFToken()
          
          // Esperar un poco para asegurar que el token se haya actualizado
          await new Promise(resolve => setTimeout(resolve, 500))
          
          // Usar la función helper que obtiene un token fresco
          const response = await apiCallWithFreshToken('/api/cart', {
            method: 'POST',
            body: JSON.stringify({
              productId: product.id,
              quantity: quantity
            })
          })

          // Recargar carrito para obtener datos actualizados
          await refreshCart()
          
          return true
        } catch (retryErr) {
          setError(retryErr instanceof Error ? retryErr.message : 'Error al agregar producto después de reintentar')
          console.error('Error adding item after retry:', retryErr)
          return false
        }
      }
      
      setError(errorMessage)
      console.error('Error adding item:', err)
      return false
    }
  }

  // Eliminar producto del carrito
  const removeItem = async (itemId: string): Promise<boolean> => {
    if (!canUseCart) return false
    
    // Verificar token CSRF
    if (csrfLoading || !csrfToken) {
      setError('Token de seguridad no disponible')
      return false
    }

    // Si es un ID temporal, solo remover del estado local
    if (isTemporaryId(itemId)) {
      console.log('⚠️ Removiendo item temporal del estado local')
      setItems(prevItems => prevItems.filter(item => item.id !== itemId))
      return true
    }
    
    try {
      // Mostrar loading solo por un tiempo mínimo para feedback visual
      setItemOperationsLoading(true)
      setError(null)

      // Actualización optimista inmediata del estado local
      setItems(prevItems => prevItems.filter(item => item.id !== itemId))

      // Promesa para llamada API en segundo plano
      const apiPromise = apiCall(`/api/cart/${itemId}`, {
        method: 'DELETE'
      })

      // Timeout mínimo para feedback visual (150ms)
      const minLoadingTime = new Promise(resolve => setTimeout(resolve, 150))
      
      // Esperar tanto la API como el tiempo mínimo
      await Promise.all([apiPromise, minLoadingTime])

      return true

    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error al eliminar producto'
      
      // Si es error de CSRF, intentar renovar el token y reintentar
      if (errorMessage.includes('CSRF') || errorMessage.includes('Token') || errorMessage.includes('403')) {
        console.log('Error de CSRF detectado al eliminar, renovando token...')
        try {
          // Renovar token CSRF en el contexto
          await refreshCSRFToken()
          
          // Esperar un poco para asegurar que el token se haya actualizado
          await new Promise(resolve => setTimeout(resolve, 500))
          
          // Usar la función helper que obtiene un token fresco
          await apiCallWithFreshToken(`/api/cart/${itemId}`, {
            method: 'DELETE'
          })

          // Actualizar estado local inmediatamente
          setItems(prevItems => prevItems.filter(item => item.id !== itemId))
          return true
        } catch (retryErr) {
          setError(retryErr instanceof Error ? retryErr.message : 'Error al eliminar producto después de reintentar')
          console.error('Error removing item after retry:', retryErr)
          
          // Recargar carrito en caso de error para mantener consistencia
          await refreshCart()
          return false
        }
      }
      
      setError(errorMessage)
      console.error('Error removing item:', err)
      
      // Recargar carrito en caso de error para mantener consistencia
      await refreshCart()
      return false
    } finally {
      setItemOperationsLoading(false)
    }
  }

  // Actualizar cantidad de un producto
  const updateQuantity = async (itemId: string, quantity: number): Promise<boolean> => {
    if (!canUseCart) return false
    
    if (quantity <= 0) {
      return await removeItem(itemId)
    }

    // Verificar token CSRF
    if (csrfLoading || !csrfToken) {
      setError('Token de seguridad no disponible')
      return false
    }

    // Activar loading inmediatamente para feedback visual consistente
    setItemOperationsLoading(true)
    setError(null)

    // Si es un ID temporal, esperar a que se sincronice con el servidor
    if (isTemporaryId(itemId)) {
      console.log('⚠️ Intentando actualizar item temporal, recargando carrito primero...')
      try {
        await refreshCart()
        // Buscar el item actualizado por productId
        const realId = getRealItemId(itemId)
        if (realId) {
          return await updateQuantity(realId, quantity)
        } else {
          throw new Error('Item no encontrado después de sincronización')
        }
      } catch (err) {
        console.error('Error sincronizando carrito:', err)
        setError('Error al sincronizar carrito')
        setItemOperationsLoading(false)
        return false
      }
    }

    try {

      // Actualización optimista inmediata del estado local
      setItems(prevItems =>
        prevItems.map(item => {
          if (item.id === itemId) {
            return {
              ...item,
              quantity: quantity
            }
          }
          return item
        })
      )

      // Promesa para llamada API en segundo plano
      const apiPromise = apiCall(`/api/cart/${itemId}`, {
        method: 'PATCH',
        body: JSON.stringify({ quantity })
      })

      // Timeout mínimo más corto para mejor UX (100ms)
      const minLoadingTime = new Promise(resolve => setTimeout(resolve, 100))
      
      // Esperar tanto la API como el tiempo mínimo
      const [response] = await Promise.all([apiPromise, minLoadingTime])

      // Actualizar con datos reales del servidor
      setItems(prevItems =>
        prevItems.map(item => {
          if (item.id === itemId) {
            const serverItem = response.item
            return {
              ...item,
              quantity: serverItem.quantity,
              basePrice: serverItem.unitPrice,
              finalPrice: serverItem.unitPrice * (1 - (serverItem.discount || 0) / 100),
              discount: serverItem.discount && serverItem.discount > 0 ? {
                percentage: serverItem.discount,
                amount: (serverItem.unitPrice * serverItem.quantity * serverItem.discount) / 100,
                reason: `${serverItem.discount}% descuento aplicado`
              } : undefined,
              product: {
                ...item.product,
                stock: serverItem.product?.stock || item.product.stock,
                mainImage: serverItem.product?.mainImage || item.product.mainImage
              }
            }
          }
          return item
        })
      )

      return true

    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error al actualizar cantidad'
      
      // Si es error de CSRF, intentar renovar el token y reintentar
      if (errorMessage.includes('CSRF') || errorMessage.includes('Token') || errorMessage.includes('403')) {
        console.log('Error de CSRF detectado al actualizar cantidad, renovando token...')
        try {
          // Renovar token CSRF en el contexto
          await refreshCSRFToken()
          
          // Esperar un poco para asegurar que el token se haya actualizado
          await new Promise(resolve => setTimeout(resolve, 500))
          
          // Usar la función helper que obtiene un token fresco
          const response = await apiCallWithFreshToken(`/api/cart/${itemId}`, {
            method: 'PATCH',
            body: JSON.stringify({ quantity })
          })

          // Actualizar item específico en el estado local (optimizado)
          setItems(prevItems =>
            prevItems.map(item => {
              if (item.id === itemId) {
                const serverItem = response.item
                return {
                  ...item,
                  quantity: serverItem.quantity,
                  basePrice: serverItem.unitPrice,
                  finalPrice: serverItem.unitPrice * (1 - (serverItem.discount || 0) / 100),
                  discount: serverItem.discount && serverItem.discount > 0 ? {
                    percentage: serverItem.discount,
                    amount: (serverItem.unitPrice * serverItem.quantity * serverItem.discount) / 100,
                    reason: `${serverItem.discount}% descuento aplicado`
                  } : undefined,
                  product: {
                    ...item.product,
                    stock: serverItem.product?.stock || item.product.stock,
                    mainImage: serverItem.product?.mainImage || item.product.mainImage
                  }
                }
              }
              return item
            })
          )

          return true
        } catch (retryErr) {
          setError(retryErr instanceof Error ? retryErr.message : 'Error al actualizar cantidad después de reintentar')
          console.error('Error updating quantity after retry:', retryErr)
          
          // Recargar carrito en caso de error
          await refreshCart()
          return false
        }
      }
      
      setError(errorMessage)
      console.error('Error updating quantity:', err)
      
      // Recargar carrito en caso de error
      await refreshCart()
      return false
    } finally {
      setItemOperationsLoading(false)
    }
  }

  // Limpiar carrito completamente
  const clearCart = async (): Promise<boolean> => {
    if (!canUseCart) return false
    
    // Verificar token CSRF - si está cargando, esperar un poco
    if (csrfLoading) {
      setError('Cargando token de seguridad...')
      return false
    }
    
    if (!csrfToken) {
      setError('Token de seguridad no disponible')
      return false
    }
    
    try {
      setLoading(true)
      setError(null)
      
      // Limpiar toasts existentes antes de vaciar el carrito
      hideToast()

      await apiCall('/api/cart', {
        method: 'DELETE'
      })

      setItems([])
      setIsOpen(false)
      return true

    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error al limpiar carrito'
      
      // Si es error de CSRF, intentar renovar el token y reintentar
      if (errorMessage.includes('CSRF') || errorMessage.includes('Token') || errorMessage.includes('403')) {
        console.log('Error de CSRF detectado al limpiar carrito, renovando token...')
        try {
          // Renovar token CSRF en el contexto
          await refreshCSRFToken()
          
          // Esperar un poco para asegurar que el token se haya actualizado
          await new Promise(resolve => setTimeout(resolve, 500))
          
          // Usar la función helper que obtiene un token fresco
          await apiCallWithFreshToken('/api/cart', {
            method: 'DELETE'
          })

          setItems([])
          setIsOpen(false)
          return true
        } catch (retryErr) {
          setError(retryErr instanceof Error ? retryErr.message : 'Error al limpiar carrito después de reintentar')
          console.error('Error clearing cart after retry:', retryErr)
          return false
        }
      }
      
      setError(errorMessage)
      console.error('Error clearing cart:', err)
      return false
    } finally {
      setLoading(false)
    }
  }

  // Memoizar funciones para evitar recrearlas
  const getTotalItems = useCallback((): number => {
    return items.reduce((total, item) => total + item.quantity, 0)
  }, [items])

  const getTotalPrice = useCallback((): number => {
    return items.reduce((total, item) => total + (item.finalPrice * item.quantity), 0)
  }, [items])

  const openCart = useCallback(() => {
    if (canUseCart) {
      setIsOpen(true)
    }
  }, [canUseCart])

  const closeCart = useCallback(() => {
    setIsOpen(false)
    // Limpiar errores al cerrar
    setError(null)
  }, [])

  // Funciones del toast - memoizadas
  const showAddToast = useCallback((productName: string) => {
    setToastProduct(productName)
    setShowToast(true)
  }, [])

  const hideToast = useCallback(() => {
    setShowToast(false)
    setToastProduct("")
  }, [])

  // Memoizar el valor del contexto para evitar re-renders innecesarios
  const value = useMemo<CartContextType>(() => ({
    items,
    summary,
    loading,
    itemOperationsLoading,
    error,
    addItem,
    removeItem,
    updateQuantity,
    clearCart,
    refreshCart,
    getTotalItems,
    getTotalPrice,
    isOpen,
    openCart,
    closeCart,
    canUseCart,
    showToast,
    toastProduct,
    showAddToast,
    hideToast
  }), [
    items,
    summary,
    loading,
    itemOperationsLoading,
    error,
    addItem,
    removeItem,
    updateQuantity,
    clearCart,
    refreshCart,
    getTotalItems,
    getTotalPrice,
    isOpen,
    openCart,
    closeCart,
    canUseCart,
    showToast,
    toastProduct,
    showAddToast,
    hideToast
  ])

  return (
    <CartStateProvider items={items} loading={loading} itemOperationsLoading={itemOperationsLoading} error={error}>
      <CartActionsProvider
        addItem={addItem}
        removeItem={removeItem}
        updateQuantity={updateQuantity}
        clearCart={clearCart}
        refreshCart={refreshCart}
        getTotalItems={getTotalItems}
        getTotalPrice={getTotalPrice}
      >
        <CartUIProvider 
          canUseCart={canUseCart}
          isOpen={isOpen}
          setIsOpen={setIsOpen}
          showToast={showToast}
          setShowToast={setShowToast}
          toastProduct={toastProduct}
          setToastProduct={setToastProduct}
        >
          <CartContext.Provider value={value}>
            {children}
          </CartContext.Provider>
        </CartUIProvider>
      </CartActionsProvider>
    </CartStateProvider>
  )
}

export function useCart() {
  const context = useContext(CartContext)
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider')
  }
  return context
}