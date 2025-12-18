/**
 * Helpers para queries optimizados de Prisma
 * Evita N+1 problems y reduce transferencia de datos
 */

import { prisma } from './db'

/**
 * Query optimizado para obtener un pedido con toda su información
 * Usa select específico en lugar de include para reducir datos transferidos
 */
export async function getOrderWithDetails(orderId: string, userId?: string) {
  const whereCondition: any = { id: orderId }
  
  // Si se proporciona userId, filtrar por usuario
  if (userId) {
    whereCondition.userId = userId
  }

  return await prisma.order.findUnique({
    where: whereCondition,
    select: {
      id: true,
      orderNumber: true,
      status: true,
      type: true,
      subtotal: true,
      discountAmount: true,
      shippingCost: true,
      total: true,
      shippingAddress: true,
      billingAddress: true,
      shippingMethod: true,
      shippingCity: true,
      shippingZone: true,
      customerNotes: true,
      adminNotes: true,
      trackingNumber: true,
      trackingUrl: true,
      shippingDate: true,
      deliveredDate: true,
      estimatedDate: true,
      createdAt: true,
      updatedAt: true,
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          type: true,
          phone: true,
          company: true
        }
      },
      items: {
        select: {
          id: true,
          productId: true,
          productSku: true,
          productName: true,
          productUnit: true,
          quantity: true,
          unitPrice: true,
          discount: true,
          subtotal: true,
          notes: true,
          product: {
            select: {
              id: true,
              name: true,
              sku: true,
              mainImage: true,
              images: true,
              unit: true,
              brand: true,
              stock: true,
              active: true,
              category: {
                select: {
                  name: true,
                  slug: true
                }
              }
            }
          }
        },
        orderBy: {
          createdAt: 'asc'
        }
      },
      statusHistory: {
        select: {
          id: true,
          fromStatus: true,
          toStatus: true,
          changedAt: true,
          reason: true,
          changedBy: true
          // Removido include de order - no es necesario
        },
        orderBy: {
          changedAt: 'desc'
        }
      }
    }
  })
}

/**
 * Query optimizado para obtener detalles de usuario
 * Solo carga los datos necesarios
 */
export async function getUserDetailsOptimized(userId: string) {
  return await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      type: true,
      validated: true,
      createdAt: true,
      phone: true,
      rut: true,
      company: true,
      activityLogs: {
        select: {
          action: true,
          description: true,
          createdAt: true
        },
        orderBy: {
          createdAt: 'desc'
        },
        take: 10
      },
      sessionLogs: {
        select: {
          duration: true,
          startTime: true,
          endTime: true
        },
        orderBy: {
          startTime: 'desc'
        }
        // Sin take para calcular estadísticas completas
      }
    }
  })
}

/**
 * Query optimizado para lista de productos
 * Solo carga campos necesarios para el catálogo
 */
export async function getProductsListOptimized(filters: {
  category?: string
  search?: string
  featured?: boolean
  inStock?: boolean
  page?: number
  limit?: number
}) {
  const page = filters.page || 1
  const limit = filters.limit || 20
  const skip = (page - 1) * limit

  const where: any = {
    active: true
  }

  if (filters.category) {
    where.category = { slug: filters.category }
  }

  if (filters.search) {
    where.OR = [
      { name: { contains: filters.search, mode: 'insensitive' } },
      { sku: { contains: filters.search, mode: 'insensitive' } },
      { description: { contains: filters.search, mode: 'insensitive' } }
    ]
  }

  if (filters.featured !== undefined) {
    where.featured = filters.featured
  }

  if (filters.inStock !== undefined) {
    where.stock = filters.inStock ? { gt: 0 } : 0
  }

  const [products, total] = await Promise.all([
    prisma.product.findMany({
      where,
      select: {
        id: true,
        name: true,
        slug: true,
        shortDescription: true,
        sku: true,
        basePrice: true,
        wholesalePrice: true,
        stock: true,
        minStock: true,
        brand: true,
        unit: true,
        mainImage: true,
        featured: true,
        promotion: true,
        promotionPrice: true,
        promotionStart: true,
        promotionEnd: true,
        category: {
          select: {
            name: true,
            slug: true
          }
        }
      },
      orderBy: [
        { featured: 'desc' },
        { name: 'asc' }
      ],
      skip,
      take: limit
    }),
    prisma.product.count({ where })
  ])

  return {
    products,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit)
    }
  }
}

/**
 * Query optimizado para productos destacados
 * Cacheable y con datos mínimos necesarios
 */
export async function getFeaturedProductsOptimized(limit: number = 4) {
  return await prisma.product.findMany({
    where: {
      active: true,
      featured: true,
      stock: { gt: 0 }
    },
    select: {
      id: true,
      name: true,
      slug: true,
      shortDescription: true,
      sku: true,
      basePrice: true,
      wholesalePrice: true,
      stock: true,
      brand: true,
      unit: true,
      mainImage: true,
      promotion: true,
      promotionPrice: true,
      promotionStart: true,
      promotionEnd: true,
      category: {
        select: {
          name: true,
          slug: true
        }
      }
    },
    orderBy: {
      createdAt: 'desc'
    },
    take: limit
  })
}

