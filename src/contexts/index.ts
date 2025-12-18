/**
 * Exportaciones centralizadas de contextos
 * Facilita imports y mantiene compatibilidad
 */

// Contextos divididos (nuevos)
export { CartStateProvider, useCartState, type CartItem, type CartSummary } from './CartStateContext'
export { CartActionsProvider, useCartActions, type Product } from './CartActionsContext'
export { CartUIProvider, useCartUI } from './CartUIContext'

// Contexto principal (mantiene compatibilidad)
export { CartProvider, useCart, type CartContextType } from './CartContext'

