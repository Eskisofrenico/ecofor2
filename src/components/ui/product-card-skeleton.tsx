"use client"

import { Card, CardContent } from "./card"

/**
 * Skeleton loader para ProductCard
 * Se muestra mientras se carga el componente real
 */
export function ProductCardSkeleton() {
  return (
    <Card className="border-0 shadow-md overflow-hidden animate-pulse">
      <CardContent className="p-0">
        {/* Imagen skeleton */}
        <div className="w-full h-48 bg-gray-200" />
        
        {/* Contenido skeleton */}
        <div className="p-4 space-y-3">
          {/* Título */}
          <div className="h-5 bg-gray-200 rounded w-3/4" />
          
          {/* SKU */}
          <div className="h-4 bg-gray-200 rounded w-1/2" />
          
          {/* Precio */}
          <div className="h-6 bg-gray-200 rounded w-1/3" />
          
          {/* Stock */}
          <div className="h-4 bg-gray-200 rounded w-1/4" />
          
          {/* Botón */}
          <div className="h-10 bg-gray-200 rounded" />
        </div>
      </CardContent>
    </Card>
  )
}

