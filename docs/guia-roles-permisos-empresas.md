# Guia Desde Cero: Empresas, Roles y Permisos

## 1. Objetivo de esta guia
Esta guia explica, paso a paso y en lenguaje simple, como funciona en este proyecto:

- La creacion de empresas.
- La configuracion de empresas.
- La creacion de roles.
- La asignacion de permisos.
- Como esos permisos controlan botones y acciones en la interfaz.

Esta escrita para personas con 0 experiencia tecnica.

## 2. Conceptos basicos (muy importante)
Antes de tocar pantallas o codigo, entiende estos conceptos:

- Empresa: la organizacion que usa el sistema.
- Usuario: persona que entra al sistema.
- Rol: un "paquete" de permisos (ejemplo: Administrador, Soporte, Operador).
- Permiso: autorizacion para hacer algo.
- Modulo: area grande del sistema (ejemplo: MyCompany, Tickets, E-Commerce).
- Submodulo: seccion dentro de un modulo (ejemplo: Usuarios Mi Empresa).
- Acceso: tipo de acceso base (Ver, Crear, Modificar, Exportar, Eliminar).
- Accion: permiso puntual dentro de un acceso (por ID de accion).

Regla mental:
Usuario -> tiene un Rol -> el Rol tiene Permisos -> los Permisos habilitan o bloquean acciones.

## 3. Mapa rapido del proyecto
Archivos clave que implementan este tema:

- Roles (lista y CRUD): `src/components/LoyaltyComponents/MiEmpresa/TableRoles.tsx`
- Dialogo de configuracion de permisos por rol: `src/components/LoyaltyComponents/MiEmpresa/DialogConfigRoles.tsx`
- API de roles/usuarios/empresa (MiEmpresa): `src/libs/MiEmpresaApi/UserList.js`
- Wrapper para bloquear/mostrar acciones por permiso: `src/components/AccionPermisoWrapper.tsx`
- Filtrado de menus/opciones por permiso: `src/components/PermisosAcciones.tsx`
- Hook que carga permisos desde sesion local: `src/hooks/usePermissions.ts`
- Store de permisos (Zustand): `src/store/PermisosRolesStore.ts`
- Catalogo central de IDs de acciones/submodulos: `src/const/actionIds.ts`
- Configuracion de datos de empresa (MyCompany): `src/components/MyCompanyComponets/FormCompany.tsx`
- Flujo de creacion de empresa desde CRM: `src/components/CRM/Clientes/DIalogCLientCreation.tsx`
- API de creacion de empresa desde CRM: `src/libs/CRMApi/ClientesRequestApi.js`

## 4. Flujo completo de Roles y Permisos

### 4.1 Ver lista de roles
En la tabla de roles se puede:

- Buscar roles.
- Exportar.
- Crear un rol nuevo.
- Editar rol existente.
- Eliminar rol.

Implementacion principal:

- `src/components/LoyaltyComponents/MiEmpresa/RolesList.tsx`
- `src/components/LoyaltyComponents/MiEmpresa/TableRoles.tsx`

### 4.2 Crear o editar un rol
El dialogo `DialogConfigRoles` hace casi toda la logica:

1. Carga modulos disponibles para la empresa/cliente.
2. Carga submodulos por cada modulo.
3. Muestra accesos base:
   - Ver
   - Crear
   - Modificar
   - Exportar
   - Eliminar
4. Permite abrir acciones por submodulo/acceso.
5. Construye el payload final de permisos.
6. En edicion, detecta permisos eliminados.
7. Envia todo al backend con `createNewRol(...)`.

Implementacion:

- `src/components/LoyaltyComponents/MiEmpresa/DialogConfigRoles.tsx`
- `src/libs/MiEmpresaApi/UserList.js` (funcion `createNewRol`)

### 4.3 Endpoints principales de roles
En `src/libs/MiEmpresaApi/UserList.js`:

- `GetRolesList` -> lista roles por empresa.
- `GetRolesByCliente` -> lista roles por cliente.
- `GetRolPermiso` -> trae permisos actuales de un rol.
- `GetProducts` / `GetProductosCliente` -> modulos por contexto.
- `GetModulos` -> submodulos y acciones de un modulo.
- `createNewRol` -> crea o edita rol y permisos.
- `DeleteRol` -> elimina rol.

### 4.4 Como se arma tecnicamente un permiso
El sistema maneja estructura jerarquica:

- moduloid
- submoduloid
- accesoid
- accionid (opcional)
- permisoid (cuando ya existe en BD)

En creacion:

- Se envian los accesos/acciones activos.

En edicion:

- Se envian solo cambios (no todo el universo).
- Se calcula `delPermisos` con permisos removidos.

Esto reduce trafico y evita sobrescribir de mas.

### 4.5 Select all por modulo
`DialogConfigRoles` maneja dos listas especiales:

- `selectAllAdd`: modulos donde se marco "todo".
- `selectAllDel`: modulos donde se desmarco "todo".

Estas listas ayudan a que el backend procese cambios masivos por modulo sin enviar cada permiso uno por uno.

## 5. Flujo de Usuarios relacionado con Roles

Un usuario puede crearse y luego asignarse a un rol.

Implementacion:

- UI: `src/components/LoyaltyComponents/MiEmpresa/CreateNewUser.tsx`
- API usuarios/roles: `src/libs/MiEmpresaApi/UserList.js`

Flujo:

1. Crear usuario (`CreateUsuario` o `CreateUserByCliente`).
2. Si se creo bien, asignar rol con `AsignarRolUsuario`.
3. Refrescar tabla de usuarios.

Nota: esto conecta la teoria con la realidad. Un rol no sirve hasta que algun usuario lo tenga asignado.

## 6. Como se aplican permisos en la UI

### 6.1 Bloquear o mostrar botones
Para botones y componentes individuales se usa:

- `AccionPermisoWrapper`
- Archivo: `src/components/AccionPermisoWrapper.tsx`

Ejemplo mental:

- Si el usuario tiene accion `NUEVO_ROL`, ve el boton "Nuevo Rol".
- Si no la tiene, el boton no aparece.

### 6.2 Filtrar opciones de menu
Para menus de acciones (editar/eliminar/restablecer) se usa:

- `PermisosAcciones`
- Archivo: `src/components/PermisosAcciones.tsx`

Este componente recibe una lista de opciones y devuelve solo las permitidas.

### 6.3 De donde salen los permisos del usuario logueado
Fuente principal:

- `localStorage['Values']`

Carga y normalizacion:

- `src/hooks/usePermissions.ts`

Estado global:

- `src/store/PermisosRolesStore.ts`

En esa store se exponen funciones como:

- `hasPermission(accionId)`
- `hasPermissionBySubmodulo(submoduloId, accionId)`

## 7. Catalogo de IDs (accion y submodulo)
Todos los IDs estan centralizados en:

- `src/const/actionIds.ts`

Objetos importantes:

- `ACTION_IDS`
- `SUBMODULE_IDS`

Buenas practicas:

- Nunca hardcodear numeros en un componente.
- Importar siempre desde `ACTION_IDS` / `SUBMODULE_IDS`.

## 8. Creacion de Empresa: que pasa realmente
En este proyecto hay dos cosas distintas:

- Crear empresa (alta inicial).
- Configurar empresa (editar datos de una empresa existente).

### 8.1 Alta inicial (crear empresa)
La creacion inicial aparece en flujo CRM.

Referencias:

- UI: `src/components/CRM/Clientes/DIalogCLientCreation.tsx`
- API: `src/libs/CRMApi/ClientesRequestApi.js`

Secuencia:

1. Se llama `CreateEmpresaInVentafiel(...)`.
2. Se crea contacto principal con `CreateContactoInEmpresaVentafiel(...)`.
3. Se registra informacion de app/formulario.

Endpoint base de creacion:

- `POST /Empresas/CreateEmpresa` (con query de productos seleccionados)

### 8.2 Configuracion de empresa ya creada
Pantalla de configuracion principal:

- `src/app/[lang]/(dashboard)/MyCompany/page.tsx`
- Componente general: `src/components/MyCompanyComponets/FormCompany.tsx`

Que se puede configurar:

- Datos generales (telefono, correo, pais, ciudad, direccion).
- Contactos de soporte.
- Imagen/logo/banner.
- Color visual.

APIs usadas:

- `UpdateEmpresasContacsInfo`
- `UpdateEmpresasLogo`
- `UpdateLogoUrl`
- `UpdateBannerUrl`

Subida de archivos:

- Se suben por `POST /api/Empresa` y luego se guarda la URL en backend.

## 9. Checklist para operar sin errores (nivel operativo)

### 9.1 Crear rol correctamente
1. Definir nombre claro del rol.
2. Activar solo modulos/submodulos necesarios.
3. Guardar.
4. Verificar en lista que aparezca.

### 9.2 Asignar rol a usuario
1. Crear usuario.
2. Seleccionar rol en formulario.
3. Confirmar que se ejecuta asignacion de rol.
4. Probar login con ese usuario.

### 9.3 Validar permisos en UI
1. Entrar con usuario de prueba.
2. Revisar botones de crear/editar/eliminar/exportar.
3. Confirmar que lo no permitido no aparezca.
4. Si aparece algo indebido, revisar `ACTION_IDS` y wrappers.

### 9.4 Configurar empresa
1. Entrar a MyCompany.
2. Actualizar datos generales.
3. Guardar contacto.
4. Subir logo/banner y guardar.
5. Confirmar cambios despues de refresco.

## 10. Errores comunes y como resolverlos

- Problema: "No veo un boton que deberia ver"
  - Revisa si el usuario tiene la accion en su rol.
  - Revisa `AccionPermisoWrapper` con el `accionId` correcto.
  - Revisa que `usePermissions` haya cargado `Values`.

- Problema: "El rol guarda pero no aplica"
  - Verifica que el usuario tenga asignado ese rol.
  - Cerrar sesion e iniciar de nuevo para refrescar datos.
  - En edicion de rol, validar que se enviaron cambios reales.

- Problema: "Se actualiza empresa pero no logo/banner"
  - Verifica que el upload a `/api/Empresa` devuelva URL.
  - Verifica que luego se llame `UpdateLogoUrl` o `UpdateBannerUrl`.

- Problema: "IDs mezclados"
  - Nunca usar IDs escritos a mano.
  - Usar constantes de `src/const/actionIds.ts`.

## 11. Recomendaciones de gobierno de permisos

- Crear roles por funcion laboral, no por persona.
- Dar minimo permiso necesario (principio de minimo privilegio).
- Evitar rol "admin total" para usuarios operativos.
- Mantener nombres de rol claros y estables.
- Probar siempre con usuario real de ese rol antes de publicar cambios.


Con esta base, ya puedes entrenar a cualquier persona sin experiencia para administrar empresas, roles y permisos en este proyecto.
