'use client'

import React from 'react'
import { usePermissions } from '@/hooks/usePermissions'

interface PermissionWrapperProps {

    /** Elementos hijos a renderizar si el usuario tiene permiso */
    children: React.ReactNode

    /** ID de la accion a verificar */
    accionId?: number

    /** Nombre de la accion a verificar */
    accionName?: string

    /** ID del submodulo para verificar la accion */
    submoduloId?: number

    /** Nombre del submodulo para verificar la accion */
    submoduloName?: string

    /** Elemento a mostrar si no tiene permiso (por defecto: null) */
    defaultChildren?: React.ReactNode

    /** Si es true, muestra los hijos solo si NO tiene permiso */
    noPermission?: boolean
}

/**
 * Componente funcional para control de permisos sobre acciones.
 */
const AccionPermisoWrapper: React.FC<PermissionWrapperProps> = ({
    children,
    accionId,
    accionName,
    submoduloId,
    submoduloName,
    defaultChildren = null,
    noPermission = false
}) => {
    const { hasPermission, hasPermissionByName, hasPermissionBySubmodulo, hasPermissionBySubmoduloName } = usePermissions()

    const hasAccess = (): boolean => {
        if (!accionId && !accionName && !submoduloId && !submoduloName) {
            return true
        }

        if (submoduloId !== undefined && accionId !== undefined) {
            return hasPermissionBySubmodulo(submoduloId, accionId)
        }

        if (submoduloName && accionName) {
            return hasPermissionBySubmoduloName(submoduloName, accionName)
        }

        if (accionId !== undefined) {
            return hasPermission(accionId)
        }

        if (accionName) {
            return hasPermissionByName(accionName)
        }

        if (submoduloId !== undefined) {
            return true
        }

        if (submoduloName) {
            return true
        }

        return false
    }

    const mostrar = hasAccess()

    if (noPermission) {
        return mostrar ? defaultChildren : <>{children}</>
    }

    return mostrar ? <>{children}</> : <>{defaultChildren}</>
}

export default AccionPermisoWrapper
