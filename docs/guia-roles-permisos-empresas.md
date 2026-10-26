# Guia Maestra Desde Cero: Roles, Permisos, Acciones, Empresas y Servicios CRM

## 0. Indice Navegable
Usa este indice para ir directo al tema que necesites:

1. Objetivo y alcance
2. Conceptos base para alguien con 0 experiencia
3. Modelo de datos (tablas de la imagen)
4. Como crear una accion nueva (SQL + codigo)
5. Flujo completo: crear rol y enviar permisos
6. Flujo completo: editar rol (como se envian cambios)
7. Flujo completo: traer permisos de un rol (carga en UI)
8. localStorage, sesion y refresco de permisos
9. Como se aplican permisos para mostrar/ocultar botones
10. Catalogo de IDs (`ACTION_IDS` y `SUBMODULE_IDS`)
11. Empresa vs configuracion de empresa (diferencia critica)
12. `empresa_servicio`: para que sirve y por que es clave
13. Stored procedures importantes (clasificados)
14. Checklist operativo de punta a punta
15. Errores comunes y solucion
16. Buenas practicas y estandares recomendados

## 1. Objetivo y alcance
Esta guia documenta, de forma detallada y facil de buscar, como funciona el ecosistema de:

- Creacion y mantenimiento de empresas.
- Asociacion de servicios/productos CRM a empresa.
- Creacion/edicion/eliminacion de roles.
- Registro y eliminacion de permisos por rol.
- Aplicacion de permisos en frontend (visibilidad y acciones de UI).
- Flujo de sesion (`localStorage`) y refresco de permisos.

Referencias principales del frontend (repositorio actual):

- `src/components/LoyaltyComponents/MiEmpresa/DialogConfigRoles.tsx`
- `src/components/LoyaltyComponents/MiEmpresa/TableRoles.tsx`
- `src/components/LoyaltyComponents/MiEmpresa/CreateNewUser.tsx`
- `src/libs/MiEmpresaApi/UserList.js`
- `src/hooks/usePermissions.ts`
- `src/store/PermisosRolesStore.ts`
- `src/components/AccionPermisoWrapper.tsx`
- `src/components/PermisosAcciones.tsx`
- `src/const/actionIds.ts`
- `src/components/MyCompanyComponets/FormCompany.tsx`
- `src/components/CRM/Clientes/DIalogCLientCreation.tsx`
- `src/libs/CRMApi/ClientesRequestApi.js`

## 2. Conceptos base (nivel 0)

### 2.1 Definiciones simples
- Empresa: organizacion que usa la plataforma.
- Usuario: persona que inicia sesion.
- Rol: conjunto de permisos reutilizable.
- Permiso: autorizacion concreta para ejecutar una accion.
- Modulo: area funcional grande.
- Submodulo: seccion interna de un modulo.
- Acceso: categoria base del permiso (Ver, Crear, Modificar, Exportar, Eliminar).
- Accion: operacion puntual asociada a un acceso (por ejemplo, `Crear notificacion`).

### 2.2 Regla mental del sistema
Usuario -> tiene rol -> rol tiene permisos -> permisos habilitan/bloquean botones y operaciones.

## 3. Modelo de datos (tablas de la imagen)

### 3.1 `modulo`
Tabla encargada de los modulos.

Campos clave:
- `moduloid` (PK)
- `nombre`
- `link`
- `tipoSesion`

Importancia:
- Es el nivel raiz de navegacion y permisos.
- Todo permiso siempre cuelga de un modulo.

### 3.2 `submodulo`
Tabla encargada de los submodulos.

Campos clave:
- `submoduloid` (PK)
- `moduloid` (FK -> `modulo.moduloid`)
- `nombre`
- `link`

Importancia:
- Segmenta el modulo en areas funcionales.
- Permite granularidad sin crear miles de modulos.

### 3.3 `acceso`
Tabla de definicion para los accesos base.

Campos clave:
- `accesoid` (PK)
- `nombre`

Mapa usado en proyecto:
- `1` -> Ver
- `2` -> Crear
- `3` -> Modificar
- `4` -> Exportar
- `6` -> Eliminar

Importancia:
- Estandariza "tipo" de permiso.
- La tabla `accion` se clasifica por este campo.

### 3.4 `accion`
Tabla que contiene acciones clasificadas por acceso.

Campos clave:
- `accionid` (PK)
- `accesoid` (FK)
- `nombre`
- `moduloid`
- `submoduloid`
- `tipoSesion`

Importancia:
- Es la unidad minima para controlar botones y features.
- `accionid` es lo que terminaras usando en `ACTION_IDS` y wrappers.

### 3.5 `rol_usuario`
Registro de los roles por cada usuario.

Campos clave:
- `id`
- `rolid`
- `usuarioid`
- `empresaid`
- `clienteid`
- `fecha_creacion`

Importancia:
- Conecta usuario con rol activo en contexto empresa/cliente.
- Sin esta relacion, el usuario no hereda permisos.

### 3.6 `permiso_rol`
Tabla encargada de registrar cada permiso por rol.

Campos clave:
- `permisoid`
- `rolid`
- `submoduloid`
- `accionid`
- `moduloid`
- `fecha_creacion`

Importancia:
- Es la tabla operativa central de autorizacion.
- Desde aqui se construye lo que frontend recibe como permisos.

### 3.7 `auditoria_permiso_rol`
Tabla encargada de la auditoria de `permiso_rol`.

Campos clave:
- `id`
- `permisoid`
- `rolid`
- `submoduloid`
- `moduloid`
- `evento`
- `realizado_por`
- `fecha_creacion`

Importancia:
- Trazabilidad de altas/bajas/cambios de permisos.
- Esencial para soporte, seguridad y cumplimiento.

### 3.8 `auditoria_usuario_rol`
Tabla encargada de la auditoria de `usuario_rol`.

Campos clave:
- `id`
- `usuario_rolid`
- `rolid`
- `evento`
- `realizado_por`
- `fecha_creacion`

Importancia:
- Permite saber quien asigno/quito un rol y cuando.

## 4. Como crear una accion nueva (control de boton/componente/feature)

Esta es la parte que solicitaste explicitamente.

### 4.1 Paso SQL: identificar acceso correcto
```sql
select * from acceso
-- 1 ver, 2 crear, 3 modificar, 4 exportar, 6 eliminar
```

### 4.2 Paso SQL: insertar la accion en `accion`
```sql
insert into accion(accesoid, nombre, moduloid, submoduloid, tipoSesion)
values
 (2, 'Crear notificacion', 54, 196, 'p')
```

### 4.3 Paso SQL: confirmar el `accionid` creado
```sql
select * from accion where moduloid = 54 and submoduloid = 196
```

### 4.4 Paso codigo: registrar el id en el catalogo frontend
Agregar el nuevo id en:

- `src/const/actionIds.ts`

Ejemplo:
```ts
export const ACTION_IDS = {
  CREAR_NOTIFICACION: 999
} as const
```

### 4.5 Paso codigo: usar ese id para control de visibilidad
Opciones principales:

1. Boton o bloque completo con `AccionPermisoWrapper`.
2. Opciones de menu con `PermisosAcciones`.

Ejemplo simple de wrapper:
```tsx
<AccionPermisoWrapper accionId={ACTION_IDS.CREAR_NOTIFICACION}>
  <Button>Crear notificacion</Button>
</AccionPermisoWrapper>
```

Ejemplo simple de menu filtrado:
```tsx
<PermisosAcciones options={[{ text: 'Crear', accionId: ACTION_IDS.CREAR_NOTIFICACION }]}>
  {filteredOptions => <OptionMenu options={filteredOptions} />}
</PermisosAcciones>
```

### 4.6 Paso operativo: asignar esa accion al rol
Si la accion no se asigna a un rol (via `permiso_rol`/flujo de roles), aunque exista en tabla `accion`, no aparecera para usuarios.

## 5. Flujo completo: crear rol y enviar permisos

### 5.1 Entrada funcional en frontend
Se abre `DialogConfigRoles` desde:

- `src/components/LoyaltyComponents/MiEmpresa/TableRoles.tsx`

### 5.2 Carga inicial de catalogo
`DialogConfigRoles.tsx` consulta:

- `GetProducts` / `GetProductosCliente` para modulos/productos.
- `GetModulos` para submodulos + acciones por modulo.

### 5.3 Estructura de estados relevantes en dialogo
Estados clave del componente:

- `modulos`: catalogo de modulos.
- `submodulos`: submodulos visibles del modulo actual.
- `nrSubmodulos`: estado editable final de permisos seleccionados.
- `newRole`: metadatos del rol (nombre, usuarioid, empresaid).
- `selectAllAdd`, `selectAllDel`: cambios masivos por modulo.

### 5.4 Payload enviado al guardar
Se usa `createNewRol(...)` en:

- `src/libs/MiEmpresaApi/UserList.js`

Body enviado:
```json
{
  "nombre": "...",
  "usuarioid": 0,
  "clienteid": 0,
  "empresaid": 0,
  "rol": 0,
  "isEdit": false,
  "permisos": [],
  "delPermisos": [],
  "selectAllDel": [],
  "selectAllAdd": []
}
```

## 6. Flujo completo: editar rol (como se envian cambios)

Esta parte es critica y normalmente es donde mas dudas hay.

### 6.1 Principio de edicion en este proyecto
En edicion no se envia todo otra vez a ciegas.
Se intenta enviar "delta" de cambios para minimizar ruido.

### 6.2 De donde sale el estado inicial para comparar
Al abrir en modo edit:

- `GetRolPermiso(...)` trae permisos actuales del rol.
- Se guardan en `iniPermisos`.
- Se mapean a `nrSubmodulos` y `nrSubmodulosIni`.

Archivo:

- `src/components/LoyaltyComponents/MiEmpresa/DialogConfigRoles.tsx`

### 6.3 Construccion de cambios
`sendData()` hace:

1. Si es creacion: construye permisos activos completos.
2. Si es edicion: usa `getChangedSubmodulos(...)` para enviar solo lo que cambio.
3. Calcula `deletedPermisoids` comparando `iniPermisos` con estado actual (`nrSubmodulos`).
4. Aplica exclusion por `selectAllAdd` y `selectAllDel`.
5. Envia `permisos`, `delPermisos`, `selectAllAdd`, `selectAllDel`.

### 6.4 Que significa cada bloque en edicion
- `permisos`: lo nuevo o modificado a persistir.
- `delPermisos`: permisos puntuales que hay que eliminar.
- `selectAllAdd`: modulos completos activados masivamente.
- `selectAllDel`: modulos completos removidos masivamente.

### 6.5 Resultado esperado en backend
El backend debe:

1. Persistir altas/cambios.
2. Eliminar permisos quitados.
3. Registrar auditoria de cambios.

## 7. Flujo completo: traer permisos de un rol (carga en UI)

### 7.1 Endpoint y parametros
Se llama `GetRolPermiso({ rolid, empresaid, clienteid })`.

Implementacion fetch:
- `src/libs/MiEmpresaApi/UserList.js`

URL:
`/Roles/GetRolAccesos?rolid=...&empresaid=...&clienteid=...`

### 7.2 Mapeo interno en frontend
`DialogConfigRoles.GetRolPermisos()`:

1. Agrupa permisos por `submoduloid + accesoid`.
2. Busca metadata de submodulo en `modulos/opcionesDto`.
3. Marca `isActive` en accesos y acciones existentes.
4. Conserva `permisoid` para poder eliminar luego.

Resultado:

- `nrSubmodulos`: estado visual editable.
- `nrSubmodulosIni`: snapshot de comparacion.

### 7.3 Por que se guarda `permisoid`
Porque en edicion, para eliminar correctamente, necesitas el id real del permiso guardado en base (`delPermisos`).

## 8. localStorage, sesion y refresco de permisos (extremadamente detallado)

### 8.1 Claves relevantes
En este frontend se usan principalmente:

- `Values`
- `Userinfo`
- `Token`
- `email`
- `password`

### 8.2 Que contiene `Values` para permisos
Dependiendo del backend, puede traer:

1. `modulos` (array de modulos con submodulos y acciones)
2. `opcionesdto` (estructura alternativa)
3. Datos de contexto (`empresaId`, `clienteId`, `tipoUsuariO`, `usuarioRolId`)

### 8.3 Carga de permisos en runtime
`usePermissions.ts` hace:

1. Leer `localStorage['Values']`.
2. Detectar formato (`modulos`, `opcionesdto`, o array directo).
3. Normalizar shape a `modulos/submodulos/accionesDtos`.
4. Guardar en store `usePermisosRolesStore`.

### 8.4 Funciones de consulta del store
En `PermisosRolesStore.ts`:

- `hasPermission(accionId)`
- `hasPermissionByName(accionName)`
- `hasPermissionBySubmodulo(submoduloId, accionId)`
- `hasPermissionBySubmoduloName(submoduloName, accionName)`

### 8.5 Como impacta al render
Cuando un componente usa wrappers:

1. Wrapper consulta hook/store.
2. Si la accion existe en acciones cargadas, renderiza.
3. Si no existe, oculta o muestra fallback.

### 8.6 Refresco de sesion luego de editar rol
`DialogConfigRoles.tsx` tiene `refrescarModulosSesion()`:

1. Re-login con `AuthLogin` (usa `email/password` guardados).
2. Obtiene nuevo perfil con `AuthInfo`.
3. Sobrescribe `Values`, `Userinfo`, `Token`.

Esto permite que cambios de permisos apliquen en la sesion actual sin esperar login manual completo.

### 8.7 Riesgos operativos importantes
- Si `Values` no se actualiza, wrappers pueden quedar desincronizados.
- Si `actionId` no coincide con DB/constantes, no se renderiza aunque exista permiso.
- Si `tipoUsuariO` cambia contexto (`c`, `p`), la fuente de modulos cambia.

## 9. Como se aplican permisos en UI (control de botones, componentes y acciones)

### 9.1 `AccionPermisoWrapper`
Archivo:
- `src/components/AccionPermisoWrapper.tsx`

Uso:
- Controla bloque visual completo por accion o por nombre.

Escenarios:
- Boton "Nuevo".
- Componente de exportacion.
- Panel completo de acciones administrativas.

### 9.2 `PermisosAcciones`
Archivo:
- `src/components/PermisosAcciones.tsx`

Uso:
- Filtra una lista de opciones (menu contextual) y deja solo las permitidas.

Escenarios:
- Menu de fila con Editar/Eliminar/Restablecer.

### 9.3 Ejemplo real en proyecto
`TableRoles.tsx` y `TableUsuarios.tsx` usan ambos componentes para mostrar u ocultar acciones segun `ACTION_IDS`.

## 10. Catalogo de IDs (`ACTION_IDS` y `SUBMODULE_IDS`)

Archivo central:
- `src/const/actionIds.ts`

Reglas:

1. Toda accion nueva en BD debe registrarse aqui.
2. No hardcodear ids numericos en componentes.
3. Si cambias id en DB, actualizar constante y validar UI.

## 11. Empresa vs configuracion de empresa (diferencia critica)

### 11.1 Crear empresa (alta inicial)
Flujo principal identificado en CRM:

- `src/components/CRM/Clientes/DIalogCLientCreation.tsx`
- `src/libs/CRMApi/ClientesRequestApi.js` -> `CreateEmpresaInVentafiel`

Secuencia general:

1. Crear empresa.
2. Crear contacto principal.
3. Registrar formulario de app.

### 11.2 Configurar empresa existente (MyCompany)
Pantalla de mantenimiento:

- `src/app/[lang]/(dashboard)/MyCompany/page.tsx`
- `src/components/MyCompanyComponets/FormCompany.tsx`

Gestiona:

- Datos de empresa.
- Contactos de soporte.
- Logo/banner/color.

## 12. `empresa_servicio`: importancia y proceso

### 12.1 Que es `empresa_servicio`
Tabla que registra que servicios/productos CRM tiene habilitada una empresa.

### 12.2 Por que es clave
Sin esta relacion:

- No se habilitan modulos esperados.
- Flujos dependientes de producto quedan incompletos.
- Permisos pueden parecer "faltantes" cuando en realidad falta habilitacion de servicio.

### 12.3 Donde interviene en procesos
Segun documentacion de API backend incluida en `docs/`:

- En creacion de empresa se asocian productos seleccionados.
- En update de empresa se puede limpiar y reasignar productos.

### 12.4 Impacto funcional
Primero habilitas servicios (`empresa_servicio`), luego defines permisos de rol para operar dentro de esos servicios.

## 13. Stored procedures importantes (clasificacion)

Clasificacion basada en documentacion de APIs y servicios backend compartida en `docs/`.

### 13.1 Grupo A: creacion inicial de empresa
- `SP_Creacion_Empresa`
  - Crea registro base de empresa.
  - Base del onboarding.

- `SP_Bind_Empresa_Servicio`
  - Vincula empresa con productos/servicios seleccionados.
  - Alimenta `empresa_servicio`.

- `SP_Dar_Rol_Accesos`
  - Inicializa accesos/estructura base de permisos para la nueva empresa.

### 13.2 Grupo B: mantenimiento de empresa
- `SP_UpdateEmpresa`
  - Actualiza datos generales de empresa.

### 13.3 Grupo C: gestion de permisos por rol
- `sp_add_permiso_rol`
  - Inserta permiso puntual en `permiso_rol`.

- `asignarPermisos` (segun implementación descrita)
  - Agrega permisos en lote por modulo/seleccion masiva.

### 13.4 Grupo D: auditoria y trazabilidad
- `sp_Insert_Audit_MyCompanyUsers`
  - Registra eventos sobre cambios relevantes (por ejemplo, eliminacion de rol/usuario-rol).

### 13.5 Grupo E: recomendaciones de gobernanza para SP
Para cada SP critico, documentar siempre:

1. Entradas obligatorias.
2. Efecto sobre tablas.
3. Criterios de rollback.
4. Eventos de auditoria generados.
5. Errores funcionales esperados.

## 14. Checklist operativo de punta a punta

### 14.1 Agregar accion nueva y usarla en UI
1. Verifica `accesoid` en tabla `acceso`.
2. Inserta accion en tabla `accion`.
3. Consulta y toma `accionid`.
4. Registra id en `ACTION_IDS`.
5. Usa wrapper (`AccionPermisoWrapper`/`PermisosAcciones`).
6. Asigna permiso al rol.
7. Prueba con usuario de ese rol.

### 14.2 Crear rol y probar permisos
1. Crear rol desde dialogo.
2. Activar permisos requeridos.
3. Guardar y confirmar en tabla/lista.
4. Asignar rol a usuario.
5. Cerrar/abrir sesion o refrescar `Values`.
6. Validar visibilidad de botones.

### 14.3 Editar rol sin romper permisos existentes
1. Abrir rol en modo edicion.
2. Cambiar solo lo necesario.
3. Guardar.
4. Confirmar que `delPermisos` elimino solo lo esperado.
5. Revisar auditoria de permisos.

### 14.4 Onboarding completo de empresa
1. Crear empresa.
2. Asociar servicios (`empresa_servicio`).
3. Crear roles base.
4. Crear usuarios y asignar roles.
5. Configurar datos visuales/contactos en MyCompany.

## 15. Errores comunes y solucion

### 15.1 "La accion existe en DB pero no aparece en frontend"
Revisar:

1. Se agrego en `ACTION_IDS`.
2. El componente usa ese ID correcto.
3. El rol del usuario realmente tiene ese permiso.
4. `Values` fue refrescado despues del cambio.

### 15.2 "Al editar rol no elimina permisos"
Revisar:

1. `permisoid` presente en estado inicial.
2. `delPermisos` se esta calculando y enviando.
3. Backend procesa bajas y auditoria correctamente.

### 15.3 "Usuario no refleja permisos nuevos"
Revisar:

1. Asignacion en `rol_usuario`.
2. Refresco de sesion (`Values`/`Token`).
3. `usePermissions` marcado como loaded con datos actualizados.

### 15.4 "Tengo modulo habilitado pero no acciones"
Revisar:

1. Que existan acciones en tabla `accion` para ese submodulo.
2. Que `GetModulos`/`GetPermisos` las retorne.
3. Que el rol tenga esas acciones en `permiso_rol`.

## 16. Buenas practicas y estandares recomendados

1. No hardcodear IDs de accion en componentes.
2. Mantener `ACTION_IDS` versionado y auditado.
3. Crear roles por funcion, no por persona.
4. Aplicar minimo privilegio.
5. Registrar auditoria en cambios de rol y permiso.
6. Probar siempre con usuario real de rol objetivo.
7. Documentar cada accion nueva (SQL + id + pantalla donde se usa).

## 17. Anexo rapido: snippets reutilizables

### 17.1 SQL base para crear accion
```sql
select * from acceso
-- 1 ver, 2 crear, 3 modificar, 4 exportar, 6 eliminar

insert into accion(accesoid, nombre, moduloid, submoduloid, tipoSesion)
values
 (2, 'Crear notificacion', 54, 196, 'p')

select * from accion where moduloid = 54 and submoduloid = 196
```

### 17.2 Uso de accion en UI
```tsx
<AccionPermisoWrapper accionId={ACTION_IDS.CREAR_NOTIFICACION}>
  <Button variant='contained'>Crear notificacion</Button>
</AccionPermisoWrapper>
```

### 17.3 Resumen tecnico final
Para que una accion funcione de punta a punta, deben alinearse estas 5 capas:

1. Capa DB: `accion` existe y tiene `accionid`.
2. Capa catalogo FE: `ACTION_IDS` contiene ese id.
3. Capa permisos rol: rol tiene ese permiso en `permiso_rol`.
4. Capa sesion: `Values` contiene esa accion luego de login/refresco.
5. Capa UI: componente usa wrapper/filtro con ese `accionId`.

Si una sola capa falla, la accion no se refleja correctamente.

## 18. Integracion del README de PermissionWrapper (incluido y adaptado)

Esta seccion incorpora el contenido clave de:

- `src/components/PermissionWrapper/README.md`

Con una diferencia importante: aqui se deja alineado al codigo real actual para evitar confusiones.

### 18.1 Componentes principales del sistema de permisos
1. `AccionPermisoWrapper`
2. `PermisosAcciones`
3. `usePermissions` (hook)

### 18.2 Uso de `AccionPermisoWrapper` por `accionId`
```tsx
import AccionPermisoWrapper from '@/components/AccionPermisoWrapper'
import { ACTION_IDS } from '@/const/actionIds'

<AccionPermisoWrapper accionId={ACTION_IDS.AJUSTE_CXC}>
  <Button>Ajuste CxC</Button>
</AccionPermisoWrapper>
```

### 18.3 Uso por `accionName`
```tsx
<AccionPermisoWrapper accionName='Ajuste Cuenta por Cobrar'>
  <Button>Ajuste CxC</Button>
</AccionPermisoWrapper>
```

### 18.4 Uso por `submoduloId` + `accionId`
```tsx
import { SUBMODULE_IDS, ACTION_IDS } from '@/const/actionIds'

<AccionPermisoWrapper
  submoduloId={SUBMODULE_IDS.CLIENTES}
  accionId={ACTION_IDS.AJUSTE_CXC}
>
  <Button>Ajuste CxC</Button>
</AccionPermisoWrapper>
```

### 18.5 Fallback (nombre real del prop en codigo actual)
En el README aparece como `fallback`, pero en el componente actual el prop es `defaultChildren`.

Ejemplo correcto actual:
```tsx
<AccionPermisoWrapper
  accionId={ACTION_IDS.AJUSTE_CXC}
  defaultChildren={<div>No tienes permisos para esta accion</div>}
>
  <Button>Ajuste CxC</Button>
</AccionPermisoWrapper>
```

### 18.6 Invertir logica (mostrar solo si NO tiene permiso)
`AccionPermisoWrapper` soporta `noPermission`:

```tsx
<AccionPermisoWrapper
  accionId={ACTION_IDS.AJUSTE_CXC}
  noPermission
>
  <Alert severity='warning'>No puedes ejecutar Ajuste CxC</Alert>
</AccionPermisoWrapper>
```

### 18.7 Uso de `PermisosAcciones` para menus
```tsx
import PermisosAcciones from '@/components/PermisosAcciones'
import { ACTION_IDS } from '@/const/actionIds'

const menuOptions = [
  { text: 'Detalle Cliente', icon: 'tabler-calendar', accionId: ACTION_IDS.DETALLE_CLIENTE },
  { text: 'Editar', icon: 'tabler-edit', accionId: ACTION_IDS.EDITAR_CLIENTE },
  { text: 'Ajuste CxC', icon: 'tabler-arrows-down-up', accionId: ACTION_IDS.AJUSTE_CXC }
]

<PermisosAcciones options={menuOptions}>
  {filteredOptions => <OptionMenu options={filteredOptions} />}
</PermisosAcciones>
```

Nota importante:
- `PermisosAcciones` filtra listas de opciones.
- Para un boton individual, usa `AccionPermisoWrapper`.

### 18.8 Uso de `usePermissions`
```tsx
import { usePermissions } from '@/hooks/usePermissions'
import { ACTION_IDS } from '@/const/actionIds'

const MyComponent = () => {
  const { hasPermission, hasPermissionByName, hasPermissionBySubmodulo, refreshPermissions } = usePermissions()

  const canEdit = hasPermission(ACTION_IDS.EDITAR_CLIENTE)
  const canAdjust = hasPermissionByName('Ajuste Cuenta por Cobrar')

  return (
    <>
      {canEdit && <Button>Editar</Button>}
      {canAdjust && <Button>Ajuste CxC</Button>}
      <Button onClick={refreshPermissions}>Refrescar permisos</Button>
    </>
  )
}
```

### 18.9 Estructura esperada de `Values` en localStorage
Formato 1 (`modulos`):
```json
{
  "modulos": [
    {
      "moduloid": 1,
      "nombre": "Modulo Principal",
      "link": "/main",
      "submodulos": [
        {
          "submoduloid": 149,
          "nombre": "Tutorials",
          "link": "/Referred/Tutorials",
          "accionesDtos": [
            {
              "accionid": 66,
              "accesoid": 1,
              "nombre": "Recarga Balance"
            }
          ]
        }
      ]
    }
  ]
}
```

Formato 2 (`opcionesdto`):
```json
{
  "opcionesdto": [
    {
      "submoduloid": 149,
      "nombre": "Tutorials",
      "link": "/Referred/Tutorials",
      "accionesDtos": [
        {
          "accionid": 66,
          "accesoid": 1,
          "nombre": "Recarga Balance"
        }
      ]
    }
  ]
}
```

## 19. Como dar de alta un modulo nuevo (run modulo) de punta a punta

Esta seccion responde exactamente tu solicitud operativa.

### 19.1 Paso 1: Registrar en tabla `modulo`
Debes crear el modulo con:

- `nombre`
- `tipoSesion` (`p`, `c`, `v`, `cp`)
- `link`

Regla critica de `link`:
- Debe coincidir exactamente con la ruta base del dashboard.
- Ejemplo para Reservaciones: `'/Reservaciones'`.
- Debe ser consistente con el folder en `src/app/[lang]/(dashboard)/Reservaciones`.

### 19.2 Paso 2: Registrar en tabla `submodulo` (aunque solo tenga ruta raiz)
Aunque no tengas submodulos funcionales todavia, registra uno base.

Ejemplos:
- Ruta principal: `'/Reservaciones'`
- Rutas internas futuras: `'/Reservaciones/Mesas'`, `'/Reservaciones/Configuracion'`, etc.

### 19.3 Paso 3: Agregar modulo en Vertical Menu
Archivo principal donde se renderiza el menu lateral:

- `src/components/layout/vertical/VerticalMenu.tsx`

Debes agregar el `MenuItem` (o bloque correspondiente) para que el modulo sea navegable.

Notas:
- En este proyecto el menu principal esta muy customizado por tipo de usuario y rutas hardcodeadas.
- Ademas valida visibilidad con `modulos` de `localStorage['Values']`.

### 19.4 Paso 4: Agregar submenus en `AppSubMenus`
Debes crear o actualizar el archivo del modulo en:

- `src/app/AppSubMenus/<Modulo>.ts`

Ejemplo existente:
- `src/app/AppSubMenus/Reservaciones.ts`

Y asegurarte de que se use en:

- `src/components/layout/vertical/NavbarContent.tsx`

En ese archivo se hace `switch` por pathname para cargar subrutas con funciones como:
- `Reservaciones(locale)`
- `MyCompany(locale)`
- etc.

### 19.5 Paso 5: Agregar icono y nombre en `moduleIcons`
Para que el modulo sea visible correctamente en crear/editar rol (chips de modulos), actualizar:

- `src/utils/moduleIcons.ts`

Agregar el `moduloid` con:
- `icon`
- `name`

Ejemplo conceptual:
```ts
54: { icon: 'tabler-bell', name: 'Notificaciones' }
```

### 19.6 Paso 6: Si el modulo requiere acciones especificas
1. Crear acciones en tabla `accion` (seccion 4 de esta guia).
2. Registrar IDs en `ACTION_IDS`.
3. Usar wrappers de permisos en pantalla.

### 19.7 Paso 7: Validaciones obligatorias despues del alta
1. El modulo aparece en menu para usuarios con permiso.
2. Las subrutas del submenu cargan correctamente.
3. El modulo aparece en dialogo de crear/editar rol con icono correcto.
4. Las acciones de botones se muestran/ocultan segun rol.

### 19.8 Checklist tecnico rapido para alta de modulo
1. DB `modulo` insertado (`nombre`, `tipoSesion`, `link`).
2. DB `submodulo` insertado (al menos ruta principal).
3. `VerticalMenu.tsx` actualizado.
4. `AppSubMenus/<Modulo>.ts` creado/actualizado.
5. `NavbarContent.tsx` actualizado para cargar submenu del modulo.
6. `moduleIcons.ts` actualizado.
7. `ACTION_IDS` actualizado (si aplica).
8. Prueba final con usuario real de rol objetivo.

## 20. Consolidado obligatorio de los dos documentos legacy (`.txt`)
Esta seccion existe para que, al borrar `docs/documentacion auth api roles y permisos.txt` y `docs/documentaicon api empresa roles.txt`, no se pierda ningun contenido clave.

### 20.1 Tecnologias y arquitectura base
Componentes/tecnologias mencionadas en los documentos legacy:

- API Minimal .NET 8.
- JWT Bearer Authentication.
- SQL Server + Dapper.
- Servicios de dominio para usuarios, empresas, roles y permisos.

Grupos de rutas base reportados:

- `/api/Fidelizacion`
- `/api/Ncfmovil`
- `/api/AuthServices`
- `/api/Notificaciones`
- `/api/Empresas`
- `/api/Roles`

### 20.2 Servicios y contratos backend referenciados
Elementos nombrados en los txt legacy:

- `IUsuariosNcfmovil` / `UserServices`
- `IEmpresasServices` / `EmpresasServices`
- `IRolesServices` / `RolesServices`
- `ITarjetaFidelizacionServices`
- `TokenHelperManager`
- `IdentityExtension`

### 20.3 Flujo de autenticacion y permisos por JWT

#### 20.3.1 Login principal
Ruta mencionada:

- `POST /api/Ncfmovil/auth/login`

Flujo general:

1. Cliente envia `User`, `Password`, `tipo`.
2. Servicio valida credenciales.
3. Se genera JWT con claims de empresa/usuario/rol.
4. Se devuelve token.

#### 20.3.2 Carga de permisos de sesion
Ruta mencionada:

- `GET /api/Ncfmovil/auth/getInfoWeb` (protegida)

Flujo general:

1. Se leen claims del token.
2. Se determina `empresaid`, `rolid`, `tipo`.
3. Se resuelven modulos/submodulos/acciones por rol.
4. Se devuelve payload de sesion con permisos.

#### 20.3.3 Logica de permisos por tipo (resumen legacy)
- Tipo `p`: joins de rol y permisos por empresa.
- Tipo `c`: modulos de sesion cliente/proveedor compartido.
- Tipo `th`: modulos de sesion tarjeta habiente.
- Otros (ej. vendedor): modulos por tipo correspondiente.

### 20.4 Claims importantes de token
Claims destacados por los txt legacy:

- `EmpresaName`
- `EmpresaID`
- `Rnc`
- `TipoUsuario`
- `rolid`
- `nombreRol`
- `UsuarioId` / `usuarioid`
- `ClienteId`
- `clientcode` / `companycode`

Nota operativa:
Si claims de empresa/rol/tipo son inconsistentes, la carga de permisos puede llegar vacia o incompleta.

### 20.5 Endpoints Ncfmovil/Fidelizacion (documentos legacy)

#### 20.5.1 Ncfmovil (auth y perfil)
- `POST /auth/login`
- `POST /auth/loginWithGoogle`
- `POST /auth/loginWithApple`
- `GET /auth/getInfoWeb`
- `PUT /auth/ChangePassword`
- `PUT /auth/ChangeUserInfo`
- `PUT /auth/ChangePasswordUserPlataforma`
- `PUT /auth/ChangeName`
- `PUT /auth/ChangeEmail`
- `PUT /auth/ChangeTelefono`
- `PUT /auth/ChangePhoto`

#### 20.5.2 Fidelizacion (empresa/usuario)
- `GET /empresa/EmpresaServicio`
- `GET /user/empresaInfo`
- `POST /customer/newCustomer`
- `POST /auth/login`
- `GET /user/info`

### 20.6 Endpoints de Empresas y Roles (documentos legacy)

#### 20.6.1 Empresas
Ruta base mencionada:
- `/api/Empresas`

Rutas destacadas:
- `POST /CreateEmpresa`
- `PUT /UpdateEmpresa`
- `PUT /UpdateProductos`

#### 20.6.2 Roles
Ruta base mencionada:
- `/api/Roles`

Rutas destacadas:
- `GET /GetRoles?EmpresaID=...`
- `GET /GetRol?EmpresaID=...&RolID=...`
- `POST /CreateNewRol`
- `PUT /UpdateRol?...`
- `DELETE /DeleteRol?...`
- `GET /GetProductos?...`
- `GET /GetModulos?...`
- `GET /GetPermisos?...`
- `GET /GetRolAccesos?...`
- `PUT /UpdateProductos?...`

### 20.7 Flujo backend de creacion de empresa (legacy)

Ruta:
- `POST /api/Empresas/CreateEmpresa`

Entradas:
- Body empresa.
- Query `productsSelected` (ids de servicios).

Proceso reportado:

1. Validar existencia previa por RNC.
2. Iniciar transaccion.
3. Crear empresa (`SP_Creacion_Empresa`).
4. Obtener `empresaid`.
5. Asociar servicios (`SP_Bind_Empresa_Servicio`).
6. Registrar tipo de negocio (si aplica).
7. Inicializar rol/accesos (`SP_Dar_Rol_Accesos`).
8. `commit`.
9. Enviar correo credenciales (si aplica en ese backend).

### 20.8 Flujo backend de crear/editar rol (legacy)

Ruta principal:
- `POST /api/Roles/CreateNewRol`

Modelo reportado (`RolCriteria`):
- `nombre`
- `empresaid`, `clienteid`
- `usuarioid`
- `rol`
- `isEdit`
- `permisos`
- `delPermisos`
- `selectAllDel`
- `selectAllAdd`

Proceso reportado:

1. Validaciones de entrada.
2. Transaccion SQL.
3. Si es nuevo, insertar en `rol`.
4. Gestionar permisos (`sp_add_permiso_rol`, asignaciones masivas, eliminaciones).
5. Registrar auditoria de cambios.
6. Asignar `usuario_rol` cuando corresponda.
7. `commit`/`rollback`.

### 20.9 Eliminar rol (legacy)
Ruta:
- `DELETE /api/Roles/DeleteRol`

Proceso reportado:

1. Eliminar permisos del rol.
2. Eliminar rol.
3. Registrar auditoria (`sp_Insert_Audit_MyCompanyUsers`).
4. Confirmar transaccion.

### 20.10 Diferencia `permiso_rol` vs `rol_accesos`
Resumen consolidado de legacy:

- Parte de la gestion usa `permiso_rol` (creacion/edicion principal de roles).
- Ciertas rutas de actualizacion de productos/accesos pueden impactar `rol_accesos`.

Impacto:
- Al depurar permisos, revisar ambas rutas/tablas segun endpoint usado.

### 20.11 `empresa_servicio` (punto obligatorio)
Importancia consolidada:

1. Registra que servicios CRM estan habilitados para una empresa.
2. Se carga en creacion y actualizacion de empresa.
3. Condiciona disponibilidad de modulos y flujos funcionales.
4. Sin esta relacion, puede parecer que faltan permisos cuando en realidad falta habilitacion de servicio.

### 20.12 Ejemplos de payloads (conservados de legacy)

#### 20.12.1 Login web/plataforma
```json
{
  "User": "usuario@empresa.com",
  "Password": "123456",
  "tipo": "p",
  "Correo": "usuario@empresa.com",
  "empresaId": 10,
  "deviceToken": "device-abc"
}
```

#### 20.12.2 Login con Google
```json
{
  "name": "Juan Perez",
  "email": "juan@correo.com",
  "photoUrl": "https://...",
  "uid": "google-uid-123",
  "Empresaid": 10,
  "deviceToken": "devtoken-1"
}
```

#### 20.12.3 Login con Apple
```json
{
  "Code": "apple-code",
  "firstName": "Juan",
  "lastName": "Perez",
  "email": "juan@correo.com",
  "Empresaid": 10,
  "deviceToken": "devtoken-2"
}
```

#### 20.12.4 Crear cliente fidelizacion
```json
{
  "Nombre": "Ana",
  "Apellido": "Lopez",
  "Cedula": "00100000001",
  "Telefono": "8090000000",
  "ImageUrl": "",
  "Correo": "ana@correo.com",
  "Direccion": "Calle 1",
  "Password": "123456",
  "ConfirmPassword": "123456",
  "Empresaid": 10,
  "Fecha_nac": "1995-01-01T00:00:00",
  "Pais": 1,
  "Estado": 1,
  "Ciudad": 1,
  "Sexo": "F",
  "IsEnable": true,
  "Tipo": "c",
  "DeviceId": "phone-1"
}
```

### 20.13 Ejemplos de curl (conservados de legacy)

#### 20.13.1 Crear empresa
```bash
curl -X POST "http://localhost:5000/api/Empresas/CreateEmpresa?productsSelected=1&productsSelected=2" \
  -H "Content-Type: application/json" \
  -d '{
    "rnc":"131234567",
    "nombre":"Mi Empresa SRL",
    "direccion1":"Av Principal",
    "email":"admin@miempresa.com",
    "clientCode":"C-10001",
    "contactCode":"CNT-20001",
    "reservationType":1
  }'
```

#### 20.13.2 Crear rol
```bash
curl -X POST "http://localhost:5000/api/Roles/CreateNewRol" \
  -H "Content-Type: application/json" \
  -d '{
    "nombre":"Supervisor",
    "empresaid":1450,
    "clienteid":0,
    "usuarioid":77,
    "rol":0,
    "isEdit":false,
    "delPermisos":[],
    "selectAllDel":[],
    "selectAllAdd":[29],
    "permisos":[]
  }'
```

#### 20.13.3 Ver roles
```bash
curl "http://localhost:5000/api/Roles/GetRoles?EmpresaID=1450"
```

### 20.14 Estado actual y notas de version
Los documentos legacy reflejan escenarios de distintas etapas/versiones.

Para evitar confusion en operaciones reales:

1. Validar siempre endpoints activos en el backend desplegado.
2. Si una guia dice "no expuesto" y otra muestra endpoint, tomar como fuente final el codigo/ambiente activo.
3. Mantener este documento como fuente unificada y versionada.

### 20.15 Recomendaciones tecnicas consolidadas
1. Evitar SQL con concatenacion directa; preferir parametros.
2. Estandarizar nombres de claims (`UsuarioId` vs `usuarioid`).
3. Agregar pruebas de integracion para permisos por rol/tipo/empresa.
4. Documentar oficialmente tipos de usuario (`p`, `v`, `c`, `th`, `cp`).
5. Verificar pipeline de autenticacion completo (incluyendo middleware requerido).

### 20.16 Checklist QA consolidado
1. Login devuelve token valido.
2. Token contiene empresa/tipo/rol.
3. `getInfoWeb` devuelve modulos/submodulos/acciones.
4. Cambios de rol impactan permisos visibles en frontend.
5. Alta/edicion de empresa mantiene servicios (`empresa_servicio`) correctos.
6. Auditoria registra cambios en permisos y roles de usuario.

## made with love for my guys <3 -Ros
 