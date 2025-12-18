"use client"

import { useState, useEffect } from "react"
import { Button, Card } from "@/components/ui"
import { Package, Lock } from "lucide-react"
import { HydrationBoundary } from "@/components/HydrationBoundary"
import Image from "next/image"
import Link from "next/link"
import FeaturedProducts3DCarousel from "./FeaturedProducts3DCarousel"


interface FeaturedProduct {
  id: string
  name: string
  slug: string
  shortDescription: string | null
  sku: string
  basePrice: number
  wholesalePrice: number | null
  brand: string | null
  unit: string
  mainImage: string | null
  promotion: boolean
  promotionPrice: number | null
  promotionStart: string | null
  promotionEnd: string | null
  category: {
    id: string
    name: string
    slug: string
  }
}

interface FeaturedProductsSectionProps {
  isScrolling: boolean
}

// Colores para las categorías
const getCategoryColors = (categorySlug: string) => {
  switch (categorySlug) {
    case 'papeleria':
      return {
        bg: 'from-blue-100 to-blue-50',
        icon: 'text-blue-600',
        badge: 'text-blue-600 bg-blue-100',
        hover: 'from-blue-500/20'
      }
    case 'quimicos':
      return {
        bg: 'from-emerald-100 to-emerald-50',
        icon: 'text-emerald-600',
        badge: 'text-emerald-600 bg-emerald-100',
        hover: 'from-emerald-500/20'
      }
    case 'limpieza':
      return {
        bg: 'from-purple-100 to-purple-50',
        icon: 'text-purple-600',
        badge: 'text-purple-600 bg-purple-100',
        hover: 'from-purple-500/20'
      }
    case 'epp-horeca':
      return {
        bg: 'from-orange-100 to-orange-50',
        icon: 'text-orange-600',
        badge: 'text-orange-600 bg-orange-100',
        hover: 'from-orange-500/20'
      }
    default:
      return {
        bg: 'from-gray-100 to-gray-50',
        icon: 'text-gray-600',
        badge: 'text-gray-600 bg-gray-100',
        hover: 'from-gray-500/20'
      }
  }
}

export default function FeaturedProductsSection({ isScrolling }: FeaturedProductsSectionProps) {
  const [featuredProducts, setFeaturedProducts] = useState<FeaturedProduct[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  
  // Usar una clave estática para evitar re-renderización innecesaria
  const sectionKey = `productos-destacados-static`

  useEffect(() => {
    const fetchFeaturedProducts = async () => {
      try {
        setLoading(true)
        const response = await fetch('/api/catalog/featured-products?limit=4')
        
        if (!response.ok) {
          throw new Error('Error al cargar productos destacados')
        }
        
        const data = await response.json()
        setFeaturedProducts(data.products || [])
        setError(null)
      } catch (err) {
        console.error('Error fetching featured products:', err)
        setError(err instanceof Error ? err.message : 'Error desconocido')
      } finally {
        setLoading(false)
      }
    }

    fetchFeaturedProducts()
  }, [])

  if (loading) {
    return (
      <HydrationBoundary>
        <section className="py-16 bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-emerald-900/20 via-transparent to-blue-900/20"></div>
        
        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-black mb-4 leading-tight">
            <span className="block text-white">Productos</span>
            <span className="block bg-gradient-to-r from-emerald-400 to-emerald-300 bg-clip-text text-transparent">Destacados</span>
          </h2>
          <p className="text-lg text-gray-300 max-w-2xl mx-auto leading-relaxed">
            Descubre nuestros productos más populares y mejor valorados por empresas de la región
          </p>
        </div>
        {/* Productos Destacados */}
          
          <div className="mb-12">
            <div className="h-[500px] w-full flex items-center justify-center">
              <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-400 mx-auto mb-4"></div>
                <p className="text-gray-300">Cargando productos destacados...</p>
              </div>
            </div>
          </div>
        </div>
        </section>
      </HydrationBoundary>
    )
  }

  if (error) {
    return (
      <HydrationBoundary>
        <section className="py-16 bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-emerald-900/20 via-transparent to-blue-900/20"></div>
        
        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-3xl md:text-4xl font-black mb-4 leading-tight">
              <span className="block text-white">Productos</span>
              <span className="block bg-gradient-to-r from-emerald-400 to-emerald-300 bg-clip-text text-transparent">Destacados</span>
            </h2>
            <p className="text-red-400">Error al cargar productos destacados: {error}</p>
          </div>
        </div>
        </section>
      </HydrationBoundary>
    )
  }

  return (
    <HydrationBoundary key={sectionKey}>
      <section className="py-16 bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-white relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-r from-emerald-900/20 via-transparent to-blue-900/20"></div>
      
      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-black mb-4 leading-tight">
            <span className="block text-white">Productos</span>
            <span className="block bg-gradient-to-r from-emerald-400 to-emerald-300 bg-clip-text text-transparent">Destacados</span>
          </h2>
          <p className="text-lg text-gray-300 max-w-2xl mx-auto leading-relaxed">
            Descubre nuestros productos más populares y mejor valorados por empresas de la región
          </p>
        </div>
        
        {/* Carrusel 3D de Productos Destacados */}
        <div className="mb-12">
          <div className="h-[500px] w-full">
            <FeaturedProducts3DCarousel 
              products={featuredProducts}
              radius={320}
              cardW={280}
              cardH={380}
            />
          </div>
        </div>

        <div className="text-center">
          <Link href="/catalogo">
            <Button className="px-8 py-4 text-lg font-bold bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 gpu-accelerated">
              Ver Catálogo Completo
              <Package className="ml-3 h-5 w-5" />
            </Button>
          </Link>
        </div>
      </div>
      </section>
    </HydrationBoundary>
  )
}
