// src/services/cacheService.ts

import { prisma } from "@/lib"
import { ProductWhereInput } from "@/types"
import { cache, cacheHelpers } from "@/lib/cache"
import logger from "@/lib/logger"

// ============ HELPER GENÉRICO ============

/**
 * Helper genérico que implementa el patrón cache-aside con fallback automático.
 * Reduce la duplicación de código al centralizar la lógica de:
 * 1. Intentar obtener del caché
 * 2. Si no existe, ejecutar query a DB
 * 3. Guardar resultado en caché
 * 4. En caso de error, ejecutar fallback a DB directamente
 */
async function withCacheFallback<T>(options: {
  cacheGet: () => Promise<T | null>,
  dbQuery: () => Promise<T | null>,
  cacheSet: (data: T) => Promise<unknown>,
  errorContext: string
}): Promise<T | null> {
  const { cacheGet, dbQuery, cacheSet, errorContext } = options

  try {
    // 1. Intentar obtener del caché
    let data = await cacheGet()

    if (!data) {
      // 2. Si no está en caché, obtener de la base de datos
      data = await dbQuery()

      if (data) {
        // 3. Guardar en caché
        await cacheSet(data)
      }
    }

    return data
  } catch (error) {
    logger.error(`Error in ${errorContext}:`, error)
    // 4. Fallback a base de datos sin caché
    return await dbQuery()
  }
}

// ============ SELECTS REUTILIZABLES ============

const PRODUCT_DETAIL_SELECT = {
  id: true,
  name: true,
  slug: true,
  description: true,
  shortDescription: true,
  sku: true,
  basePrice: true,
  wholesalePrice: true,
  stock: true,
  minStock: true,
  maxStock: true,
  brand: true,
  unit: true,
  weight: true,
  dimensions: true,
  images: true,
  mainImage: true,
  active: true,
  featured: true,
  promotion: true,
  promotionPrice: true,
  promotionStart: true,
  promotionEnd: true,
  metaTitle: true,
  metaDescription: true,
  tags: true,
  createdAt: true,
  updatedAt: true,
  category: {
    select: {
      id: true,
      name: true,
      slug: true,
      description: true,
      image: true
    }
  }
} as const

const PRODUCT_LIST_SELECT = {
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
  active: true,
  featured: true,
  promotion: true,
  promotionPrice: true,
  promotionStart: true,
  promotionEnd: true,
  createdAt: true,
  updatedAt: true,
  category: {
    select: {
      id: true,
      name: true,
      slug: true
    }
  }
} as const

const CATEGORY_LIST_SELECT = {
  id: true,
  name: true,
  slug: true,
  description: true,
  image: true,
  order: true,
  active: true,
  createdAt: true,
  updatedAt: true,
  _count: {
    select: {
      products: {
        where: { active: true }
      }
    }
  }
} as const

const CATEGORY_DETAIL_SELECT = {
  id: true,
  name: true,
  slug: true,
  description: true,
  image: true,
  order: true,
  active: true,
  createdAt: true,
  updatedAt: true,
  products: {
    where: { active: true },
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
      featured: true,
      promotion: true,
      promotionPrice: true
    },
    orderBy: [
      { featured: 'desc' as const },
      { createdAt: 'desc' as const }
    ]
  }
}

const CART_SELECT = {
  id: true,
  userId: true,
  createdAt: true,
  updatedAt: true,
  items: {
    select: {
      id: true,
      productId: true,
      quantity: true,
      unitPrice: true,
      discount: true,
      createdAt: true,
      updatedAt: true,
      product: {
        select: {
          id: true,
          name: true,
          sku: true,
          mainImage: true,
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
    }
  }
} as const

// ============ CACHE SERVICE ============

export class CacheService {
  // ============ PRODUCTOS ============

  static async getProduct(productId: string) {
    return withCacheFallback({
      cacheGet: () => cache.getProduct(productId),
      dbQuery: () => prisma.product.findUnique({
        where: { id: productId, active: true },
        select: PRODUCT_DETAIL_SELECT
      }),
      cacheSet: (product) => cache.setProduct(productId, product, cacheHelpers.TTL.PRODUCT_DETAIL),
      errorContext: 'getProduct'
    })
  }

  static async getProducts(filters?: {
    categoryId?: string
    active?: boolean
    featured?: boolean
    limit?: number
    offset?: number
  }) {
    const buildQuery = () => {
      const where: ProductWhereInput = {}

      if (filters?.categoryId) {
        where.categoryId = filters.categoryId
      }

      if (filters?.active !== undefined) {
        where.active = filters.active
      }

      if (filters?.featured !== undefined) {
        where.featured = filters.featured
      }

      return prisma.product.findMany({
        where,
        select: PRODUCT_LIST_SELECT,
        orderBy: [
          { featured: 'desc' },
          { createdAt: 'desc' }
        ],
        take: filters?.limit || 50,
        skip: filters?.offset || 0
      })
    }

    return withCacheFallback({
      cacheGet: () => cache.getProducts(
        filters?.categoryId,
        filters?.active,
        filters?.featured
      ),
      dbQuery: buildQuery,
      cacheSet: (products) => cache.setProducts(
        products as any[],
        filters?.categoryId,
        filters?.active,
        filters?.featured,
        cacheHelpers.TTL.PRODUCTS
      ),
      errorContext: 'getProducts'
    })
  }

  static async invalidateProductCache(productId?: string) {
    try {
      if (productId) {
        await cache.deleteProduct(productId)
      } else {
        await cache.invalidateProductCache()
      }
      logger.info(`Product cache invalidated for: ${productId || 'all products'}`)
    } catch (error) {
      logger.error('Error invalidating product cache:', error)
    }
  }

  // ============ CATEGORÍAS ============

  static async getCategories() {
    return withCacheFallback({
      cacheGet: () => cache.getCategories(),
      dbQuery: () => prisma.category.findMany({
        where: { active: true },
        select: CATEGORY_LIST_SELECT,
        orderBy: { order: 'asc' }
      }),
      cacheSet: (categories) => cache.setCategories(categories as any[], cacheHelpers.TTL.CATEGORIES),
      errorContext: 'getCategories'
    })
  }

  static async getCategory(categoryId: string) {
    return withCacheFallback({
      cacheGet: () => cache.getCategory(categoryId),
      dbQuery: () => prisma.category.findUnique({
        where: { id: categoryId, active: true },
        select: CATEGORY_DETAIL_SELECT
      }),
      cacheSet: (category) => cache.setCategory(categoryId, category, cacheHelpers.TTL.CATEGORIES),
      errorContext: 'getCategory'
    })
  }

  static async invalidateCategoryCache(categoryId?: string) {
    try {
      if (categoryId) {
        await cache.deleteCategory(categoryId)
      }
      // También invalidar la lista de categorías
      await cache.del(cacheHelpers.keys.categories())
      logger.info(`Category cache invalidated for: ${categoryId || 'all categories'}`)
    } catch (error) {
      logger.error('Error invalidating category cache:', error)
    }
  }

  // ============ CARRITO ============

  static async getUserCart(userId: string) {
    return withCacheFallback({
      cacheGet: async () => {
        const cacheKey = cacheHelpers.keys.userCart(userId)
        return await cache.get(cacheKey)
      },
      dbQuery: () => prisma.cart.findUnique({
        where: { userId },
        select: CART_SELECT
      }),
      cacheSet: async (cart) => {
        const cacheKey = cacheHelpers.keys.userCart(userId)
        await cache.set(cacheKey, cart, cacheHelpers.TTL.USER_SESSION)
      },
      errorContext: 'getUserCart'
    })
  }

  static async invalidateUserCart(userId: string) {
    try {
      const cacheKey = cacheHelpers.keys.userCart(userId)
      await cache.del(cacheKey)
      logger.info(`Cart cache invalidated for user: ${userId}`)
    } catch (error) {
      logger.error('Error invalidating user cart cache:', error)
    }
  }

  // ============ ESTADÍSTICAS ============

  static async getCacheStats() {
    try {
      return await cache.getStats()
    } catch (error) {
      logger.error('Error getting cache stats:', error)
      return null
    }
  }

  static async clearAllCache() {
    try {
      await cache.clearAll()
      logger.info('All cache cleared successfully')
    } catch (error) {
      logger.error('Error clearing all cache:', error)
    }
  }
}
