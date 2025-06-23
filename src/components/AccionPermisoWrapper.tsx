'use client'

import React from 'react'
import { usePermissions } from '@/hooks/usePermissions'

interface PermissionWrapperProps {
    children: React.ReactNode
    accionId?: number
    accionName?: string
    submoduloId?: number
    submoduloName?: string
    fallback?: React.ReactNode
    showIfNoPermission?: boolean
}

const AccionPermisoWrapper: React.FC<PermissionWrapperProps> = ({
    children,
    accionId,
    accionName,
    submoduloId,
    submoduloName,
    fallback = null,
    showIfNoPermission = false
}) => {
    const { hasPermission, hasPermissionByName, hasPermissionBySubmodulo, hasPermissionBySubmoduloName } = usePermissions()

    const hasAccess = (): boolean => {
        // Si no se especifica ningún permiso, mostrar por defecto
        if (!accionId && !accionName && !submoduloId && !submoduloName) {
            return true
        }

        // Verificar por ID de acción
        if (accionId !== undefined) {
            return hasPermission(accionId)
        }

        // Verificar por nombre de acción
        if (accionName) {
            return hasPermissionByName(accionName)
        }

        // Verificar por submodulo y acción
        if (submoduloId !== undefined && accionId !== undefined) {
            return hasPermissionBySubmodulo(submoduloId, accionId)
        }

        if (submoduloName && accionName) {
            return hasPermissionBySubmoduloName(submoduloName, accionName)
        }

        // Si solo se especifica submodulo, verificar si tiene alguna acción
        if (submoduloId !== undefined) {
            // Por ahora, si se especifica solo submodulo, asumimos que tiene acceso
            return true
        }

        if (submoduloName) {
            // Por ahora, si se especifica solo submodulo, asumimos que tiene acceso
            return true
        }

        return false
    }

    const shouldShow = hasAccess()

    if (showIfNoPermission) {
        return shouldShow ? fallback : <>{children}</>
    }

    return shouldShow ? <>{children}</> : <>{fallback}</>
}

export default AccionPermisoWrapper 
