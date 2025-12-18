"use client"

import { useEffect } from "react"
import { Button } from "@/components/ui"
import { User, Building, X, Calendar, Mail, Phone, MapPin, Briefcase, Shield, Clock, CheckCircle } from "lucide-react"

interface PendingUser {
    id: string
    name: string
    email: string
    rut: string
    phone: string
    type: "NATURAL" | "EMPRESA"
    company?: string
    businessType?: string
    billingAddress?: string
    shippingAddress?: string
    createdAt: string
}

interface UserDetailModalProps {
    user: PendingUser
    isOpen: boolean
    onClose: () => void
    onApprove: (userId: string) => void
    onReject: (userId: string) => void
    isProcessing: boolean
}

export default function UserDetailModal({ user, isOpen, onClose, onApprove, onReject, isProcessing }: UserDetailModalProps) {
    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('es-CL', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        })
    }

    // Bloquear scroll cuando el modal esté abierto
    useEffect(() => {
        if (!isOpen) return

        document.body.style.overflow = 'hidden'
        return () => {
            document.body.style.overflow = 'unset'
        }
    }, [isOpen])

    if (!isOpen) return null

    return (
        <div className="fixed inset-0 bg-white bg-opacity-80 backdrop-blur-md flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-3xl max-w-4xl w-full max-h-[95vh] overflow-y-auto shadow-2xl border border-gray-200">

                {/* Header del modal premium */}
                <div className="sticky top-0 z-50 bg-gradient-to-r from-emerald-600 to-teal-600 px-8 py-8 rounded-t-3xl">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-6">
                            <div className="w-20 h-20 rounded-full bg-gray-300 flex items-center justify-center shadow-lg relative overflow-hidden">
                                <div className="w-full h-full bg-gray-400 rounded-full flex items-center justify-center relative">
                                    <div className="w-7 h-7 bg-white rounded-full absolute top-3"></div>
                                    <div className="w-12 h-8 bg-white rounded-t-full absolute bottom-0 left-1/2 transform -translate-x-1/2"></div>
                                </div>
                            </div>

                            <div className="text-white">
                                <h2 className="text-3xl font-bold mb-3">{user.name}</h2>
                                <div className="flex items-center space-x-4">
                                    <div className="flex items-center space-x-2">
                                        <Clock className="h-4 w-4" />
                                        <span className="text-base font-medium">Pendiente de validación</span>
                                    </div>
                                    <div className="h-5 w-px bg-white bg-opacity-40"></div>
                                    <span className="text-base font-medium">
                                        {user.type === "EMPRESA" ? "Empresa" : "Persona Natural"}
                                    </span>
                                    <div className="h-5 w-px bg-white bg-opacity-40"></div>
                                    <span className="text-base font-medium">Nuevo registro</span>
                                </div>
                            </div>
                        </div>

                        <Button
                            variant="ghost"
                            onClick={onClose}
                            className="text-white hover:bg-white hover:bg-opacity-20 rounded-xl p-3 transition-all duration-200 shadow-md hover:shadow-lg"
                        >
                            <X className="h-6 w-6" />
                        </Button>
                    </div>
                </div>

                <div className="p-8 space-y-8">
                    {/* Información personal elegante */}
                    <div className="bg-gradient-to-br from-blue-50 to-indigo-100 rounded-2xl p-8 border border-blue-200">
                        <div className="flex items-center space-x-3 mb-6">
                            <div className="w-10 h-10 bg-blue-500 rounded-xl flex items-center justify-center">
                                <User className="h-6 w-6 text-white" />
                            </div>
                            <h3 className="text-2xl font-bold text-blue-900">Información Personal</h3>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="bg-white p-6 rounded-xl shadow-sm border border-blue-100">
                                <div className="flex items-center space-x-4">
                                    <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                                        <Mail className="h-6 w-6 text-blue-600" />
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-gray-500 mb-1">Email</p>
                                        <p className="text-base font-semibold text-gray-900">{user.email}</p>
                                    </div>
                                </div>
                            </div>

                            <div className="bg-white p-6 rounded-xl shadow-sm border border-green-100">
                                <div className="flex items-center space-x-4">
                                    <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                                        <Phone className="h-6 w-6 text-green-600" />
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-gray-500 mb-1">Teléfono</p>
                                        <p className="text-base font-semibold text-gray-900">{user.phone}</p>
                                    </div>
                                </div>
                            </div>

                            <div className="bg-white p-6 rounded-xl shadow-sm border border-purple-100">
                                <div className="flex items-center space-x-4">
                                    <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                                        <User className="h-6 w-6 text-purple-600" />
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-gray-500 mb-1">RUT</p>
                                        <p className="text-base font-semibold text-gray-900">{user.rut}</p>
                                    </div>
                                </div>
                            </div>

                            <div className="bg-white p-6 rounded-xl shadow-sm border border-orange-100">
                                <div className="flex items-center space-x-4">
                                    <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center">
                                        <Calendar className="h-6 w-6 text-orange-600" />
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-gray-500 mb-1">Fecha de registro</p>
                                        <p className="text-base font-semibold text-gray-900">{formatDate(user.createdAt)}</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Información empresarial */}
                    {user.type === "EMPRESA" && (
                        <div className="bg-gradient-to-br from-emerald-50 to-teal-100 rounded-2xl p-8 border border-emerald-200">
                            <div className="flex items-center space-x-3 mb-6">
                                <div className="w-10 h-10 bg-emerald-500 rounded-xl flex items-center justify-center">
                                    <Building className="h-6 w-6 text-white" />
                                </div>
                                <h3 className="text-2xl font-bold text-emerald-900">Información Empresarial</h3>
                            </div>

                            <div className="grid grid-cols-1 gap-6">
                                <div className="bg-white p-6 rounded-xl shadow-sm border border-emerald-100">
                                    <div className="flex items-center space-x-4">
                                        <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center">
                                            <Building className="h-6 w-6 text-emerald-600" />
                                        </div>
                                        <div>
                                            <p className="text-sm font-medium text-gray-500 mb-1">Razón Social</p>
                                            <p className="text-base font-semibold text-gray-900">{user.company}</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="bg-white p-6 rounded-xl shadow-sm border border-blue-100">
                                    <div className="flex items-center space-x-4">
                                        <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                                            <Briefcase className="h-6 w-6 text-blue-600" />
                                        </div>
                                        <div>
                                            <p className="text-sm font-medium text-gray-500 mb-1">Giro Comercial</p>
                                            <p className="text-base font-semibold text-gray-900">{user.businessType}</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="bg-white p-6 rounded-xl shadow-sm border border-red-100">
                                    <div className="flex items-start space-x-4">
                                        <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center">
                                            <MapPin className="h-6 w-6 text-red-600" />
                                        </div>
                                        <div>
                                            <p className="text-sm font-medium text-gray-500 mb-1">Dirección de Facturación</p>
                                            <p className="text-base font-semibold text-gray-900">{user.billingAddress}</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="bg-white p-6 rounded-xl shadow-sm border border-yellow-100">
                                    <div className="flex items-start space-x-4">
                                        <div className="w-12 h-12 bg-yellow-100 rounded-xl flex items-center justify-center">
                                            <MapPin className="h-6 w-6 text-yellow-600" />
                                        </div>
                                        <div>
                                            <p className="text-sm font-medium text-gray-500 mb-1">Dirección de Despacho</p>
                                            <p className="text-base font-semibold text-gray-900">{user.shippingAddress}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Botones de acción premium */}
                    <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl p-8 border border-gray-200">
                        <div className="flex items-center space-x-3 mb-6">
                            <div className="w-10 h-10 bg-gray-500 rounded-xl flex items-center justify-center">
                                <Shield className="h-6 w-6 text-white" />
                            </div>
                            <h3 className="text-2xl font-bold text-gray-900">Decisión de Validación</h3>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <Button
                                onClick={() => onApprove(user.id)}
                                disabled={isProcessing}
                                className="h-16 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white font-bold text-lg rounded-2xl shadow-lg hover:shadow-xl transition-all duration-200"
                            >
                                <CheckCircle className="h-6 w-6 mr-3" />
                                Aprobar Usuario
                            </Button>
                            <Button
                                onClick={() => onReject(user.id)}
                                disabled={isProcessing}
                                className="h-16 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white font-bold text-lg rounded-2xl shadow-lg hover:shadow-xl transition-all duration-200"
                            >
                                <X className="h-6 w-6 mr-3" />
                                Rechazar Solicitud
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
