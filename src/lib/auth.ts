import { NextAuthOptions } from "next-auth"
import CredentialsProvider from "next-auth/providers/credentials"
import bcrypt from "bcryptjs"

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null
        }

        try {
          // Importar Prisma dinámicamente para evitar errores de inicialización
          const { PrismaClient } = await import('@prisma/client')
          const prisma = new PrismaClient()

          const user = await prisma.user.findUnique({
            where: { email: credentials.email }
          })

          await prisma.$disconnect()

          if (!user) {
            return null
          }

          const isPasswordValid = await bcrypt.compare(
            credentials.password,
            user.password
          )

          if (!isPasswordValid || !user.validated) {
            return null
          }

          return {
            id: user.id,
            email: user.email,
            name: user.name,
            type: user.type,
            role: user.role,
            validated: user.validated
          }
        } catch (error) {
          console.error('Auth error:', error)
          return null
        }
      }
    })
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.type = user.type
        token.role = user.role
        token.validated = user.validated
      }
      return token
    },
    async session({ session, token }) {
      if (token) {
        session.user.id = token.sub!
        session.user.type = token.type as "NATURAL" | "EMPRESA"
        session.user.role = token.role as "USER" | "ADMIN" | "VENDEDOR"
        session.user.validated = token.validated as boolean
      }
      return session
    },
    async redirect({ url, baseUrl }) {
      // Si hay una URL específica y no es solo la base
      if (url && url !== baseUrl && url !== `${baseUrl}/`) {
        // Si es relativa, convertir a absoluta
        if (url.startsWith("/")) return `${baseUrl}${url}`
        // Si es absoluta y del mismo dominio, permitirla
        try {
          if (new URL(url).origin === baseUrl) return url
        } catch {
          // Si hay error parseando la URL, usar baseUrl
        }
      }
      
      // Por defecto, redirigir al dashboard
      return `${baseUrl}/dashboard`
    }
  },
  pages: {
    signIn: "/auth/login",
    error: "/auth/login"
  },
  session: {
    strategy: "jwt"
  },
  secret: process.env.NEXTAUTH_SECRET,
  debug: process.env.NODE_ENV === "development"
}
