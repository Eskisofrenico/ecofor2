import { ProductService } from "@/services"
import { ErrorHandler } from "@/lib"
import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth"

interface RouteParams {
  params: Promise<{
    slug: string
  }>
}

export async function GET(
  request: NextRequest,
  { params }: RouteParams
) {
  try {
    // Obtener sesión del usuario para calcular precios
    const session = await getServerSession(authOptions)
    const userType = session?.user?.type

    const { slug } = await params

    // Obtener producto por slug
    const product = await ProductService.getProductBySlug(slug)

    if (!product) {
      return NextResponse.json(
        { error: "Producto no encontrado" },
        { status: 404 }
      )
    }

    // Verificar que el producto esté activo
    if (!product.active) {
      return NextResponse.json(
        { error: "Producto no disponible" },
        { status: 404 }
      )
    }

    // Convertir Decimal a number para los cálculos
    const productForPricing = {
      basePrice: Number(product.basePrice),
      wholesalePrice: product.wholesalePrice ? Number(product.wholesalePrice) : undefined,
      promotion: product.promotion && product.promotionStart && product.promotionEnd ? {
        startDate: new Date(product.promotionStart),
        endDate: new Date(product.promotionEnd)
      } : null,
      promotionPrice: product.promotionPrice ? Number(product.promotionPrice) : undefined
    }

    // Calcular precios y promociones
    const finalPrice = ProductService.getFinalPrice(productForPricing, userType)
    const isOnPromotion = ProductService.isOnPromotion(productForPricing)
    const originalPrice = ProductService.calculatePrice(productForPricing, userType)

    // Enriquecer producto con información de precios y promociones
    const enrichedProduct = {
      ...product,
      finalPrice,
      originalPrice,
      isOnPromotion,
      priceDisplay: {
        final: finalPrice,
        original: isOnPromotion ? originalPrice : null,
        discount: isOnPromotion ? Math.round(((originalPrice - finalPrice) / originalPrice) * 100) : 0
      },
      stockStatus: {
        inStock: product.stock > 0,
        lowStock: product.stock <= (product.minStock || 5) && product.stock > 0,
        outOfStock: product.stock === 0
      }
    }

    return NextResponse.json({
      product: enrichedProduct,
      userType: userType || null
    })

  } catch (error) {
    return ErrorHandler.handleError(error, "/api/catalog/products/[slug]")
  }
}

