import { useEffect } from 'react'
import { usePermisosRolesStore } from '@/store/PermisosRolesStore'
import type { Modulo } from '@/types/PermissionsTypes'

export const usePermissions = () => {
  const {
    modulos,
    acciones,
    isLoaded,
    hasPermissionsConfig,
    setModulos,
    setHasPermissionsConfig,
    hasPermission,
    hasPermissionByName,
    hasPermissionBySubmodulo,
    hasPermissionBySubmoduloName,
    getAccionesBySubmodulo,
    getAccionesBySubmoduloName
  } = usePermisosRolesStore()

  // Inicializar permisos desde localStorage al cargar el hook
  useEffect(() => {
    if (!isLoaded) {
      initializePermissions()
    }
  }, [isLoaded])

  const initializePermissions = () => {
    try {
      const values = localStorage.getItem('Values')
      let hasPermiso = false

      if (values) {
        const parsedValues = JSON.parse(values)
        let modulesToStore: Modulo[] = []

        // Detectar la estructura de los datos
        // Caso 1: El objeto raíz tiene una propiedad `modulos`
        if (parsedValues.modulos && Array.isArray(parsedValues.modulos)) {
          modulesToStore = parsedValues.modulos
          hasPermiso = true
        }

        // Caso 2: El objeto raíz tiene una propiedad `opcionesdto`
        else if (parsedValues.opcionesdto && Array.isArray(parsedValues.opcionesdto)) {
          modulesToStore = convertOpcionesDtoToModulos(parsedValues.opcionesdto)
          hasPermiso = true
        }

        // Caso 3: El objeto raíz es directamente un array de módulos
        else if (Array.isArray(parsedValues)) {
          modulesToStore = parsedValues
          hasPermiso = true
        }

        if (hasPermiso) {
          // Normalizar la estructura: renombrar `opcionesDto` a `submodulos`
          const modulos = modulesToStore.map((mod: any) => {
            if (mod.opcionesDto && !mod.submodulos) {
              const { opcionesDto, ...rest } = mod

              return { ...rest, submodulos: opcionesDto }
            }

            return mod
          })

          setModulos(modulos)
        } else {
          setHasPermissionsConfig(false)
        }
      } else {
        setHasPermissionsConfig(false)
      }
    } catch (error) {
      console.error('Error:', error)
      setHasPermissionsConfig(false) // En caso de error, no hay config
    }
  }

  const convertOpcionesDtoToModulos = (opcionesdto: any[]): Modulo[] => {
    // Agrupar por módulo
    const modulosMap = new Map<number, Modulo>()

    opcionesdto.forEach(opcion => {
      const moduloId = opcion.moduloid || 1 // Default a 1 si no existe

      if (!modulosMap.has(moduloId)) {
        modulosMap.set(moduloId, {
          moduloid: moduloId,
          nombre: opcion.nombreModulo || 'Módulo',
          link: opcion.link || '',
          submodulos: []
        })
      }

      const modulo = modulosMap.get(moduloId)!

      // Agregar submodulo si no existe
      const submoduloExistente = modulo.submodulos.find(sub => sub.submoduloid === opcion.submoduloid)

      if (!submoduloExistente) {
        modulo.submodulos.push({
          submoduloid: opcion.submoduloid,
          nombre: opcion.nombre,
          link: opcion.link,
          tipoUsuario: opcion.tipoUsuario,
          accionesDtos: opcion.accionesDtos || []
        })
      } else {
        // Agregar acciones al submodulo existente
        if (opcion.accionesDtos) {
          submoduloExistente.accionesDtos.push(...opcion.accionesDtos)
        }
      }
    })

    return Array.from(modulosMap.values())
  }

  const refreshPermissions = () => {
    initializePermissions()
  }

  return {
    modulos,
    acciones,
    isLoaded,
    hasPermissionsConfig,
    hasPermission,
    hasPermissionByName,
    hasPermissionBySubmodulo,
    hasPermissionBySubmoduloName,
    getAccionesBySubmodulo,
    getAccionesBySubmoduloName,
    refreshPermissions
  }
}
