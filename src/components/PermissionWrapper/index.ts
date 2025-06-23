// Exportar componentes principales
export { default as AccionPermisoWrapper } from '../AccionPermisoWrapper'
export { default as PermisosAcciones } from '../PermisosAcciones'

// Exportar hook
export { usePermissions } from '@/hooks/usePermissions'

// Exportar tipos
export type { AccionDto, Submodulo, Modulo, PermissionsState } from '@/types/PermissionsTypes'

// Exportar constantes
export { ACTION_IDS, ACTION_NAMES, SUBMODULE_IDS, SUBMODULE_NAMES } from '@/const/actionIds'

// Exportar store
export { usePermisosRolesStore } from '@/store/PermisosRolesStore'
