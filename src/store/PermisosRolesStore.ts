import { create } from 'zustand'
import type { PermissionsState, Modulo, AccionDto } from '@/types/PermissionsTypes'

/**
 * Zustand store para la gestión de permisos en la aplicación.
 * Provee métodos para establecer módulos y acciones, así como utilidades para verificar permisos.
 *
 * @author [Rosmel]
 * @version 1.0
 * @since 2025-06-20
 */
export const usePermisosRolesStore = create<PermissionsState>((set, get) => ({
  /**
   * Lista de módulos cargados en el sistema de permisos.
   */
  modulos: [],

  /**
   * Lista plana de todas las acciones disponibles, extraídas de los submódulos.
   */
  acciones: [],

  /**
   * Indica si los permisos han sido cargados.
   */
  isLoaded: false,

  /**
   * Indica si existe una configuración de permisos válida.
   */
  hasPermissionsConfig: false,

  /**
   * Establece los módulos y extrae todas las acciones de los submódulos.
   * @param modulos Lista de módulos a establecer.
   */
  setModulos: (modulos: Modulo[]) => {
    const todasLasAcciones: AccionDto[] = []

    modulos.forEach(modulo => {
      if (modulo.submodulos) {
        modulo.submodulos.forEach(submodulo => {
          if (submodulo.accionesDtos) {
            submodulo.accionesDtos.forEach(accion => {
              // Se agrega el submoduloid a cada acción para facilitar búsquedas posteriores
              todasLasAcciones.push({ ...accion, submoduloid: submodulo.submoduloid })
            })
          }
        })
      }
    })

    set({
      modulos,
      acciones: todasLasAcciones,
      isLoaded: true,
      hasPermissionsConfig: true
    })
  },

  /**
   * Establece la lista de acciones directamente.
   * @param acciones Lista de acciones a establecer.
   */
  setAcciones: (acciones: AccionDto[]) => {
    set({ acciones })
  },

  /**
   * Establece el estado de configuración de permisos.
   * @param hasConfig Indica si hay configuración de permisos.
   */
  setHasPermissionsConfig: (hasConfig: boolean) => {
    set({ hasPermissionsConfig: hasConfig, isLoaded: true })
  },

  /**
   * Verifica si el usuario tiene permiso para una acción por su ID.
   * @param accionId ID de la acción.
   * @returns true si tiene permiso, false en caso contrario.
   */
  hasPermission: (accionId: number): boolean => {
    const { acciones } = get()

    return acciones.some(accion => accion.accionid === accionId)
  },

  /**
   * Verifica si el usuario tiene permiso para una acción por su nombre.
   * @param accionName Nombre de la acción.
   * @returns true si tiene permiso, false en caso contrario.
   */
  hasPermissionByName: (accionName: string): boolean => {
    const { acciones } = get()

    return acciones.some(accion => accion.nombre.toLowerCase() === accionName.toLowerCase())
  },

  /**
   * Verifica si el usuario tiene permiso para una acción específica dentro de un submódulo.
   * @param submoduloId ID del submódulo.
   * @param accionId ID de la acción.
   * @returns true si tiene permiso, false en caso contrario.
   */
  hasPermissionBySubmodulo: (submoduloId: number, accionId: number): boolean => {
    const { acciones } = get()

    return acciones.some(accion => accion.submoduloid === submoduloId && accion.accionid === accionId)
  },

  /**
   * Verifica si el usuario tiene permiso para una acción específica dentro de un submódulo, usando nombres.
   * @param submoduloName Nombre del submódulo.
   * @param accionName Nombre de la acción.
   * @returns true si tiene permiso, false en caso contrario.
   */
  hasPermissionBySubmoduloName: (submoduloName: string, accionName: string): boolean => {
    const { modulos } = get()

    // Buscar submódulos cuyo nombre coincida (ignorando mayúsculas/minúsculas)
    const submodulosCoincidentes = modulos
      .flatMap(modulo => modulo.submodulos || [])
      .filter(sub => sub.nombre.toLowerCase() === submoduloName.toLowerCase())

    if (submodulosCoincidentes.length === 0) {
      return false
    }

    // Verificar si alguna acción dentro de los submódulos coincide con el nombre de la acción
    return submodulosCoincidentes.some(sub =>
      (sub.accionesDtos || []).some(accion => accion.nombre.toLowerCase() === accionName.toLowerCase())
    )
  },

  /**
   * Obtiene todas las acciones asociadas a un submódulo por su ID.
   * @param submoduloId ID del submódulo.
   * @returns Array de acciones.
   */
  getAccionesBySubmodulo: (submoduloId: number): AccionDto[] => {
    const { acciones } = get()

    return acciones.filter(accion => accion.submoduloid === submoduloId)
  },

  /**
   * Obtiene todas las acciones cuyo nombre coincide con el nombre de un submódulo.
   * Nota: Esto busca por nombre de acción, no por submódulo.
   * @param submoduloName Nombre del submódulo (realmente busca por nombre de acción).
   * @returns Array de acciones.
   */
  getAccionesBySubmoduloName: (submoduloName: string): AccionDto[] => {
    const { acciones } = get()

    return acciones.filter(accion => accion.nombre.toLowerCase() === submoduloName.toLowerCase())
  }
}))
