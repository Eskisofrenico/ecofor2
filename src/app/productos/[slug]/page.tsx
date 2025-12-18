"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { useSession } from "next-auth/react"
import Image from "next/image"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import {
  ArrowLeft,
  ShoppingCart,
  Package,
  Weight,
  Ruler,
  Star,
  Tag,
  AlertTriangle,
  Check,
  Loader2,
  ChevronLeft,
  ChevronRight
} from "lucide-react"
import { useCart } from "@/contexts/CartContext"
import { UnifiedImage } from "@/components/ui/unified-image"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { useImagePreloader } from "@/hooks/useImagePreloader"

interface Product {
  id: string
  name: string
  slug: string
  description: string | null
  shortDescription: string | null
  sku: string
  basePrice: number
  wholesalePrice: number | null
  stock: number
  minStock: number
  brand: string | null
  unit: string
  weight: number | null
  dimensions: string | null
  images: string[]
  mainImage: string | null
  featured: boolean
  promotion: boolean
  promotionPrice: number | null
  promotionStart: string | null
  promotionEnd: string | null
  tags: string[]
  category: {
    id: string
    name: string
    slug: string
    description: string | null
  }
  finalPrice: number
  originalPrice: number | null
  isOnPromotion: boolean
  priceDisplay: {
    final: number
    original: number | null
    discount: number
  }
  stockStatus: {
    inStock: boolean
    lowStock: boolean
    outOfStock: boolean
  }
}

export default function ProductDetailPage() {
  const params = useParams()
  const router = useRouter()
  const { data: session } = useSession()
  const { addItem, canUseCart } = useCart()

  const [product, setProduct] = useState<Product | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [quantity, setQuantity] = useState(1)
  const [addingToCart, setAddingToCart] = useState(false)
  const [addedToCart, setAddedToCart] = useState(false)
  const [selectedImageIndex, setSelectedImageIndex] = useState(0)
  const [cartMessage, setCartMessage] = useState<{ type: 'success' | 'error', message: string } | null>(null)

  const slug = params?.slug as string

  useEffect(() => {
    if (slug) {
      fetchProduct()
    }
  }, [slug])

  const fetchProduct = async () => {
    try {
      setLoading(true)
      setError(null)

      const response = await fetch(`/api/catalog/products/${slug}`)

      if (!response.ok) {
        if (response.status === 404) {
          setError("Producto no encontrado")
        } else {
          setError("Error al cargar el producto")
        }
        return
      }

      const data = await response.json()
      setProduct(data.product)
    } catch (err) {
      setError("Error al cargar el producto")
      console.error("Error fetching product:", err)
    } finally {
      setLoading(false)
    }
  }

  const handleAddToCart = async () => {
    if (!canUseCart || !product) return

    setAddingToCart(true)
    setCartMessage(null)

    try {
      const productForCart = {
        id: product.id,
        name: product.name,
        slug: product.slug,
        shortDescription: product.shortDescription || '',
        sku: product.sku,
        basePrice: product.finalPrice,
        wholesalePrice: product.finalPrice,
        stock: product.stock,
        brand: product.brand || '',
        unit: product.unit,
        featured: product.featured,
        mainImage: product.mainImage || '',
        category: {
          name: product.category.name,
          slug: product.category.slug
        }
      }

      const success = await addItem(productForCart, quantity)

      if (success) {
        setAddedToCart(true)
        setCartMessage({
          type: 'success',
          message: `${product.name} agregado al carrito`
        })
        setTimeout(() => {
          setAddedToCart(false)
          setCartMessage(null)
        }, 3000)
      } else {
        setCartMessage({
          type: 'error',
          message: 'No hay suficiente stock disponible'
        })
        setTimeout(() => setCartMessage(null), 3000)
      }
    } catch (error) {
      setCartMessage({
        type: 'error',
        message: 'Error al agregar el producto'
      })
      setTimeout(() => setCartMessage(null), 3000)
    } finally {
      setAddingToCart(false)
    }
  }

  const formatPrice = (price: number) => {
    if (!price || isNaN(price)) return '$0'
    return new Intl.NumberFormat('es-CL', {
      style: 'currency',
      currency: 'CLP',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(price)
  }

  const formatWeight = (weight?: number | null) => {
    if (!weight) return 'N/A'
    return weight >= 1000 ? `${(weight / 1000).toFixed(1)} kg` : `${weight} g`
  }

  const handleNavigateBack = () => {
    if (session?.user?.validated) {
      router.push('/catalogo')
    } else {
      router.push('/')
    }
  }

  const hasSession = !!session

  // Preparar imágenes para preload (antes de cualquier return condicional)
  const allImages = product?.mainImage
    ? [product.mainImage, ...(product.images || []).filter(img => img !== product.mainImage)]
    : (product?.images || [])

  // Preloading inteligente de todas las imágenes del producto
  // Siempre llamar el hook, incluso si no hay producto (para cumplir reglas de hooks)
  useImagePreloader({ images: allImages, priority: true })

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-12 w-12 text-emerald-600 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Cargando producto...</p>
        </div>
      </div>
    )
  }

  if (error || !product) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <AlertTriangle className="h-16 w-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Producto no encontrado</h2>
          <p className="text-gray-600 mb-6">{error || "El producto que buscas no existe"}</p>
          <Button onClick={handleNavigateBack} className="bg-emerald-600 hover:bg-emerald-700">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Volver
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white/95 backdrop-blur-sm shadow-lg border-b border-gray-100 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={handleNavigateBack}
                className="flex items-center hover:bg-emerald-50 text-emerald-700"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Volver
              </Button>
              <div className="h-6 w-px bg-gray-200" />
              <Link href="/catalogo">
                <span className="font-bold text-gray-900">Catálogo</span>
              </Link>
            </div>
            <Link href="/">
              <Image
                src="/images/logo-ecofor.png"
                alt="ECOFOR Market"
                width={120}
                height={50}
                priority
                className="hover:opacity-90 transition-opacity"
              />
            </Link>
          </div>
        </div>
      </header>

      {/* Mensaje de estado del carrito */}
      {cartMessage && (
        <div className="fixed top-24 right-4 z-50">
          <Alert className={`${cartMessage.type === 'success'
            ? 'border-emerald-300 bg-emerald-50'
            : 'border-red-300 bg-red-50'
            } shadow-xl border-2 rounded-xl`}>
            {cartMessage.type === 'success' ? (
              <Check className="h-4 w-4 text-emerald-600" />
            ) : (
              <AlertTriangle className="h-4 w-4 text-red-600" />
            )}
            <AlertDescription className={`font-medium ${cartMessage.type === 'success' ? 'text-emerald-800' : 'text-red-800'
              }`}>
              {cartMessage.message}
            </AlertDescription>
          </Alert>
        </div>
      )}

      {/* Contenido principal */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 p-8">
            {/* Sección de imágenes */}
            <div className="space-y-4">
              {/* Imagen principal */}
              <div className="relative aspect-square bg-gray-100 rounded-xl overflow-hidden">
                {allImages.length > 0 ? (
                  <UnifiedImage
                    src={allImages[selectedImageIndex]}
                    alt={product.name}
                    fill
                    imageClassName="object-contain"
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    priority
                    placeholder="blur"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Package className="h-24 w-24 text-gray-400" />
                  </div>
                )}

                {/* Badges */}
                <div className="absolute top-4 left-4 flex flex-col gap-2">
                  {product.featured && (
                    <Badge className="bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-lg">
                      <Star className="w-3 h-3 mr-1 fill-current" />
                      Destacado
                    </Badge>
                  )}
                  {product.isOnPromotion && product.priceDisplay && (
                    <Badge className="bg-gradient-to-r from-red-500 to-red-600 text-white shadow-lg">
                      <Tag className="w-3 h-3 mr-1" />
                      -{product.priceDisplay.discount}% OFF
                    </Badge>
                  )}
                </div>
              </div>

              {/* Galería de imágenes */}
              {allImages.length > 1 && (
                <div className="flex gap-2 overflow-x-auto pb-2">
                  {allImages.map((image, index) => (
                    <button
                      key={index}
                      onClick={() => setSelectedImageIndex(index)}
                      className={`relative w-20 h-20 flex-shrink-0 rounded-lg overflow-hidden border-2 transition-all ${selectedImageIndex === index
                        ? 'border-emerald-500 ring-2 ring-emerald-200'
                        : 'border-gray-200 hover:border-gray-300'
                        }`}
                    >
                      <UnifiedImage
                        src={image}
                        alt={`${product.name} - Imagen ${index + 1}`}
                        fill
                        className="object-cover"
                        sizes="80px"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Sección de información */}
            <div className="space-y-6">
              {/* Categoría */}
              <div>
                <Link
                  href={`/catalogo?categoria=${product.category.slug}`}
                  className="inline-block"
                >
                  <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-200">
                    {product.category.name}
                  </Badge>
                </Link>
              </div>

              {/* Nombre */}
              <h1 className="text-3xl md:text-4xl font-black text-gray-900 leading-tight">
                {product.name}
              </h1>

              {/* Descripción corta */}
              {product.shortDescription && (
                <p className="text-lg text-gray-600 leading-relaxed">
                  {product.shortDescription}
                </p>
              )}

              {/* Información técnica */}
              <Card className="border-2 border-gray-100">
                <CardContent className="p-6 space-y-4">
                  {hasSession && (
                    <div className="pb-4 border-b border-gray-100">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-500 font-medium uppercase tracking-wide">Código</span>
                        <span className="font-mono text-sm text-gray-900 bg-gray-50 px-3 py-1.5 rounded border border-gray-200">
                          {product.sku}
                        </span>
                      </div>
                    </div>
                  )}

                  <div className="space-y-3">
                    {product.brand && (
                      <div className="flex items-center justify-between">
                        <span className="text-base text-gray-600 font-medium">Marca:</span>
                        <span className="text-base text-gray-900 font-bold">{product.brand}</span>
                      </div>
                    )}

                    <div className="flex items-center justify-between">
                      <span className="text-base text-gray-600 font-medium">Stock:</span>
                      <div className="flex items-center gap-2">
                        <div className={`w-3 h-3 rounded-full ${product.stockStatus.outOfStock
                          ? 'bg-red-500'
                          : product.stockStatus.lowStock
                            ? 'bg-orange-500 animate-pulse'
                            : 'bg-green-500'
                          }`} />
                        <span className={`text-base font-bold ${product.stockStatus.outOfStock
                          ? 'text-red-600'
                          : product.stockStatus.lowStock
                            ? 'text-orange-600'
                            : 'text-green-600'
                          }`}>
                          {product.stock} {product.unit}
                        </span>
                      </div>
                    </div>

                    {hasSession && (
                      <>
                        {product.weight && (
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2 text-gray-600">
                              <Weight className="w-4 h-4" />
                              <span className="text-base font-medium">Peso:</span>
                            </div>
                            <span className="text-base text-gray-900 font-bold">{formatWeight(product.weight)}</span>
                          </div>
                        )}

                        {product.dimensions && (
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2 text-gray-600">
                              <Ruler className="w-4 h-4" />
                              <span className="text-base font-medium">Dimensiones:</span>
                            </div>
                            <span className="text-sm text-gray-700 font-mono bg-gray-50 px-2 py-1 rounded border">
                              {product.dimensions}
                            </span>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Precio */}
              {hasSession ? (
                <div className="bg-gradient-to-br from-emerald-50 to-emerald-100 rounded-xl p-6 border-2 border-emerald-200">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-sm text-emerald-700 font-semibold uppercase tracking-wide block mb-2">
                        Precio
                      </span>
                      <div className={`text-4xl font-black ${product.isOnPromotion ? 'text-red-600' : 'text-emerald-600'
                        }`}>
                        {formatPrice(product.finalPrice)}
                      </div>
                      <span className="text-sm text-emerald-600 font-medium">
                        por {product.unit}
                      </span>
                    </div>

                    {product.isOnPromotion && product.originalPrice && (
                      <div className="text-right">
                        <span className="text-sm text-gray-500 block mb-1">Antes:</span>
                        <span className="text-lg text-gray-500 line-through font-semibold">
                          {formatPrice(product.originalPrice)}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl p-6 border-2 border-gray-200">
                  <div className="text-center">
                    <span className="text-base text-gray-600 font-medium">
                      Inicia sesión para ver precios
                    </span>
                  </div>
                </div>
              )}

              {/* Controles de cantidad y botón */}
              {hasSession && (
                <div className="space-y-4">
                  <div className="flex items-center gap-4">
                    <span className="text-sm font-medium text-gray-700">Cantidad:</span>
                    <div className="flex items-center border-2 border-gray-200 rounded-lg">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                        disabled={quantity <= 1}
                        className="rounded-r-none"
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </Button>
                      <input
                        type="number"
                        min="1"
                        max={product.stock}
                        value={quantity}
                        onChange={(e) => {
                          const value = parseInt(e.target.value) || 1
                          setQuantity(Math.max(1, Math.min(value, product.stock)))
                        }}
                        className="w-16 text-center font-semibold border-0 focus:outline-none focus:ring-0"
                      />
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                        disabled={quantity >= product.stock}
                        className="rounded-l-none"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>

                  <Button
                    onClick={handleAddToCart}
                    disabled={!canUseCart || product.stockStatus.outOfStock || addingToCart}
                    className={`w-full h-14 text-lg font-bold rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl ${addedToCart
                      ? 'bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700'
                      : product.stockStatus.outOfStock
                        ? 'bg-gray-400 cursor-not-allowed'
                        : 'bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700'
                      }`}
                  >
                    {addedToCart ? (
                      <>
                        <Check className="w-5 h-5 mr-2" />
                        ¡Agregado!
                      </>
                    ) : addingToCart ? (
                      <>
                        <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                        Agregando...
                      </>
                    ) : (
                      <>
                        <ShoppingCart className="w-5 h-5 mr-2" />
                        {product.stockStatus.outOfStock
                          ? 'Sin stock'
                          : 'Agregar al Carrito'
                        }
                      </>
                    )}
                  </Button>
                </div>
              )}

              {/* Descripción completa */}
              {product.description && (
                <Card className="border-2 border-gray-100">
                  <CardContent className="p-6">
                    <h2 className="text-xl font-bold text-gray-900 mb-4">Descripción</h2>
                    <div
                      className="text-gray-600 leading-relaxed prose prose-sm max-w-none"
                      dangerouslySetInnerHTML={{ __html: product.description }}
                    />
                  </CardContent>
                </Card>
              )}

              {/* Tags */}
              {product.tags && product.tags.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {product.tags.map((tag, index) => (
                    <Badge key={index} variant="outline" className="text-xs">
                      {tag}
                    </Badge>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}

