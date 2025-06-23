'use client'

import React from 'react'
import { usePermissions } from '@/hooks/usePermissions'

interface PermissionWrapperProps {

    /** Elementos hijos a renderizar si el usuario tiene permiso */
    children: React.ReactNode

    /** ID de la acción a verificar */
    accionId?: number

    /** Nombre de la acción a verificar */
    accionName?: string

    /** ID del submódulo para verificar la acción */
    submoduloId?: number

    /** Nombre del submódulo para verificar la acción */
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
    // Hook personalizado para verificar permisos
    const { hasPermission, hasPermissionByName, hasPermissionBySubmodulo, hasPermissionBySubmoduloName } = usePermissions()

    /**
     * Determina si el usuario tiene acceso según los props proporcionados.
     */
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

        // Verificar por submódulo y acción (por ID)
        if (submoduloId !== undefined && accionId !== undefined) {
            return hasPermissionBySubmodulo(submoduloId, accionId)
        }

        // Verificar por submódulo y acción (por nombre)
        if (submoduloName && accionName) {
            return hasPermissionBySubmoduloName(submoduloName, accionName)
        }

        // Si solo se especifica submódulo, se asume acceso permitido
        if (submoduloId !== undefined) {
            return true
        }

        if (submoduloName) {
            return true
        }

        return false
    }

    const mostrar = hasAccess()

    // Si noPermission es true, invierte la lógica: muestra hijos solo si NO tiene permiso
    if (noPermission) {
        return mostrar ? defaultChildren : <>{children}</>
    }

    // Por defecto, muestra hijos si tiene permiso, si no muestra el fallback
    return mostrar ? <>{children}</> : <>{defaultChildren}</>
}

export default AccionPermisoWrapper 
