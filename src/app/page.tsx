"use client"


import { Button, Card, CardContent } from "@/components/ui"
import { 
  ArrowRight, 
  Building, 
  Package, 
  CheckCircle, 
  Truck, 
  Shield, 
  Clock, 
  Users, 
  Phone, 
  Mail, 
  MapPin,
  Zap,
  Eye,
  Lock
} from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import dynamic from "next/dynamic"
import { useState, useEffect, useRef } from "react"
import { useScrollOptimization, useFastScrollDetection } from "@/hooks/useScrollOptimization"
import { HydrationBoundary, HydrationSafe } from "@/components"

// Lazy loading de componentes pesados
const HeroSection = dynamic(() => import("@/components/home/HeroSection"), {
  loading: () => <div className="h-screen bg-gray-900 animate-pulse" />,
  ssr: true
})

const CategoriesSection = dynamic(() => import("@/components/home/CategoriesSection"), {
  loading: () => <div className="h-96 bg-gray-50 animate-pulse" />,
  ssr: true
})

const FeaturedProductsSection = dynamic(() => import("@/components/home/FeaturedProductsSection"), {
  loading: () => <div className="h-96 bg-gray-900 animate-pulse" />,
  ssr: true
})

export default function HomePage() {
  const [isScrolling, setIsScrolling] = useState(false)
  const scrollTimeoutRef = useRef<NodeJS.Timeout | null>(null)

  // Aplicar optimizaciones de scroll
  useScrollOptimization()
  useFastScrollDetection()

  // Detectar scroll activo para optimizar rendering
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolling(true)
      
      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current)
      }
      
      scrollTimeoutRef.current = setTimeout(() => {
        setIsScrolling(false)
      }, 150)
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    
    return () => {
      window.removeEventListener('scroll', handleScroll)
      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current)
      }
    }
  }, [])

  return (
    <HydrationBoundary>
      <HydrationSafe className="min-h-screen bg-gray-50 scroll-optimized">
      {/* Header Simple */}
      <header className="bg-white/95 backdrop-blur-sm shadow-lg border-b border-gray-100 sticky top-0 z-50 scroll-optimized">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            {/* Logo */}
            <div className="flex items-center">
              <Link href="/" className="relative group">
                <div className="absolute -inset-2 bg-gradient-to-r from-emerald-500 to-emerald-600 rounded-xl opacity-0 group-hover:opacity-20 transition-opacity duration-300"></div>
                <Image
                  src="/images/logo-ecofor.png"
                  alt="ECOFOR Market"
                  width={160}
                  height={75}
                  priority
                  className="relative transform group-hover:scale-105 transition-transform duration-300"
                  placeholder="empty"
                  style={{ width: "auto", height: "auto", objectFit: "contain" }}
                  sizes="(max-width: 768px) 120px, 160px"
                />
              </Link>
            </div>

            {/* Botones de Acción */}
            <div className="flex items-center space-x-4">
              <Link href="/auth/login">
                <Button 
                  variant="ghost" 
                  className="text-gray-700 hover:text-emerald-700 hover:bg-emerald-50 transition-all duration-300 font-medium"
                >
                  Iniciar Sesión
                </Button>
              </Link>
              <Link href="/auth/registro">
                <Button className="bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 text-white shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300 font-semibold px-6">
                  Registrarse
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section - Componente optimizado */}
      <HeroSection />

      {/* Categories Section - Componente optimizado */}
      <CategoriesSection />

        {/* Sección de Productos Destacados - Componente dinámico */}
        <FeaturedProductsSection isScrolling={isScrolling} />

        {/* Sección de Propuesta de Valor Premium */}
        <section className="py-16 bg-white relative overflow-hidden">
          <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-br from-emerald-100 to-emerald-200 rounded-full mix-blend-multiply filter blur-2xl opacity-20"></div>
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-gradient-to-tr from-blue-100 to-blue-200 rounded-full mix-blend-multiply filter blur-2xl opacity-20"></div>
          
          <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-black text-gray-900 mb-4 leading-tight">
                ¿Por qué elegir <span className="bg-gradient-to-r from-emerald-600 to-emerald-800 bg-clip-text text-transparent">ECOFOR</span>?
              </h2>
              <p className="text-lg text-gray-600 max-w-2xl mx-auto leading-relaxed">
                Más de 15 años siendo la referencia en abastecimiento empresarial en la región del Bío-Bío
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
              <div className={`text-center ${!isScrolling ? 'group hover:scale-105' : ''} transition-all duration-300 gpu-accelerated`}>
                <h3 className="text-lg font-bold text-gray-900 mb-3 group-hover:text-emerald-600 transition-colors">
                  Solo Facturación Empresarial
                </h3>
                <p className="text-gray-600 text-sm leading-relaxed">
                  Trabajamos exclusivamente con facturas para empresas e instituciones. Sin boletas, sin complicaciones tributarias.
                </p>
              </div>

              <div className={`text-center ${!isScrolling ? 'group hover:scale-105' : ''} transition-all duration-300 gpu-accelerated`}>
                <h3 className="text-lg font-bold text-gray-900 mb-3 group-hover:text-blue-600 transition-colors">
                  Precios Mayoristas Exclusivos
                </h3>
                <p className="text-gray-600 text-sm leading-relaxed">
                  Accede a precios especiales para empresas con descuentos progresivos por volumen y listas diferenciadas.
                </p>
              </div>

              <div className={`text-center ${!isScrolling ? 'group hover:scale-105' : ''} transition-all duration-300 gpu-accelerated`}>
                <h3 className="text-lg font-bold text-gray-900 mb-3 group-hover:text-purple-600 transition-colors">
                  Validación Ultra Rápida
                </h3>
                <p className="text-gray-600 text-sm leading-relaxed">
                  Tu cuenta será validada en máximo 30 minutos para personas naturales y 24 horas para empresas.
                </p>
              </div>

              <div className={`text-center ${!isScrolling ? 'group hover:scale-105' : ''} transition-all duration-300 gpu-accelerated`}>
                <h3 className="text-lg font-bold text-gray-900 mb-3 group-hover:text-orange-600 transition-colors">
                  Entrega Premium Garantizada
                </h3>
                <p className="text-gray-600 text-sm leading-relaxed">
                  Despacho gratuito en Gran Concepción sobre $35.000 netos. Rutas establecidas a otras ciudades.
                </p>
              </div>

              <div className={`text-center ${!isScrolling ? 'group hover:scale-105' : ''} transition-all duration-300 gpu-accelerated`}>
                <h3 className="text-lg font-bold text-gray-900 mb-3 group-hover:text-red-600 transition-colors">
                  Atención VIP Personalizada
                </h3>
                <p className="text-gray-600 text-sm leading-relaxed">
                  Para empresas grandes ofrecemos atención directa con vendedores especializados y asesoría técnica.
                </p>
              </div>

              <div className={`text-center ${!isScrolling ? 'group hover:scale-105' : ''} transition-all duration-300 gpu-accelerated`}>
                <h3 className="text-lg font-bold text-gray-900 mb-3 group-hover:text-yellow-600 transition-colors">
                  +15 Años de Excelencia
                </h3>
                <p className="text-gray-600 text-sm leading-relaxed">
                  Abastecemos hoteles, puertos, jardines infantiles y empresas de todo tipo con productos certificados.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Final Premium */}
        <section className="py-20 bg-gradient-to-br from-emerald-900 via-emerald-800 to-emerald-900 text-white relative overflow-hidden">
          <div className="absolute inset-0 opacity-20">
            <div className="absolute inset-0 bg-gradient-to-r from-emerald-700/10 via-transparent to-emerald-700/10"></div>
          </div>
          
          <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <Image
                src="/images/elite.jpg"
                alt="ECOFOR Elite - Distribuidora oficial"
                width={600}
                height={400}
                className="w-full h-auto max-w-lg mx-auto shadow-xl"
                quality={90}
                loading="lazy"
                placeholder="empty"
                style={{ width: "auto", height: "auto" }}
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 600px"
              />
              
              <div className="text-center lg:text-left space-y-8">
                <div>
                  <h2 className="text-3xl md:text-4xl font-black mb-6 leading-tight">
                    <span className="block text-white">¿Listo para acceder a</span>
                    <span className="block bg-gradient-to-r from-emerald-300 to-emerald-200 bg-clip-text text-transparent">
                      precios mayoristas?
                    </span>
                  </h2>
                  <p className="text-lg text-emerald-100 leading-relaxed max-w-xl">
                    Únete a más de 500 empresas líderes que confían en ECOFOR para sus insumos profesionales. 
                    El registro es completamente gratuito y la validación toma menos de 30 minutos.
                  </p>
                </div>
                
                <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                  <Link href="/auth/registro">
                    <Button 
                      size="lg" 
                      className="bg-white text-emerald-700 hover:bg-emerald-50 hover:scale-105 transition-all duration-300 font-bold px-8 py-4 text-lg shadow-2xl border-2 border-white hover:shadow-3xl group gpu-accelerated"
                    >
                      <Building className="mr-3 h-5 w-5 group-hover:animate-bounce" />
                      Registrar mi Empresa
                    </Button>
                  </Link>
                  <Link href="/catalogo">
                    <Button 
                      size="lg" 
                      className="bg-gradient-to-r from-emerald-600 to-emerald-700 text-white hover:from-emerald-700 hover:to-emerald-800 hover:scale-105 transition-all duration-300 font-bold px-8 py-4 text-lg shadow-2xl border-2 border-emerald-500 hover:shadow-3xl group gpu-accelerated"
                      onClick={() => {
                        sessionStorage.setItem('cameFromHome', 'true')
                      }}
                    >
                      Explorar Catálogo
                      <ArrowRight className="ml-4 h-6 w-6 group-hover:translate-x-2 transition-transform" />
                    </Button>
                  </Link>
                </div>
                
                <div className="flex flex-wrap justify-center lg:justify-start gap-8 text-emerald-100">
                  <div className="flex items-center space-x-3 group">
                    <div className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center group-hover:bg-white/20 transition-colors">
                      <CheckCircle className="h-5 w-5 text-emerald-300" />
                    </div>
                    <span className="font-semibold">Sin costo de registro</span>
                  </div>
                  <div className="flex items-center space-x-3 group">
                    <div className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center group-hover:bg-white/20 transition-colors">
                      <Zap className="h-5 w-5 text-yellow-300" />
                    </div>
                    <span className="font-semibold">Validación en 30 min</span>
                  </div>
                  <div className="flex items-center space-x-3 group">
                    <div className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center group-hover:bg-white/20 transition-colors">
                      <Eye className="h-5 w-5 text-blue-300" />
                    </div>
                    <span className="font-semibold">Acceso inmediato</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

      {/* Footer Premium - Optimizado con mejores prácticas */}
      <footer className="bg-gray-900 text-white relative overflow-hidden border-t border-gray-800">
        <div className="absolute inset-0 bg-gradient-to-r from-emerald-900/10 via-transparent to-blue-900/10"></div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Sección principal del footer */}
          <div className="py-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">
              {/* Sección de la empresa */}
              <div className="md:col-span-2 lg:col-span-2 space-y-4">
                <div className="flex items-center group">
                  <div className="relative">
                    <div className="absolute -inset-2 bg-gradient-to-r from-emerald-500 to-emerald-600 rounded-xl opacity-0 group-hover:opacity-20 transition-opacity duration-300"></div>
                    <Image
                      src="/images/logo-ecofor.png"
                      alt="ECOFOR Market"
                      width={120}
                      height={50}
                      className="relative brightness-0 invert group-hover:scale-105 transition-transform duration-300"
                      loading="lazy"
                      placeholder="empty"
                      style={{ width: "auto", height: "auto" }}
                      sizes="120px"
                    />
                  </div>
                </div>
                
                <div className="space-y-3">
                  <p className="text-gray-300 text-sm leading-relaxed max-w-lg">
                    Más de 15 años siendo líderes en abastecimiento empresarial en la región del Bío-Bío 
                    con productos de aseo, papelería y EPP de la más alta calidad certificada.
                  </p>
                  
                  <div className="flex items-center space-x-3 text-gray-300 group hover:text-emerald-400 transition-colors">
                    <div className="w-8 h-8 bg-emerald-500/20 rounded-xl flex items-center justify-center group-hover:bg-emerald-500/30 transition-colors flex-shrink-0">
                      <MapPin className="h-4 w-4 text-emerald-400" />
                    </div>
                    <span className="font-medium text-sm">Región del Bío-Bío, Chile</span>
                  </div>
                </div>
              </div>

              {/* Sección de enlaces principales */}
              <div className="space-y-4">
                <div className="border-l-4 border-emerald-500 pl-3">
                  <h3 className="text-lg font-bold text-white mb-4">Enlaces Principales</h3>
                </div>
                <nav className="space-y-2">
                  <Link href="/catalogo" className="text-gray-300 hover:text-emerald-400 transition-all duration-300 flex items-center space-x-2 group py-1 px-2 rounded hover:bg-white/5">
                    <ArrowRight className="h-3 w-3 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all duration-300 flex-shrink-0" />
                    <span className="font-medium text-sm">Catálogo de Productos</span>
                  </Link>
                  <Link href="/auth/registro" className="text-gray-300 hover:text-emerald-400 transition-all duration-300 flex items-center space-x-2 group py-1 px-2 rounded hover:bg-white/5">
                    <ArrowRight className="h-3 w-3 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all duration-300 flex-shrink-0" />
                    <span className="font-medium text-sm">Registro Empresarial</span>
                  </Link>
                  <Link href="/auth/login" className="text-gray-300 hover:text-emerald-400 transition-all duration-300 flex items-center space-x-2 group py-1 px-2 rounded hover:bg-white/5">
                    <ArrowRight className="h-3 w-3 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all duration-300 flex-shrink-0" />
                    <span className="font-medium text-sm">Iniciar Sesión</span>
                  </Link>
                  <a href="#" className="text-gray-300 hover:text-emerald-400 transition-all duration-300 flex items-center space-x-2 group py-1 px-2 rounded hover:bg-white/5">
                    <ArrowRight className="h-3 w-3 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all duration-300 flex-shrink-0" />
                    <span className="font-medium text-sm">Términos y Condiciones</span>
                  </a>
                </nav>
              </div>

              {/* Sección de contactos */}
              <div className="space-y-4">
                <div className="border-l-4 border-blue-500 pl-3">
                  <h3 className="text-lg font-bold text-white mb-4">Contactos</h3>
                </div>
                <div className="space-y-3">
                  <div className="flex items-start space-x-3 group p-3 rounded-lg hover:bg-white/5 transition-all duration-300">
                    <div className="w-8 h-8 bg-emerald-500/20 rounded-lg flex items-center justify-center group-hover:bg-emerald-500/30 transition-colors flex-shrink-0">
                      <Phone className="h-4 w-4 text-emerald-400" />
                    </div>
                    <div className="flex-1">
                      <div className="text-white font-semibold text-sm">+56 41 234 5678</div>
                      <div className="text-gray-400 text-xs mt-1">Lunes a Viernes 8:00 - 18:00</div>
                    </div>
                  </div>
                  
                  <div className="flex items-start space-x-3 group p-3 rounded-lg hover:bg-white/5 transition-all duration-300">
                    <div className="w-8 h-8 bg-blue-500/20 rounded-lg flex items-center justify-center group-hover:bg-blue-500/30 transition-colors flex-shrink-0">
                      <Mail className="h-4 w-4 text-blue-400" />
                    </div>
                    <div className="flex-1">
                      <div className="text-white font-semibold text-sm">ventas@ecofor.cl</div>
                      <div className="text-gray-400 text-xs mt-1">Respuesta garantizada en 24 horas</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Sección de cobertura de entrega */}
              <div className="space-y-4">
                <div className="border-l-4 border-purple-500 pl-3">
                  <h3 className="text-lg font-bold text-white mb-4 flex items-center">
                    <Truck className="h-4 w-4 mr-2 text-purple-400" />
                    Cobertura de Entrega
                  </h3>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center space-x-3 p-2 rounded hover:bg-white/5 transition-all duration-300">
                    <div className="w-2 h-2 bg-emerald-400 rounded-full flex-shrink-0"></div>
                    <span className="text-gray-300 font-medium text-sm">Gran Concepción (entrega gratuita)</span>
                  </div>
                  <div className="flex items-center space-x-3 p-2 rounded hover:bg-white/5 transition-all duration-300">
                    <div className="w-2 h-2 bg-blue-400 rounded-full flex-shrink-0"></div>
                    <span className="text-gray-300 font-medium text-sm">Chillán, Los Ángeles, Temuco</span>
                  </div>
                  <div className="flex items-center space-x-3 p-2 rounded hover:bg-white/5 transition-all duration-300">
                    <div className="w-2 h-2 bg-purple-400 rounded-full flex-shrink-0"></div>
                    <span className="text-gray-300 font-medium text-sm">Nacional vía FedEx Express</span>
                  </div>
                </div>
              </div>
          </div>

          </div>
          
          {/* Sección inferior del footer */}
          <div className="border-t border-gray-700/50 py-4">
            <div className="flex flex-col lg:flex-row justify-between items-center space-y-2 lg:space-y-0">
              <div className="text-gray-400 text-xs">
                © 2025 ECOFOR Market. Todos los derechos reservados.
              </div>
              <div className="flex items-center space-x-4 text-xs text-gray-400">
                <span className="flex items-center space-x-1">
                  <Shield className="h-3 w-3 text-emerald-400" />
                  <span>RUT: 76.XXX.XXX-X</span>
                </span>
                <span className="hidden sm:inline">|</span>
                <span>Giro: Comercio al por mayor especializado</span>
              </div>
            </div>
          </div>
        </div>
      </footer>
      </HydrationSafe>
    </HydrationBoundary>
  )
}