'use client'

import React from 'react'
import { usePermissions } from '@/hooks/usePermissions'

interface MenuOption {
    text: string
    icon?: string
    linkProps?: any
    menuItemProps?: any
    accionId?: number
    accionName?: string
    submoduloId?: number
    submoduloName?: string
}

const PermisosAcciones: React.FC<{
    options: MenuOption[]
    children: (filteredOptions: MenuOption[]) => React.ReactNode
    submoduloId?: number
    submoduloName?: string
}> = ({
    options,
    children,
    submoduloId,
    submoduloName
}) => {
        const {
            hasPermission,
            hasPermissionByName,
            hasPermissionBySubmodulo,
            hasPermissionBySubmoduloName,
            isLoaded,
            hasPermissionsConfig
        } = usePermissions()

        const filterOptions = (): MenuOption[] => {
            // Si no hay config de permisos o no se ha cargado, mostrar todo.
            if (!isLoaded || !hasPermissionsConfig) {
                return options
            }

            return options.filter((option: MenuOption) => {
                // Si no tiene información de permisos, mostrar por defecto
                if (!option.accionId && !option.accionName) {
                    return true
                }

                // Verificar por ID de acción
                if (option.accionId !== undefined) {
                    if (submoduloId !== undefined) {
                        return hasPermissionBySubmodulo(submoduloId, option.accionId)
                    }

                    return hasPermission(option.accionId)
                }

                // Verificar por nombre de acción
                if (option.accionName) {
                    if (submoduloName) {
                        return hasPermissionBySubmoduloName(submoduloName, option.accionName)
                    }

                    return hasPermissionByName(option.accionName)
                }

                return false
            })
        }

        const filteredOptions = filterOptions()

        return <>{children(filteredOptions)}</>
    }

export default PermisosAcciones 
