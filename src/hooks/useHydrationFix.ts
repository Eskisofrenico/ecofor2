"use client"

import { useEffect } from 'react'

/**
 * Hook para suprimir warnings de hidratación causados por extensiones del navegador
 * como Bitwarden que agregan atributos como bis_skin_checked
 */
export function useHydrationFix() {
  useEffect(() => {
    // Suprimir warnings específicos de hidratación en desarrollo
    if (process.env.NODE_ENV === 'development') {
      const originalConsoleError = console.error
      
      console.error = (...args) => {
        // Filtrar warnings de hidratación causados por extensiones del navegador
        const message = args[0]
        if (
          typeof message === 'string' &&
          (message.includes('hydrated but some attributes') ||
           message.includes('bis_skin_checked') ||
           message.includes('hydration mismatch'))
        ) {
          // No mostrar estos warnings específicos
          return
        }
        
        // Filtrar errores 401 (no autenticado) que son comportamiento esperado
        const fullMessage = args.join(' ')
        if (
          fullMessage.includes('401') ||
          fullMessage.includes('Usuario no autorizado') ||
          fullMessage.includes('Usuario no autenticado') ||
          fullMessage.includes('Dashboard stats API error') && fullMessage.includes('401') ||
          fullMessage.includes('Error loading cart') && fullMessage.includes('Usuario no autorizado')
        ) {
          // No mostrar errores 401 ya que son esperados cuando el usuario no está autenticado
          return
        }
        
        // Mostrar otros errores normalmente
        originalConsoleError.apply(console, args)
      }
      
      // Cleanup: restaurar console.error original
      return () => {
        console.error = originalConsoleError
      }
    }
  }, [])
}