import { NextRequest, NextResponse } from "next/server"
import { withUserRateLimit, withCSRFProtection, withAuth, AuthSession, ErrorHandler, ValidationError, BusinessLogicError } from "@/lib"
import { OrderService } from "@/services"
import { z } from "zod"




// src/app/api/orders/route.ts





// POST - Crear nuevo pedido
async function createOrderHandler(request: NextRequest, session: AuthSession) {
  try {
    // Aplicar rate limiting para checkout
    const rateLimitResponse = await withUserRateLimit(request, "checkout", session.user.id)
    if (rateLimitResponse) {
      return rateLimitResponse
    }

    const body = await request.json()
    const validatedData = OrderService.validateOrderData(body)

    // Crear pedido usando el servicio (optimizado)
    const order = await OrderService.createOrder(validatedData, session.user)

    // Respuesta optimizada - solo datos esenciales para redirección rápida
    return NextResponse.json({
      message: validatedData.type === "COMPRA" ? "Pedido creado exitosamente" : "Cotización solicitada exitosamente",
      order: {
        id: order.id,
        orderNumber: order.orderNumber,
        status: order.status,
        total: order.total,
        createdAt: order.createdAt
      }
    }, { 
      status: 201,
      headers: {
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        'Pragma': 'no-cache',
        'Expires': '0'
      }
    })

  } catch (error) {
    return ErrorHandler.handleError(error, "/api/orders")
  }
}

// GET - Obtener pedidos del usuario
async function getOrdersHandler(request: NextRequest, session: AuthSession) {
  try {
    const { searchParams } = new URL(request.url)
    // Extraer y limpiar parámetros
    const rawFilters = {
      status: searchParams.get('status') || undefined,
      type: searchParams.get('type') || undefined,
      page: parseInt(searchParams.get('page') || '1'),
      limit: parseInt(searchParams.get('limit') || '10')
    }

    // Validar con esquema
    const validatedFilters = OrderService.validateOrderFilters(rawFilters)

    // Obtener pedidos usando el servicio
    const result = await OrderService.getUserOrders(session.user.id, validatedFilters)

    return NextResponse.json(result)

  } catch (error) {
    return ErrorHandler.handleError(error, "/api/orders")
  }
}

// Exportar con middleware de autenticación (usuario validado)
// Wrapper para mantener la firma correcta de Next.js 15
export async function GET(request: NextRequest, context: { params: Promise<{}> }) {
  const withMiddleware = withAuth(getOrdersHandler)
  return await withMiddleware(request)
}
// Wrapper para mantener la firma correcta de Next.js 15
export async function POST(request: NextRequest, context: { params: Promise<{}> }) {
  const withMiddleware = withCSRFProtection(withAuth(createOrderHandler), { requireAuth: true })
  return await withMiddleware(request)
}