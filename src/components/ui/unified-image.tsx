"use client"

import { useState, useEffect, useMemo, useCallback, memo } from "react"
import Image from "next/image"
import { Package } from "lucide-react"
import { cn } from "@/lib"

/**
 * Componente unificado de imagen optimizado
 * Combina las mejores características de OptimizedImage, SafeImage y ProductImage
 * 
 * Características:
 * - Blur placeholder automático
 * - Preloading inteligente
 * - Manejo de errores robusto
 * - Lazy loading optimizado
 * - Soporte para diferentes tipos de imágenes
 */
interface UnifiedImageProps {
  src?: string | null
  alt: string
  width?: number
  height?: number
  fill?: boolean
  className?: string
  imageClassName?: string
  priority?: boolean
  quality?: number
  sizes?: string
  loading?: "lazy" | "eager"
  placeholder?: "blur" | "empty"
  blurDataURL?: string
  // Props específicas para productos
  productId?: string
  // Callbacks
  onLoad?: () => void
  onError?: () => void
  // Opciones de fallback
  fallbackIcon?: React.ReactNode
  showErrorText?: boolean
}

// Generar blur placeholder base64 simple (SVG como data URL)
const generateBlurPlaceholder = (width: number = 10, height: number = 10): string => {
  const svg = `
    <svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
      <rect width="100%" height="100%" fill="#e5e7eb"/>
    </svg>
  `
  // Usar encodeURIComponent para evitar problemas con Buffer en cliente
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.trim())}`
}

// Normalizar URL de imagen
const normalizeImageUrl = (imagePath?: string | null): string | null => {
  if (!imagePath || imagePath.trim() === '') {
    return null
  }

  // Si es una URL completa (http/https), usarla directamente
  if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
    return imagePath
  }

  // Si ya tiene / al inicio, usar como está
  if (imagePath.startsWith('/')) {
    return imagePath
  }

  // Construir ruta completa para imágenes locales
  return `/images/products/${imagePath}`
}

export const UnifiedImage = memo(function UnifiedImage({
  src,
  alt,
  width,
  height,
  fill,
  className,
  imageClassName,
  priority = false,
  quality = 85,
  sizes,
  loading = "lazy",
  placeholder = "blur",
  blurDataURL,
  productId,
  onLoad,
  onError,
  fallbackIcon,
  showErrorText = true,
}: UnifiedImageProps) {
  const [isLoaded, setIsLoaded] = useState(false)
  const [hasError, setHasError] = useState(false)
  const [shouldPreload, setShouldPreload] = useState(priority)

  // Normalizar URL de imagen
  const imageUrl = useMemo(() => {
    return normalizeImageUrl(src)
  }, [src])

  // Generar blur placeholder si no se proporciona
  const finalBlurDataURL = useMemo(() => {
    if (blurDataURL) return blurDataURL
    if (placeholder === "blur" && imageUrl) {
      const imgWidth = width || 400
      const imgHeight = height || 400
      return generateBlurPlaceholder(imgWidth, imgHeight)
    }
    return undefined
  }, [blurDataURL, placeholder, imageUrl, width, height])

  // Preloading inteligente para imágenes prioritarias
  useEffect(() => {
    if (priority && imageUrl && !shouldPreload) {
      const link = document.createElement('link')
      link.rel = 'preload'
      link.as = 'image'
      link.href = imageUrl
      document.head.appendChild(link)
      setShouldPreload(true)

      return () => {
        document.head.removeChild(link)
      }
    }
  }, [priority, imageUrl, shouldPreload])

  const handleLoad = useCallback(() => {
    setIsLoaded(true)
    onLoad?.()
  }, [onLoad])

  const handleError = useCallback(() => {
    setHasError(true)
    setIsLoaded(true)
    onError?.()
  }, [onError])

  // Resetear estado cuando cambia la URL
  useEffect(() => {
    setIsLoaded(false)
    setHasError(false)
  }, [imageUrl])

  // Si no hay imagen o hay error, mostrar fallback
  if (!imageUrl || hasError) {
    return (
      <div className={cn(
        "flex items-center justify-center bg-gray-100 text-gray-400",
        fill ? "absolute inset-0" : "",
        className
      )}>
        {fallbackIcon || (
          <div className="text-center">
            <Package className="w-12 h-12 mx-auto mb-2" />
            {showErrorText && (
              <p className="text-xs text-gray-500">
                {hasError ? "Error al cargar" : "Sin imagen"}
              </p>
            )}
          </div>
        )}
      </div>
    )
  }

  // Determinar loading strategy
  const loadingStrategy = priority ? "eager" : loading

  return (
    <div className={cn("relative overflow-hidden", fill ? "absolute inset-0" : "", className)}>
      <Image
        src={imageUrl}
        alt={alt}
        width={fill ? undefined : width}
        height={fill ? undefined : height}
        fill={fill}
        priority={priority}
        quality={quality}
        sizes={sizes || (fill ? "100vw" : undefined)}
        loading={loadingStrategy}
        placeholder={placeholder}
        blurDataURL={finalBlurDataURL}
        className={cn(
          "transition-opacity duration-300",
          isLoaded ? "opacity-100" : "opacity-0",
          imageClassName || "object-contain"
        )}
        style={width && height && !fill ? { width: "auto", height: "auto" } : undefined}
        onLoad={handleLoad}
        onError={handleError}
      />

      {/* Skeleton mientras carga */}
      {!isLoaded && !hasError && (
        <div className="absolute inset-0 bg-gradient-to-br from-gray-200 via-gray-100 to-gray-200 animate-pulse" />
      )}
    </div>
  )
}, (prevProps, nextProps) => {
  // Memoización: solo re-renderizar si props relevantes cambian
  return (
    prevProps.src === nextProps.src &&
    prevProps.alt === nextProps.alt &&
    prevProps.width === nextProps.width &&
    prevProps.height === nextProps.height &&
    prevProps.fill === nextProps.fill &&
    prevProps.priority === nextProps.priority &&
    prevProps.productId === nextProps.productId &&
    prevProps.className === nextProps.className
  )
})

// Exportar también como default para compatibilidad
export default UnifiedImage

