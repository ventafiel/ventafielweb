// Este componente permite crear o editar roles y configurar sus permisos en la empresa.
// Incluye la selección de módulos, submódulos, accesos y acciones asociadas a cada rol.

import CustomTextField from '@/@core/components/mui/TextField'
import DialogCloseButton from '@/components/utils/DialogCloseButton'
import { createNewRol, GetModulos, GetProductosCliente, GetProducts, GetRolPermiso } from '@/libs/MiEmpresaApi/UserList'
import type { Accesos, Acciones, Modulo, ModulosPermiso, opcionesDto, Submodulos } from '@/types/apps/MiEmpresa/RolesTypes'
import { Box, Button, CardContent, Checkbox, Dialog, DialogTitle, Grid, IconButton, Table, TableBody, TableCell, TableHead, TableRow, Typography } from '@mui/material'
import { ChevronLeft, ChevronRight } from '@mui/icons-material'
import React, { useEffect, useState, useCallback } from 'react'
import DialogAcciones from './Roles/DialogAcciones'
import { useParams } from 'next/navigation'
import { AuthInfo, AuthLogin } from '@/libs/LoginApi/LoginRequestApi'
import { getModuleIcon, getModuleName } from '@/utils/moduleIcons'

/**
 * Props del componente DialogConfigRoles
 * @property open - Indica si el diálogo está abierto
 * @property handleClose - Función para cerrar el diálogo
 * @property isEdit - Indica si es modo edición
 * @property rolid - ID del rol a editar (si aplica)
 */
type Props = {
  open: boolean
  handleClose: () => void
  isEdit?: boolean
  rolid?: number
}

/**
 * Estructura para crear un nuevo rol
 */
type newRol = {
  usuarioid: number
  rolid: number
  nombre: string
  empresaid: number
  permisos: Array<ModulosPermiso>
}

/**
 * Estructura de un permiso individual
 */
type Permiso = {
  nombre: string
  permisoid: number
  submoduloid: number
  accesoid: number
  accionid: number | null
  moduloid: number
}

/**
 * Componente principal para la configuración de roles y permisos
 */
const DialogConfigRoles = ({ open, handleClose, isEdit = false, rolid }: Props) => {
  // Obtiene los valores del usuario y módulos desde localStorage
  const valor = JSON.parse(localStorage.getItem('Values')!)
  const { tipoUsuariO } = JSON.parse(localStorage.getItem('Values')!)
  const [modulos, setModulos] = useState<Modulo[]>([])

  // Estado para controlar si se deben cargar los submódulos
  const [shouldLoadSubmodulos, setShouldLoadSubmodulos] = useState<boolean>(false)

  // Estado para el módulo actual seleccionado
  const [currentModule, setCurrentModule] = useState<number>(modulos.length > 0 ? modulos[0].moduloid : 0)

  // Estado para la paginación de módulos
  const [currentPage, setCurrentPage] = useState<number>(0)

  // Submódulos del módulo actual
  const [submodulos, setSubmodulos] = useState<opcionesDto[]>([])

  // Submódulos seleccionados y configurados
  const [nrSubmodulos, setNrSubmodulos] = useState<Submodulos[]>([])
  const [nrSubmodulosIni, setNrSubmodulosIni] = useState<Submodulos[]>([])

  // Submódulo y acceso en edición de acciones
  const [editingSubmodulo, setEditingSubmodulo] = useState<{ submoduloid: number; accesoid: number } | null>(null)

  // Permisos iniciales (usados en edición para detectar eliminaciones)
  const [iniPermisos, setIniPermisos] = useState<Permiso[]>([])

  // Estado para el diálogo de acciones
  const [openAcciones, setOpenAcciones] = useState<boolean>(false)

  // Acciones disponibles para el submódulo/acceso en edición
  const [acciones, setAcciones] = useState<Acciones[]>([])

  // Elimina el estado handleSelectAllCheckbox
  // const [handleSelectAllCheckbox, setHandleSelectAllCheckbox] = useState<boolean>(false)


  // Accesos base (Ver, Modificar, Crear, Eliminar, Exportar)
  const [accesos] = useState<Accesos[]>(
    [
      { accesoid: 1, nombre: 'Ver', acciones: [], isActive: false, permisoid: 0 },
      { accesoid: 2, nombre: 'Crear', acciones: [], isActive: false, permisoid: 0 },
      { accesoid: 3, nombre: 'Modificar', acciones: [], isActive: false, permisoid: 0 },
      { accesoid: 4, nombre: 'Exportar', acciones: [], isActive: false, permisoid: 0 },
      { accesoid: 6, nombre: 'Eliminar', acciones: [], isActive: false, permisoid: 0 }
    ]
  )

  const getModulos = useCallback(async () => {
    try {

      const params = {
        EmpresaID: (tipoUsuariO == 'c') ? valor.clienteId : valor.empresaId,
        RolId: Number(valor.usuarioRolId),
        tipo: valor.tipoUsuariO
      }

      const response = (tipoUsuariO == 'c') ? await GetProductosCliente(params) : await GetProducts(params)

      if (response) {
        setModulos(response)

        // Selecciona el primer módulo si hay módulos disponibles
        if (response.length > 0) {
          setCurrentModule(response[0].moduloid)

          // Activar la carga de submódulos solo cuando se cargan los módulos iniciales
          setShouldLoadSubmodulos(true)
        }
      }
    } catch (error) {
      console.error('Error obteniendo módulos:', error)
    }
  }, [valor.empresaId, valor.usuarioRolId, valor.tipoUsuariO])

  /**
   * Obtiene los submódulos de un módulo específico
   */
  const getSubmodulo = useCallback(async (moduloId: number) => {
    try {
      const response = await GetModulos({
        EmpresaID: (tipoUsuariO == 'c') ? valor.clienteId : valor.empresaId,
        Rolid: Number(valor.usuarioRolId),
        tipo: valor.tipoUsuariO,
        ProductoId: moduloId
      });

      // Actualiza el módulo correspondiente en el estado
      setModulos(prevModulos =>
        prevModulos.map(mod =>
          mod.moduloid === moduloId
            ? { ...mod, opcionesDto: response }
            : mod
        )
      );

      // Si está en modo edición, actualiza los permisos de los submódulos
      if (isEdit && iniPermisos.length > 0) {
        // Filtrar permisos que correspondan al módulo actual
        const permisosDelModulo = iniPermisos.filter(permiso => permiso.moduloid === moduloId);

        // Actualizar el estado de submódulos con los permisos existentes
        setNrSubmodulos(prevSubmodulos => {
          const nuevosSubmodulos: Submodulos[] = [];

          response.forEach((submodulo: any) => {
            // Buscar permisos que coincidan con este submódulo
            const permisosDelSubmodulo = permisosDelModulo.filter(
              permiso => permiso.submoduloid === submodulo.submoduloid
            );

            if (permisosDelSubmodulo.length > 0) {
              // Crear el submódulo con accesos y acciones marcadas como activas
              const submoduloConPermisos: Submodulos = {
                moduloid: moduloId,
                submoduloid: submodulo.submoduloid,
                nombre: submodulo.nombre,
                accesos: accesos.map(acceso => {
                  // Buscar si hay un permiso para este acceso
                  const permisoAcceso = permisosDelSubmodulo.find(
                    p => p.accesoid === acceso.accesoid && p.accionid === null
                  );

                  // Filtrar acciones que correspondan a este acceso
                  const accionesDelAcceso = (submodulo.accionesDtos || []).filter(
                    (accion: any) => accion.accesoid === acceso.accesoid
                  );

                  // Mapear acciones con su estado activo basado en permisos
                  const accionesMapeadas = accionesDelAcceso.map((accion: any) => {
                    const permisoAccion = permisosDelSubmodulo.find(
                      p => p.accionid === accion.accionid
                    );

                    return {
                      ...accion,
                      isActive: !!permisoAccion,
                      permisoid: permisoAccion?.permisoid || 0
                    };
                  });

                  return {
                    ...acceso,
                    isActive: !!permisoAcceso,
                    permisoid: permisoAcceso?.permisoid || 0,
                    acciones: accionesMapeadas
                  };
                })
              };

              nuevosSubmodulos.push(submoduloConPermisos);
            }
          });

          // Actualizar solo los submódulos del módulo actual, manteniendo los de otros módulos
          return prevSubmodulos.map(existingSubmodulo => {
            // Si este submódulo existe en la respuesta del módulo actual, actualizarlo
            const nuevoSubmodulo = nuevosSubmodulos.find(n => n.submoduloid === existingSubmodulo.submoduloid);

            if (nuevoSubmodulo) {
              return nuevoSubmodulo;
            }


            // Si no, mantener el submódulo existente
            return existingSubmodulo;
          }).concat(

            // Agregar submódulos nuevos que no existían antes
            nuevosSubmodulos.filter(nuevo =>
              !prevSubmodulos.some(existing => existing.submoduloid === nuevo.submoduloid)
            )
          );
        });
      }
    } catch (error) {
      console.error('Error obteniendo submódulos:', error);
    }
  }, [valor.empresaId, valor.usuarioRolId, valor.tipoUsuariO, isEdit, iniPermisos, accesos])

  const getSubmodulos = useCallback((modulosArray: Modulo[]) => {
    modulosArray.forEach((m) => {
      getSubmodulo(m.moduloid);
    })
  }, [getSubmodulo])

  // useEffect para cargar los módulos al montar el componente
  useEffect(() => {
    getModulos()
  }, [getModulos])

  // useEffect para cargar los submódulos cuando se activa el flag y hay módulos disponibles
  useEffect(() => {
    if (shouldLoadSubmodulos && modulos.length > 0) {
      getSubmodulos(modulos)

      // Desactivar el flag para evitar cargas innecesarias
      setShouldLoadSubmodulos(false)
    }
  }, [shouldLoadSubmodulos, modulos, getSubmodulos])



  // useEffect para inicializar el estado del nuevo rol
  useEffect(() => {
    if (open) {
      if (isEdit && rolid && rolid !== 0) {
        GetRolPermisos()
      } else {
        setNewRole({
          rolid: 0,
          nombre: '',
          usuarioid: valor.usuarioid,
          empresaid: valor.empresaId,
          permisos: []
        })
        setNrSubmodulos([])
      }


      // Reiniciar el flag de carga de submódulos cuando se abre el diálogo
      setShouldLoadSubmodulos(false)
    }
  }, [open, isEdit, rolid])

  // useEffect para actualizar las acciones de un submódulo/acceso cuando se edita
  useEffect(() => {
    if (editingSubmodulo) {
      setNrSubmodulos(prev =>
        prev.map(submodulo => {
          if (submodulo.submoduloid !== editingSubmodulo.submoduloid) {
            return submodulo;
          }


          return {
            ...submodulo,
            accesos: submodulo.accesos.map(acceso => {
              if (acceso.accesoid !== editingSubmodulo.accesoid) {
                return acceso;
              }


              return {
                ...acceso,
                acciones: acciones
              };
            })
          };
        })
      );
    }
  }, [acciones, editingSubmodulo])

  // useEffect para limpiar el estado de edición de acciones al cerrar el diálogo de acciones
  useEffect(() => {
    if (!openAcciones) {
      setEditingSubmodulo(null);
    }
  }, [openAcciones])

  // Arrays para controlar selección total por módulo
  const [selectAllAdd, setSelectAllAdd] = useState<number[]>([])
  const [selectAllDel, setSelectAllDel] = useState<number[]>([])

  // Nota: selectAllAdd y selectAllDel se usarán en la lógica de guardado/envío de permisos

  // Nueva función para seleccionar/deseleccionar todos los accesos del módulo actual
  const handleSelectAll = (checked: boolean) => {
    // Manejo de selectAllAdd y selectAllDel
    if (checked) {
      setSelectAllAdd(prev => prev.includes(currentModule) ? prev : [...prev, currentModule])

      // Si estaba en selectAllDel, lo quitamos
      setSelectAllDel(prev => prev.filter(m => m !== currentModule))
    } else {
      // Solo agregar a selectAllDel si hay permisos en iniPermisos con ese moduloid
      const existePermiso = iniPermisos.some(p => p.moduloid === currentModule)

      if (existePermiso) {
        setSelectAllDel(prev => prev.includes(currentModule) ? prev : [...prev, currentModule])
      }


      // Si estaba en selectAllAdd, lo quitamos
      setSelectAllAdd(prev => prev.filter(m => m !== currentModule))
    }

    setNrSubmodulos(prev => {
      if (isEdit) {
        // Submódulos del módulo actual
        const allCurrentModuleSubs = submodulos.filter(s => s.moduloid === currentModule);


        // Los que ya existen en nrSubmodulos
        const existentes = prev.filter(s => s.moduloid === currentModule).map(submodulo => ({
          ...submodulo,
          accesos: submodulo.accesos.map(acceso => ({
            ...acceso,
            isActive: checked,
            acciones: acceso.acciones.map(accion => ({
              ...accion,
              isActive: checked
            }))
          }))
        }));


        // Los que no existen en nrSubmodulos
        const existentesIds = new Set(existentes.map(s => s.submoduloid));

        const nuevos = allCurrentModuleSubs
          .filter(submodulo => !existentesIds.has(submodulo.submoduloid))
          .map(submodulo => ({
            moduloid: submodulo.moduloid,
            submoduloid: submodulo.submoduloid,
            nombre: submodulo.nombre ?? '',
            accesos: accesos.map(acceso => ({
              ...acceso,
              isActive: checked,
              acciones: (submodulo.accionesDtos || [])
                .filter(dto => dto.accesoid === acceso.accesoid)
                .map(accion => ({
                  ...accion,
                  isActive: checked
                }))
            }))
          }));


        // Mantener submódulos de otros módulos
        const otrosModulos = prev.filter(sub => sub.moduloid !== currentModule);


        return [...otrosModulos, ...existentes, ...nuevos];
      } else {
        // En creación, actualiza o crea submódulos del módulo actual a partir de submodulos
        const otrosModulos = prev.filter(sub => sub.moduloid !== currentModule);

        const submodulosActualizados = submodulos
          .filter(submodulo => submodulo.moduloid === currentModule)
          .map(submodulo => {
            const existente = prev.find(s => s.submoduloid === submodulo.submoduloid);

            if (existente) {
              return {
                ...existente,
                accesos: existente.accesos.map(acceso => ({
                  ...acceso,
                  isActive: checked,
                  acciones: acceso.acciones.map(accion => ({
                    ...accion,
                    isActive: checked
                  }))
                }))
              };
            } else {
              return {
                moduloid: submodulo.moduloid,
                submoduloid: submodulo.submoduloid,
                nombre: submodulo.nombre ?? '',
                accesos: accesos.map(acceso => ({
                  ...acceso,
                  isActive: checked,
                  acciones: (submodulo.accionesDtos || [])
                    .filter(dto => dto.accesoid === acceso.accesoid)
                    .map(accion => ({
                      ...accion,
                      isActive: checked
                    }))
                }))
              };
            }
          });


        return [...otrosModulos, ...submodulosActualizados];
      }
    });
  };

  // Calcula dinámicamente si el checkbox de seleccionar todo debe estar marcado
  const isAllSelected = (() => {
    const submods = nrSubmodulos.filter(s => s.moduloid === currentModule);

    if (submods.length === 0) return false;

    return submods.every(submodulo =>
      submodulo.accesos.every(acceso =>
        acceso.isActive && acceso.acciones.every(accion => accion.isActive)
      )
    );
  })();

  /**
   * handleCheckbox
   * Maneja el check/uncheck de un acceso para un submódulo.
   * Si se activa un acceso por primera vez para un submódulo, lo inicializa en el estado `nrSubmodulos`,
   * asignando a cada uno de sus accesos las acciones correspondientes filtradas por `accesoid` desde el JSON.
   * Si se desactiva el último acceso activo de un submódulo, lo elimina del estado.
   * @param submodulid - ID del submódulo
   * @param accesoid - ID del acceso
   */
  const handleCheckbox = (submodulid: number, accesoid: number) => {
    setNrSubmodulos(prev => {
      const existingSubmodulo = prev.find(s => s.submoduloid === submodulid)
      const submoduloInfo = submodulos.find(s => s.submoduloid === submodulid)

      if (existingSubmodulo) {
        const updatedAccesos = existingSubmodulo.accesos.map(a => {
          if (a.accesoid === accesoid) {
            const newIsActive = !a.isActive;


            return {
              ...a,
              isActive: newIsActive,
              acciones: a.acciones.map(accion => ({
                ...accion,
                isActive: newIsActive ? accion.isActive : false // Si se desactiva el acceso, desactiva todas las acciones
              }))
            }
          }


          return a;
        });

        const hasActiveAccess = updatedAccesos.some(a => a.isActive)

        if (!hasActiveAccess) {
          return prev.filter(s => s.submoduloid !== submodulid)
        }

        return prev.map(s =>
          s.submoduloid === submodulid
            ? { ...s, accesos: updatedAccesos }
            : s
        )
      } else {
        // Si es la primera vez que se activa un acceso para este submódulo
        const newSubmodulo: Submodulos = {
          moduloid: submoduloInfo?.moduloid || 0,
          submoduloid: submodulid,
          nombre: submoduloInfo?.nombre ?? '',
          accesos: accesos.map(a => ({
            ...a,
            isActive: a.accesoid === accesoid,
            permisoid: 0,
            acciones: (submoduloInfo?.accionesDtos || [])
              .filter(dto => dto.accesoid === a.accesoid)
              .map(dto => ({ ...dto, isActive: false, permisoid: 0 }))
          }))
        }

        return [...prev, newSubmodulo]
      }
    })
  }

  // useEffect para actualizar los submódulos mostrados cuando cambia el módulo actual
  useEffect(() => {
    if (currentModule != 0) {
      const found = modulos.find(modulo => modulo.moduloid == currentModule)

      if (found) {
        // setHandleSelectAllCheckbox(false) // Eliminado

        const opciones = Array.isArray(found.opcionesDto)
          ? found.opcionesDto
          : [found.opcionesDto]

        // Setear el moduloid de cada opción al currentModule
        const opcionesConModuloid = opciones.map(opcion => ({
          ...opcion,
          moduloid: currentModule
        }))

        setSubmodulos(opcionesConModuloid)
      }
    }
  }, [currentModule, modulos])

  // useEffect para seleccionar el primer módulo al abrir el diálogo si no hay uno seleccionado
  useEffect(() => {
    if (open && modulos.length > 0 && currentModule === 0) {
      setCurrentModule(modulos[0].moduloid)
    }
  }, [open, modulos])

  // Variables y funciones para la paginación de módulos
  const modulesPerPage = 10
  const totalPages = Math.ceil((modulos || []).length / modulesPerPage)
  const startIndex = currentPage * modulesPerPage
  const endIndex = startIndex + modulesPerPage
  const currentModules = modulos.slice(startIndex, endIndex)
  const params = useParams()

  // Función para avanzar a la siguiente página de módulos
  const handleNextPage = () => {
    if (currentPage < totalPages - 1) {
      setCurrentPage(currentPage + 1)
    }
  }

  // Función para retroceder a la página anterior de módulos
  const handlePrevPage = () => {
    if (currentPage > 0) {
      setCurrentPage(currentPage - 1)
    }
  }

  // Estado del nuevo rol a crear o editar
  const [newRole, setNewRole] = useState<newRol>({
    rolid: 0,
    nombre: '',
    usuarioid: valor.usuarioid,
    empresaid: valor.empresaId,
    permisos: []
  })

  // Función para obtener solo los submódulos/accesos/acciones que han cambiado respecto al estado inicial
  const getChangedSubmodulos = (actual: Submodulos[], inicial: Submodulos[]) => {
    return actual.map(submod => {
      const submodIni = inicial.find(s => s.submoduloid === submod.submoduloid);

      if (!submodIni) return submod; // Si es nuevo, incluir todo

      // Accesos cambiados
      const accesosCambiados = submod.accesos.map(acceso => {
        const accesoIni = submodIni.accesos.find(a => a.accesoid === acceso.accesoid);

        if (!accesoIni) return acceso; // Si es nuevo, incluir todo

        // Si isActive cambió o alguna acción cambió, incluir
        const accionesCambiadas = acceso.acciones.filter(accion => {
          const accionIni = accesoIni.acciones.find(a => a.accionid === accion.accionid);


          return accionIni ? accion.isActive !== accionIni.isActive : accion.isActive; // Nueva acción o cambió estado
        });

        const accesoCambio = acceso.isActive !== accesoIni.isActive || accionesCambiadas.length > 0;

        if (accesoCambio) {
          return {
            ...acceso,
            acciones: accionesCambiadas
          };
        }


        return null;
      }).filter(Boolean);

      if (accesosCambiados.length > 0) {
        return {
          ...submod,
          accesos: accesosCambiados
        };
      }


      return null;
    }).filter(Boolean);
  };

  const refrescarModulosSesion = async () => {
    const AuthRequest = await AuthLogin({
      user: localStorage.getItem('email'),
      password: localStorage.getItem('password'),
      tipo: valor.tipoUsuariO
    })

    if (AuthRequest.statuscode == 200) {
      const valueRequest = await AuthInfo(AuthRequest.responseMessage)

      localStorage.setItem('Values', JSON.stringify(valueRequest))
      localStorage.setItem('Userinfo', JSON.stringify(valueRequest))
      localStorage.setItem('Token', JSON.stringify(AuthRequest.responseMessage))
    }
  }

  /**
   * Envía los datos del nuevo rol o edición al backend
   * Valida los permisos y detecta permisos eliminados en edición
   */
  const sendData = async () => {
    if (newRole.nombre.length < 1) return

    let permisos: ModulosPermiso[]

    if (!isEdit) {
      permisos = modulos.map(modulo => {
        const submodsModulo = nrSubmodulos.filter(s => {
          // Verifica si el submódulo pertenece al módulo y tiene accesos activos
          const pertenece = Array.isArray(modulo.opcionesDto)
            ? modulo.opcionesDto.some(o => o.submoduloid === s.submoduloid)
            : modulo.opcionesDto.submoduloid === s.submoduloid

          const tieneAccesos = s.accesos?.some(a => a.isActive)

          return pertenece && tieneAccesos
        })

        if (submodsModulo.length === 0) return null

        return {
          moduloid: modulo.moduloid,
          nombre: modulo.nombre ?? '',
          submodulos: submodsModulo.map(s => ({
            ...s,
            accesos: s.accesos.filter(a => a.isActive).map(a => ({
              ...a,
              acciones: a.acciones.filter(ac => ac.isActive).map(ac => ({
                ...ac
              }))
            }))
          }))
        }
      }).filter(Boolean) as ModulosPermiso[]
    } else {
      // Solo enviar los submódulos/accesos/acciones que han cambiado
      const submodulosCambiados = getChangedSubmodulos(nrSubmodulos, nrSubmodulosIni);

      // Construye la estructura de permisos a enviar SOLO con los cambios
      permisos = modulos.map(modulo => {
        const submodsModulo = submodulosCambiados.filter(s => {
          if (!s) return false;

          const pertenece = Array.isArray(modulo.opcionesDto)
            ? modulo.opcionesDto.some(o => o && o.submoduloid === s.submoduloid)
            : modulo.opcionesDto && modulo.opcionesDto.submoduloid === s.submoduloid;

          return pertenece && s.accesos?.some((a): a is Accesos => !!a && (Boolean(a.isActive) || (Array.isArray(a.acciones) && a.acciones.length > 0)))
        })

        if (submodsModulo.length === 0) return null

        return {
          moduloid: modulo.moduloid,
          nombre: modulo.nombre ?? '',
          submodulos: submodsModulo
            .filter((s): s is Submodulos => !!s)
            .map(s => ({
              ...s,
              accesos: (s.accesos || [])
                .filter((a): a is Accesos => !!a && (Boolean(a.isActive) || (Array.isArray(a.acciones) && a.acciones.length > 0)))
                .map(a => ({
                  ...a,
                  acciones: (a.acciones || []).filter((ac): ac is Acciones => !!ac && Boolean(ac.isActive))
                }))
            }))
        }
      }).filter(Boolean) as ModulosPermiso[]
    }

    // Detecta permisos eliminados en modo edición
    const deletedPermisoids: number[] = []

    if (isEdit && iniPermisos.length > 0) {
      iniPermisos.forEach(iniPermiso => {
        const submodulo = nrSubmodulos.find(nrSub => nrSub.submoduloid === iniPermiso.submoduloid);

        if (!submodulo) {
          deletedPermisoids.push(iniPermiso.permisoid);

          return;
        }

        const acceso = submodulo.accesos.find(acc => acc.accesoid === iniPermiso.accesoid);

        if (!acceso || !acceso.isActive) {
          deletedPermisoids.push(iniPermiso.permisoid);

          return;
        }

        if (iniPermiso.accionid) {
          const accion = acceso.acciones.find(acc => acc.accionid === iniPermiso.accionid);

          if (!accion || !accion.isActive) {
            deletedPermisoids.push(iniPermiso.permisoid);

            return;
          }
        }
      });
    }

    if (permisos.length === 0 && deletedPermisoids.length === 0) {
      // Poner alert de muiii
      return
    }

    try {
      // Unir ambos arrays para filtrar de una vez
      const modulosAExcluir = [...selectAllAdd, ...selectAllDel];

      // Filtrar permisos
      permisos = permisos.filter(p => !modulosAExcluir.includes(p.moduloid));

      // Excluir los permisos donde el moduloid esté incluido en selectAllDel y selectAllAdd
      const permisoidToModuloid = new Map(iniPermisos.map(p => [p.permisoid, p.moduloid]));

      const deletedPermisoidsFiltrados = deletedPermisoids.filter(pid => {
        const moduloid = permisoidToModuloid.get(pid);

        // Excluir si el moduloid está en selectAllDel o selectAllAdd
        return moduloid !== undefined && !selectAllDel.includes(moduloid) && !selectAllAdd.includes(moduloid);
      });

      await createNewRol({
        nombre: newRole.nombre,
        usuarioid: newRole.usuarioid,
        clienteid: (tipoUsuariO == 'c') ? valor.clienteId : 0,
        empresaid: (tipoUsuariO == 'c') ? 0 : newRole.empresaid,
        permisos: permisos.filter(p => ![...selectAllAdd, ...selectAllDel].includes(p.moduloid)),
        rol: rolid ?? 0,
        isEdit: isEdit,
        delPermisos: deletedPermisoidsFiltrados,
        selectAllAdd: selectAllAdd,
        selectAllDel: selectAllDel
      }).then(() => {
        if (isEdit) {
          refrescarModulosSesion()
          handleClose()
        } else {
          handleClose()
        }
      })
    } catch (error) {
      if (isEdit) {
        refrescarModulosSesion()
        handleClose()
      } else {
        handleClose()
      }

      // Poner alert de muiii
    }
  }

  /**
   * Obtiene los permisos actuales del rol en modo edición y los mapea al estado.
   * Procesa los permisos recibidos, agrupándolos por submódulo y acceso.
   * Para cada acceso, filtra y mapea las acciones correspondientes que vienen del JSON de `modulos`,
   * marcando como activas (`isActive`) aquellas que el rol ya tiene asignadas.
   */
  const GetRolPermisos = async () => {
    if (isEdit && rolid && rolid !== 0) {
      try {
        const rolData = await GetRolPermiso({
          rolid: rolid ?? 0,
          empresaid: (tipoUsuariO == 'c') ? 0 : valor.empresaId,
          clienteid: (tipoUsuariO == 'c') ? valor.clienteId : 0
        });

        if (rolData.length > 0) {
          setIniPermisos(rolData);
          setNewRole(prev => ({
            ...prev,
            nombre: rolData[0].nombre
          }));
        }


        // Agrupa permisos por submódulo y acceso
        const permisosMap = new Map<string, Permiso[]>();

        rolData.forEach((permiso: Permiso) => {
          if (permiso.submoduloid != 0 && permiso.moduloid != 0) {
            const key = `${permiso.submoduloid}-${permiso.accesoid}`;

            if (!permisosMap.has(key)) {
              permisosMap.set(key, []);
            }

            permisosMap.get(key)!.push(permiso);
          }
        });
        const submodulosMap = new Map<number, Submodulos>();


        // Procesa cada submódulo y mapea accesos y acciones activas
        permisosMap.forEach((permisos, key) => {
          const [submoduloid, accesoid] = key.split('-').map(Number);


          // El problema es que al hacer flatMap sobre m.opcionesDto, se pierden las referencias al moduloid original.
          // Para mantener el moduloid, se debe mapear cada submódulo junto con el moduloid de su módulo padre.
          const submoduloInfo = modulos
            .flatMap(m =>
              (Array.isArray(m.opcionesDto) ? m.opcionesDto : (m.opcionesDto ? [m.opcionesDto] : []))
                .map(s => ({ ...s, moduloid: m.moduloid }))
            )
            .find(s => s.submoduloid === submoduloid);


          if (!submoduloInfo) return;
          const accionesSubmodulo = submoduloInfo.accionesDtos || [];

          // Permiso de acceso (sin acción)
          const accesoPermiso = permisos.find(p => p.accionid === null);
          const permisoidAcceso = accesoPermiso?.permisoid || 0;


          // Mapea acciones con su permisoid y estado activo, filtrando por el acceso actual
          const accionesDelAccesoActual = accionesSubmodulo.filter((accion: Acciones) => accion.accesoid === accesoid);

          const accionesMapeadas = accionesDelAccesoActual.map((accion: Acciones) => {
            const accionPermiso = permisos.find(p => p.accionid === accion.accionid);

            return {
              ...accion,
              isActive: !!accionPermiso,
              permisoid: accionPermiso?.permisoid || 0
            };
          });

          if (!submodulosMap.has(submoduloid)) {
            // Crea nuevo submódulo
            submodulosMap.set(submoduloid, {
              moduloid: submoduloInfo.moduloid,
              submoduloid,
              nombre: submoduloInfo.nombre ?? '',
              accesos: accesos.map(a => {
                const accionesParaEsteAcceso = accionesSubmodulo.filter((accDto: Acciones) => accDto.accesoid === a.accesoid)

                if (a.accesoid === accesoid) {
                  return {
                    ...a,
                    moduloid: submoduloInfo.moduloid,
                    isActive: true,
                    permisoid: permisoidAcceso,
                    acciones: accionesMapeadas
                  }
                }


                return {
                  ...a,
                  moduloid: submoduloInfo.moduloid,
                  isActive: false,
                  permisoid: 0,
                  acciones: accionesParaEsteAcceso.map((acc: Acciones) => ({ ...acc, isActive: false, permisoid: 0 }))
                }
              })
            });
          } else {
            // Actualiza submódulo existente
            const existingSubmodulo = submodulosMap.get(submoduloid)!;

            const updatedAccesos = existingSubmodulo.accesos.map(a => {
              if (a.accesoid === accesoid) {
                return {
                  ...a,
                  moduloid: submoduloInfo.moduloid,
                  isActive: true,
                  permisoid: permisoidAcceso,
                  acciones: accionesMapeadas
                };
              }


              return a;
            });

            submodulosMap.set(submoduloid, {
              ...existingSubmodulo,
              accesos: updatedAccesos
            });
          }
        });
        const submodulosArray = Array.from(submodulosMap.values());

        setNrSubmodulos(submodulosArray);
        setNrSubmodulosIni(submodulosArray)

        // (Opcional) Setea acciones activas globales si se requiere
      } catch (error) {
        console.error('Error', error)
      }
    }
  }

  // Render principal del diálogo
  return (
    <>
      {/* Diálogo para configurar acciones de un acceso */}
      <DialogAcciones
        open={openAcciones}
        handleClose={() => {
          setOpenAcciones(false)

          // setHandleSelectAllCheckbox(false) // Eliminado
        }}
        acciones={acciones}
        setAcciones={(e) => {
          setAcciones(e)
        }}
      />
      {/* Diálogo principal de configuración de roles */}
      <Dialog onClose={handleClose} open={open} maxWidth="md" fullWidth sx={{ '& .MuiDialog-paper': { overflowX: 'hidden' } }}>
        <DialogTitle>
          <Typography variant="h4" align="center">
            {isEdit ? 'Editar rol' : 'Agregar nuevo rol'}
          </Typography>
          <DialogCloseButton onClick={handleClose} />
        </DialogTitle>
        <CardContent >
          <form>
            {/* Campo para el nombre del rol */}
            <Box mb={3}>
              <Typography variant="subtitle1" gutterBottom>
                Nombre del rol
              </Typography>
              <CustomTextField
                required
                inputProps={{ minLength: 1 }}
                placeholder="Ingrese un nombre para el rol"
                fullWidth
                value={newRole.nombre}
                onChange={e => setNewRole({ ...newRole, nombre: e.target.value })}
              />
            </Box>
            {/* Selección de módulos con paginación */}
            <Box mb={3}>
              <Typography variant="h5" gutterBottom>
                Módulos
              </Typography>
              <Box display="flex" alignItems="center" justifyContent="center" mb={2}>
                <IconButton
                  onClick={handlePrevPage}
                  disabled={currentPage === 0}
                  size="small"
                >
                  <ChevronLeft />
                </IconButton>
                <Typography variant="body2" sx={{ mx: 2 }}>
                  {currentPage + 1} de {totalPages}
                </Typography>
                <IconButton
                  onClick={handleNextPage}
                  disabled={currentPage === totalPages - 1}
                  size="small"
                >
                  <ChevronRight />
                </IconButton>
              </Box>
              <Grid container spacing={2} justifyContent="center">
                {currentModules.map((modulo, idx) => (
                  <Grid item xs={12} sm={6} md={3} key={modulo.nombre ?? idx} display="flex" justifyContent="center">
                    <Button key={modulo.nombre ?? idx} variant={currentModule == modulo.moduloid ? 'contained' : 'tonal'} fullWidth onClick={() => {
                      setCurrentModule(modulo.moduloid);
                    }}>
                      <i className={getModuleIcon(modulo?.moduloid, params) + ' text-[20px]'} />
                      <span style={{ marginLeft: 8 }}>{getModuleName(modulo?.moduloid, params)}</span>
                    </Button>
                  </Grid>
                ))}
              </Grid>
            </Box>
            {/* Tabla de submódulos y accesos */}
            <Box mb={3}>
              <Box display="flex" justifyContent="space-between" alignItems="center">
                <Box>
                  <Typography variant="subtitle1" gutterBottom>
                    Acceso de {newRole.nombre}
                  </Typography>
                  {(!isAllSelected && nrSubmodulos.filter(s => s.moduloid === currentModule)?.every(submodulo => submodulo.accesos.every(acceso => acceso.isActive)) && (
                    <Typography variant="subtitle1" color="primary">
                      Todos los accesos y acciones deben estar seleccionados
                    </Typography>
                  ))}
                </Box>
                <Box display="flex" alignItems="center" gap={1}>
                  <Checkbox
                    checked={isAllSelected}
                    onChange={e => handleSelectAll(e.target.checked)}
                  />
                  <Typography variant="subtitle1">
                    {isAllSelected ? 'Deseleccionar todo' : 'Seleccionar todo'}
                  </Typography>
                </Box>
              </Box>

              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell></TableCell>
                    {accesos.map((header) => (
                      <TableCell key={header.accesoid} sx={{ width: '60px', padding: '10px', textAlign: 'center' }}>
                        {header.nombre}
                      </TableCell>
                    ))}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {submodulos.length > 0 ?
                    submodulos.map((row) => (
                      <TableRow key={row.submoduloid}>
                        <TableCell>{row.nombre}</TableCell>
                        {accesos.map((acceso) => (
                          <TableCell key={acceso.accesoid} sx={{ width: '50px', padding: '4px', textAlign: 'center' }}>
                            <Box
                              sx={{
                                position: 'relative',
                                display: 'inline-block',
                                '&:hover .actions-tooltip': {
                                  display: row.accionesDtos && row.accionesDtos.length > 0 ? 'block' : 'none'
                                }
                              }}
                            >
                              <Checkbox
                                checked={nrSubmodulos.find(s => s.submoduloid === row.submoduloid)?.accesos.find(a => a.accesoid === acceso.accesoid)?.isActive || false}
                                onChange={() => {
                                  //const submoduloActual = nrSubmodulos.find(s => s.submoduloid === row.submoduloid);

                                  //const accesoActual = !!submoduloActual?.accesos.find(a => a.accesoid === acceso.accesoid)?.isActive;


                                  handleCheckbox(row.submoduloid, acceso.accesoid)

                                  // Si el acceso se activa y tiene acciones, abre el diálogo de acciones
                                  /*if (!accesoActual && row.accionesDtos && row.accionesDtos.length > 0) {
                                    // Buscar el acceso específico
                                    const accionesExistentes = submoduloActual?.accesos.find(a => a.accesoid === acceso.accesoid)?.acciones;
  
                                    const accionesParaDialogo = (accionesExistentes && accionesExistentes.length > 0 && accionesExistentes.some(ac => ac.isActive))
                                      ? accionesExistentes
                                      : row.accionesDtos.filter(accion => accion.accesoid === acceso.accesoid).map(accion => ({
                                        ...accion,
                                        permisoid: 0,
                                        isActive: false,
                                      }));
  
                                    setAcciones(accionesParaDialogo);
                                    setEditingSubmodulo({ submoduloid: row.submoduloid, accesoid: acceso.accesoid });
                                    setOpenAcciones(true)
                                  }*/
                                }}
                              />
                              {row.accionesDtos && row.accionesDtos.length > 0 && (
                                <Box
                                  className="actions-tooltip"
                                  sx={{
                                    display: 'none',
                                    position: 'absolute',
                                    top: '100%',
                                    left: '50%',
                                    transform: 'translateX(-50%)',
                                    backgroundColor: 'background.paper',
                                    border: '1px solid',
                                    borderColor: 'divider',
                                    borderRadius: 1,
                                    padding: 1,
                                    zIndex: 1000,
                                    minWidth: 120,
                                    boxShadow: 2
                                  }}
                                >
                                  <Button
                                    size="small"
                                    variant="text"
                                    onClick={() => {
                                      const submoduloState = nrSubmodulos.find(s => s.submoduloid === row.submoduloid);
                                      const accionesExistentes = submoduloState?.accesos.find(a => a.accesoid === acceso.accesoid)?.acciones;

                                      const accionesParaDialogo = (accionesExistentes && accionesExistentes.length > 0 && accionesExistentes.some(ac => ac.isActive))
                                        ? accionesExistentes
                                        : row.accionesDtos.filter(accion => accion.accesoid === acceso.accesoid).map(accion => ({
                                          ...accion,
                                          permisoid: 0,
                                          isActive: false,
                                        }));

                                      setAcciones(accionesParaDialogo);
                                      setEditingSubmodulo({ submoduloid: row.submoduloid, accesoid: acceso.accesoid });
                                      setOpenAcciones(true);
                                    }}
                                  >
                                    Acciones
                                  </Button>
                                </Box>
                              )}
                            </Box>
                          </TableCell>
                        ))}
                      </TableRow>
                    ))
                    :
                    <Typography variant="subtitle1" gutterBottom>
                      Este módulo no cuenta con submódulos
                    </Typography>
                  }
                </TableBody>
              </Table>
            </Box>
            {/* Botones de acción */}
            <Box display="flex" justifyContent="center" gap={2}>
              <Button variant="contained" color="primary" onClick={sendData}>
                Enviar
              </Button>
              <Button variant="outlined" color="secondary" onClick={handleClose}>
                Cancelar
              </Button>
            </Box>
          </form>
        </CardContent>
      </Dialog>
    </>
  )
}

export default DialogConfigRoles
