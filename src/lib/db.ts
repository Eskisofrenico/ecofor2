import { PrismaClient } from '@prisma/client'

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

// Configuración optimizada de Prisma
export const prisma = globalForPrisma.prisma ?? new PrismaClient({
  log: process.env.NODE_ENV === 'development' 
    ? ['error', 'warn'] 
    : ['error'],
  errorFormat: 'minimal',
  // Optimizaciones de conexión
  datasources: {
    db: {
      url: process.env.DATABASE_URL
    }
  }
})

// Singleton pattern para desarrollo
if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma
} else {
  // En producción, asegurar desconexión limpia
  process.on('beforeExit', async () => {
    await prisma.$disconnect()
  })
  
  // Manejo de señales para cierre limpio
  process.on('SIGINT', async () => {
    await prisma.$disconnect()
    process.exit(0)
  })
  
  process.on('SIGTERM', async () => {
    await prisma.$disconnect()
    process.exit(0)
  })
}