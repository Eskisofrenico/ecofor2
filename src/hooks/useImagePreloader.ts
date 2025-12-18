"use client"

import { useEffect, useState, useMemo, useRef } from "react"

interface UseImagePreloaderProps {
  images: (string | null | undefined)[]
  priority?: boolean
}

interface PreloadStatus {
  loaded: number
  total: number
  percentage: number
}

/**
 * Hook para preloading inteligente de imágenes
 * Carga imágenes en segundo plano para mejorar la experiencia
 */
export function useImagePreloader({ images, priority = false }: UseImagePreloaderProps): PreloadStatus {
  const [status, setStatus] = useState<PreloadStatus>({
    loaded: 0,
    total: 0,
    percentage: 0
  })

  // Memoizar y normalizar las imágenes para evitar recreaciones innecesarias
  const validImages = useMemo(() => {
    return images
      .filter((img): img is string => Boolean(img && typeof img === 'string'))
      .map(img => img.trim())
      .filter(img => img.length > 0)
  }, [images])

  // Usar ref para rastrear si ya se inició el preload
  const isPreloadingRef = useRef(false)
  const imagesKeyRef = useRef<string>('')

  // Crear una clave única para el array de imágenes
  const currentImagesKey = useMemo(() => {
    return validImages.join('|')
  }, [validImages])

  useEffect(() => {
    // Si no hay imágenes válidas, resetear estado
    if (validImages.length === 0) {
      setStatus(prev => {
        if (prev.total > 0) {
          return {
            loaded: 0,
            total: 0,
            percentage: 0
          }
        }
        return prev
      })
      isPreloadingRef.current = false
      imagesKeyRef.current = ''
      return
    }

    // Si las imágenes no han cambiado, no hacer nada
    if (imagesKeyRef.current === currentImagesKey && isPreloadingRef.current) {
      return
    }

    // Marcar que estamos preloadando y actualizar la clave
    isPreloadingRef.current = true
    imagesKeyRef.current = currentImagesKey

    // Resetear estado
    setStatus({
      loaded: 0,
      total: validImages.length,
      percentage: 0
    })

    // Preload imágenes
    let loadedCount = 0
    const totalCount = validImages.length

    const updateStatus = () => {
      loadedCount++
      setStatus({
        loaded: loadedCount,
        total: totalCount,
        percentage: Math.round((loadedCount / totalCount) * 100)
      })
    }

    const imagePromises = validImages.map((src) => {
      return new Promise<void>((resolve) => {
        const img = new window.Image()
        
        img.onload = () => {
          updateStatus()
          resolve()
        }
        
        img.onerror = () => {
          // Aún contar como cargada para no bloquear
          updateStatus()
          resolve()
        }
        
        // Usar link preload para mejor rendimiento
        if (priority && 'requestIdleCallback' in window) {
          requestIdleCallback(() => {
            img.src = src
          })
        } else {
          img.src = src
        }
      })
    })

    // Esperar a que todas las imágenes se carguen
    Promise.all(imagePromises).catch(() => {
      // Ignorar errores silenciosamente
    }).finally(() => {
      isPreloadingRef.current = false
    })

    // Cleanup
    return () => {
      // No hay cleanup necesario, las imágenes se cargarán en cache
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentImagesKey, priority])

  return status
}

/**
 * Hook simplificado para preload de una sola imagen
 */
export function usePreloadImage(src: string | null | undefined, priority = false): boolean {
  const [isLoaded, setIsLoaded] = useState(false)

  useEffect(() => {
    if (!src) {
      setIsLoaded(false)
      return
    }

    const img = new window.Image()
    
    img.onload = () => setIsLoaded(true)
    img.onerror = () => setIsLoaded(false)
    
    if (priority && 'requestIdleCallback' in window) {
      requestIdleCallback(() => {
        img.src = src
      })
    } else {
      img.src = src
    }
  }, [src, priority])

  return isLoaded
}
