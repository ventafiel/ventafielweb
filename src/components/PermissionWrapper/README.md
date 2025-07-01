# Sistema de Permisos

Este sistema permite controlar el acceso a acciones y módulos basado en los permisos del usuario almacenados en localStorage.

## Componentes Principales

### 1. PermissionWrapper

Componente que envuelve elementos y los muestra/oculta basado en permisos.

### 2. PermissionFilter

Componente que filtra opciones de menú basado en permisos.

### 3. usePermissions Hook

Hook personalizado que proporciona funciones para verificar permisos.

## Uso Básico

### PermissionWrapper

```tsx
import PermissionWrapper from '@/components/PermissionWrapper'
import { ACTION_IDS, ACTION_NAMES } from '@/const/actionIds'

// Verificar por ID de acción
<PermissionWrapper accionId={ACTION_IDS.AJUSTE_CXC}>
  <Button>Ajuste CxC</Button>
</PermissionWrapper>

// Verificar por nombre de acción
<PermissionWrapper accionName={ACTION_NAMES.AJUSTE_CXC}>
  <Button>Ajuste CxC</Button>
</PermissionWrapper>

// Verificar por submodulo y acción
<PermissionWrapper
  submoduloId={SUBMODULE_IDS.CLIENTES}
  accionId={ACTION_IDS.AJUSTE_CXC}
>
  <Button>Ajuste CxC</Button>
</PermissionWrapper>

// Con fallback
<PermissionWrapper
  accionId={ACTION_IDS.AJUSTE_CXC}
  fallback={<div>No tienes permisos para esta acción</div>}
>
  <Button>Ajuste CxC</Button>
</PermissionWrapper>
```

### PermissionFilter

```tsx
import PermisosAcciones from '@/components/PermisosAcciones'
import { ACTION_IDS } from '@/const/actionIds'

const menuOptions = [
  {
    text: 'Detalle Cliente',
    icon: 'tabler-calendar',
    accionId: ACTION_IDS.DETALLE_CLIENTE
  },
  {
    text: 'Editar',
    icon: 'tabler-edit',
    accionId: ACTION_IDS.EDITAR_CLIENTE
  },
  {
    text: 'Ajuste CxC',
    icon: 'tabler-arrows-down-up',
    accionId: ACTION_IDS.AJUSTE_CXC
  }
]

<PermisosAcciones options={menuOptions}>
  {(filteredOptions) => (
    <OptionMenu
      options={filteredOptions}
      // ... otras props
    />
  )}
</PermisosAcciones>
```

### usePermissions Hook

```tsx
import { usePermissions } from '@/hooks/usePermissions'
import { ACTION_IDS } from '@/const/actionIds'

const MyComponent = () => {
  const { hasPermission, hasPermissionByName, hasPermissionBySubmodulo, refreshPermissions } = usePermissions()

  const canEdit = hasPermission(ACTION_IDS.EDITAR_CLIENTE)
  const canAdjustCxC = hasPermissionByName('Ajuste Cuenta por Cobrar')

  return (
    <div>
      {canEdit && <Button>Editar</Button>}
      {canAdjustCxC && <Button>Ajuste CxC</Button>}
    </div>
  )
}
```

## Implementación en ClientsTable

Para implementar en el archivo actual `ClientsTable.tsx`:

```tsx
import AccionPermisoWrapper from '@/components/AccionPermisoWrapper'
import PermisosAcciones from '@/components/PermisosAcciones'
import { ACTION_IDS, ACTION_NAMES } from '@/const/actionIds'

// En las opciones del menú:
const menuOptions = [
  {
    text: ' Detalle Cliente',
    icon: 'tabler-calendar text-[22px]',
    accionId: ACTION_IDS.DETALLE_CLIENTE,
    linkProps: {
      className: 'flex items-center is-full plb-2 pli-4 gap-2 text-textSecondary'
    },
    menuItemProps: {
      disabled: false,
      onClick: () => { /* ... */ }
    }
  },
  {
    text: ' Editar',
    icon: 'tabler-edit text-[22px]',
    accionId: ACTION_IDS.EDITAR_CLIENTE,
    linkProps: {
      className: 'flex items-center is-full plb-2 pli-4 gap-2 text-textSecondary'
    },
    menuItemProps: {
      disabled: false,
      onClick: () => { /* ... */ }
    }
  },
  {
    text: ' Ajuste Cuenta por Cobrar',
    icon: 'tabler-arrows-down-up text-[22px]',
    accionId: ACTION_IDS.AJUSTE_CXC,
    linkProps: {
      className: 'flex items-center is-full plb-2 pli-4 gap-2 text-textSecondary'
    },
    menuItemProps: {
      disabled: false,
      onClick: () => { /* ... */ }
    }
  }
]

// En el JSX:
<PermisosAcciones options={menuOptions}>
  {(filteredOptions) => (
    <OptionMenu
      iconClassName='text-[22px] text-textSecondary'
      options={filteredOptions}
    />
  )}
</PermisosAcciones>

// Para botones individuales:
<PermisosAcciones accionId={ACTION_IDS.CREAR_CLIENTE}>
  <Button onClick={() => setCreate(true)}>
    Crear Cliente
  </Button>
</PermisosAcciones>
```

## Estructura de Datos Esperada

El sistema espera que en localStorage bajo la clave 'Values' exista:

```json
{
  "modulos": [
    {
      "moduloid": 1,
      "nombre": "Módulo Principal",
      "link": "/main",
      "submodulos": [
        {
          "submoduloid": 149,
          "nombre": "Tutorials",
          "link": "/Referred/Tutorials",
          "tipoUsuario": null,
          "accionesDtos": [
            {
              "accionid": 66,
              "accesoid": 1,
              "nombre": "Recarga Balance",
              "link": null
            }
          ]
        }
      ]
    }
  ]
}
```

O en formato `opcionesdto`:

```json
{
  "opcionesdto": [
    {
      "submoduloid": 149,
      "nombre": "Tutorials",
      "link": "/Referred/Tutorials",
      "tipoUsuario": null,
      "accionesDtos": [
        {
          "accionid": 66,
          "accesoid": 1,
          "nombre": "Recarga Balance",
          "link": null
        }
      ]
    }
  ]
}
```
