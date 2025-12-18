import { NextRequest, NextResponse } from "next/server"
import { withStaffAuth, AuthSession } from "@/lib/middleware/auth"
import { getUserDetailsOptimized } from "@/lib/optimized-queries"







// Actualizar interface para Next.js 15
interface RouteParams {
  params: Promise<{
    userId: string
  }>
}

async function getUserDetailsHandler(
  request: NextRequest,
  { params }: RouteParams,
  session: AuthSession
) {
  try {
    // Resolver params de forma asíncrona
    const resolvedParams = await params
    const { userId } = resolvedParams

    // Obtener información detallada del usuario usando query optimizado
    const user = await getUserDetailsOptimized(userId)

    if (!user) {
      return NextResponse.json(
        { error: "Usuario no encontrado" },
        { status: 404 }
      )
    }

    // Calcular estadísticas de sesión
    const totalSessions = user.sessionLogs.length
    const completedSessions = user.sessionLogs.filter(session => session.endTime !== null)
    const averageSessionTime = completedSessions.length > 0 
      ? Math.round(completedSessions.reduce((acc, session) => acc + (session.duration || 0), 0) / completedSessions.length)
      : 0

    // Calcular tiempo total hoy
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const todaySessions = completedSessions.filter(session => 
      new Date(session.startTime) >= today
    )
    const totalTimeToday = todaySessions.reduce((acc, session) => acc + (session.duration || 0), 0)

    // Último login
    const lastLogin = user.activityLogs.find(log => log.action === 'login')

    const response = {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        type: user.type,
        validated: user.validated,
        createdAt: user.createdAt.toISOString(),
        phone: user.phone,
        rut: user.rut,
        company: user.company
      },
      recentActivity: user.activityLogs,
      sessionStats: {
        totalSessions,
        averageSessionTime,
        totalTimeToday,
        lastLoginTime: lastLogin?.createdAt.toISOString()
      }
    }

    return NextResponse.json(response)

  } catch (error) {
    console.error("Error fetching user details:", error)
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    )
  }
}

// Wrapper para manejar parámetros dinámicos con middleware
function createGetHandler() {
  return async (request: NextRequest, { params }: RouteParams) => {
    return withStaffAuth(async (req, session) => {
      return getUserDetailsHandler(req, { params }, session)
    })(request)
  }
}

export const GET = createGetHandler()