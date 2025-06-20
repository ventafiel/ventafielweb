import CustomTextField from '@/@core/components/mui/TextField'
import DialogCloseButton from '@/components/utils/DialogCloseButton'
import { createNewRol, GetRolPermiso } from '@/libs/MiEmpresaApi/UserList'
import type { Accesos, Acciones, Modulo, ModulosPermiso, opcionesDto, Submodulos } from '@/types/apps/MiEmpresa/RolesTypes'
import { Box, Button, CardContent, Checkbox, Dialog, DialogTitle, Grid, IconButton, Table, TableBody, TableCell, TableHead, TableRow, Typography } from '@mui/material'
import { ChevronLeft, ChevronRight } from '@mui/icons-material'
import React, { useEffect, useState } from 'react'
import DialogAcciones from './Roles/DialogAcciones'

type Props = {
  open: boolean
  handleClose: () => void
  isEdit?: boolean
  rolid?: number
}

type newRol = {
  usuarioid: number
  rolid: number
  nombre: string
  empresaid: number
  permisos: Array<ModulosPermiso>
}

type Permiso = {
  nombre: string
  permisoid: number
  submoduloid: number
  accesoid: number
  accionid: number | null
  moduloid: number
}

const DialogConfigRoles = ({ open, handleClose, isEdit = false, rolid }: Props) => {
  //IsEdit

  const valor = JSON.parse(localStorage.getItem('Values')!)
  const { modulos } = valor as { modulos: Modulo[] }
  const [currentModule, setCurrentModule] = useState<number>(modulos.length > 0 ? modulos[0].moduloid : 0)
  const [currentPage, setCurrentPage] = useState<number>(0)
  const [submodulos, setSubmodulos] = useState<opcionesDto[]>([])
  const [nrSubmodulos, setNrSubmodulos] = useState<Submodulos[]>([])
  const [editingSubmodulo, setEditingSubmodulo] = useState<{ submoduloid: number; accesoid: number } | null>(null)

  const [iniPermisos, setIniPermisos] = useState<Permiso[]>([])

  const [openAcciones, setOpenAcciones] = useState<boolean>(false)
  const [acciones, setAcciones] = useState<Acciones[]>([])

  const [accesos] = useState<Accesos[]>(
    [
      { accesoid: 1, nombre: 'Ver', acciones: [], isActive: false, permisoid: 0 },
      { accesoid: 2, nombre: 'Modificar', acciones: [], isActive: false, permisoid: 0 },
      { accesoid: 3, nombre: 'Crear', acciones: [], isActive: false, permisoid: 0 },
      { accesoid: 4, nombre: 'Eliminar', acciones: [], isActive: false, permisoid: 0 },
      { accesoid: 5, nombre: 'Exportar', acciones: [], isActive: false, permisoid: 0 }
    ]
  )

  const [newRole, setNewRole] = useState<newRol>({
    rolid: 0,
    nombre: '',
    usuarioid: valor.usuarioid,
    empresaid: valor.empresaId,
    permisos: []
  })

  const sendData = async () => {
    if (newRole.nombre.length < 1) return

    const permisos: ModulosPermiso[] = modulos.map(modulo => {
      const submodsModulo = nrSubmodulos.filter(s => {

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

    if (permisos.length === 0) {
      // Poner alert de muiii
      return
    }

    const deletedPermisoids: number[] = []

    if (isEdit && iniPermisos.length > 0) {
      // Comparar permisos iniciales con los actuales
      iniPermisos.forEach(iniPermiso => {
        const submodulo = nrSubmodulos.find(nrSub => nrSub.submoduloid === iniPermiso.submoduloid);

        if (!submodulo) {
          // El submodulo ya no existe, agregar el permisoid a eliminados
          deletedPermisoids.push(iniPermiso.permisoid);

          return;
        }

        const acceso = submodulo.accesos.find(acc => acc.accesoid === iniPermiso.accesoid);

        if (!acceso || !acceso.isActive) {
          // El acceso ya no está activo, agregar el permisoid a eliminados
          deletedPermisoids.push(iniPermiso.permisoid);

          return;
        }

        // Si es un permiso de acción, verificar si la acción sigue activa
        if (iniPermiso.accionid) {
          const accion = acceso.acciones.find(acc => acc.accionid === iniPermiso.accionid);

          if (!accion || !accion.isActive) {
            deletedPermisoids.push(iniPermiso.permisoid);
          }
        }
      });
    }

    try {
      await createNewRol({
        nombre: newRole.nombre,
        usuarioid: newRole.usuarioid,
        clienteid: valor.clienteId,
        empresaid: newRole.empresaid,
        permisos: permisos,
        rol: rolid ?? 0,
        isEdit: isEdit,
        delPermisos: deletedPermisoids
      }).then(() => {
        handleClose()
      })

    } catch (error) {
      handleClose()

      // Poner alert de muiii
    }
  }

  //Data al editar
  const GetRolPermisos = async () => {
    if (isEdit && rolid && rolid !== 0) {
      try {
        const rolData = await GetRolPermiso({
          rolid: rolid ?? 0,
          empresaid: valor.empresaId
        });

        if (rolData.length > 0) {
          setIniPermisos(rolData);
          setNewRole(prev => ({
            ...prev,
            nombre: rolData[0].nombre
          }));
        }

        // Crear un mapa para agrupar permisos por submodulo y acceso
        const permisosMap = new Map<string, Permiso[]>();

        rolData.forEach((permiso: Permiso) => {
          const key = `${permiso.submoduloid}-${permiso.accesoid}`;

          if (!permisosMap.has(key)) {
            permisosMap.set(key, []);
          }

          permisosMap.get(key)!.push(permiso);
        });

        const submodulosMap = new Map<number, Submodulos>();

        // Procesar cada submodulo
        permisosMap.forEach((permisos, key) => {
          const [submoduloid, accesoid] = key.split('-').map(Number);

          const submoduloInfo = modulos.reduce((acc, m) => {
            const opciones = Array.isArray(m.opcionesDto) ? m.opcionesDto : [m.opcionesDto];


            return [...acc, ...opciones];
          }, [] as opcionesDto[]).find(s => s.submoduloid === submoduloid);

          if (!submoduloInfo) return;

          const accionesSubmodulo = submoduloInfo.accionesDtos || [];

          // Encontrar el permisoid del acceso (permiso sin accionid)
          const accesoPermiso = permisos.find(p => p.accionid === null);
          const permisoidAcceso = accesoPermiso?.permisoid || 0;

          // Mapear acciones con sus permisoid
          const accionesMapeadas = accionesSubmodulo.map((accion: Acciones) => {
            const accionPermiso = permisos.find(p => p.accionid === accion.accionid);


            return {
              ...accion,
              isActive: !!accionPermiso,
              permisoid: accionPermiso?.permisoid || 0
            };
          });

          if (!submodulosMap.has(submoduloid)) {
            // Crear nuevo submodulo
            submodulosMap.set(submoduloid, {
              submoduloid,
              nombre: submoduloInfo.nombre ?? '',
              accesos: accesos.map(a => ({
                ...a,
                isActive: a.accesoid === accesoid,
                permisoid: a.accesoid === accesoid ? permisoidAcceso : 0,
                acciones: a.accesoid === accesoid ? accionesMapeadas : accionesSubmodulo.map((acc: Acciones) => ({ ...acc, isActive: false, permisoid: 0 }))
              }))
            });
          } else {
            // Actualizar submodulo existente
            const existingSubmodulo = submodulosMap.get(submoduloid)!;

            const updatedAccesos = existingSubmodulo.accesos.map(a => {
              if (a.accesoid === accesoid) {
                return {
                  ...a,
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

        // Setear accionesAct con todas las acciones activas
        const todasLasAccionesActivas: Acciones[] = [];

        submodulosArray.forEach(submodulo => {
          submodulo.accesos.forEach(acceso => {
            acceso.acciones.forEach(accion => {
              if (accion.isActive && !todasLasAccionesActivas.find(a => a.accionid === accion.accionid)) {
                todasLasAccionesActivas.push(accion);
              }
            });
          });
        });

      } catch (error) {
        console.error('Error', error)
      }
    }
  }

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
    }
  }, [open, isEdit, rolid])


  useEffect(() => {
    if (acciones.length > 0) {
      setNrSubmodulos(prev =>
        prev.map(submodulo => ({
          ...submodulo,
          accesos: submodulo.accesos.map(acceso => ({
            ...acceso,
            acciones: acciones.map(acc => ({
              ...acc,
            }))
          }))
        }))
      );
    }
  }, [acciones])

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
      setEditingSubmodulo(null);
    }
  }, [acciones, editingSubmodulo])

  const handleCheckbox = (submoduloid: number, accesoid: number) => {
    setNrSubmodulos(prev => {
      const existingSubmodulo = prev.find(s => s.submoduloid === submoduloid)
      const submoduloInfo = submodulos.find(s => s.submoduloid === submoduloid)

      if (existingSubmodulo) {
        const updatedAccesos = existingSubmodulo.accesos.map(a =>
          a.accesoid === accesoid ? { ...a, isActive: !a.isActive } : a
        )

        const hasActiveAccess = updatedAccesos.some(a => a.isActive)

        if (!hasActiveAccess) {
          return prev.filter(s => s.submoduloid !== submoduloid)
        }

        return prev.map(s =>
          s.submoduloid === submoduloid
            ? { ...s, accesos: updatedAccesos }
            : s
        )
      } else {
        const newSubmodulo: Submodulos = {
          submoduloid,
          nombre: submoduloInfo?.nombre ?? '',
          accesos: accesos.map(a => ({
            ...a,
            isActive: a.accesoid === accesoid,
            permisoid: 0,
            acciones: submoduloInfo?.accionesDtos.map(dto => ({ ...dto, isActive: false, permisoid: 0 })) || []
          }))
        }

        return [...prev, newSubmodulo]
      }
    })
  }

  useEffect(() => {
    if (currentModule != 0) {
      const found = modulos.find(modulo => modulo.moduloid == currentModule)

      if (found) {
        const opciones = Array.isArray(found.opcionesDto)
          ? found.opcionesDto
          : [found.opcionesDto]

        setSubmodulos(opciones)
      }
    }
  }, [currentModule])

  useEffect(() => {
    if (open && modulos.length > 0 && currentModule === 0) {
      setCurrentModule(modulos[0].moduloid)
    }
  }, [open, modulos])

  const modulesPerPage = 10
  const totalPages = Math.ceil(modulos.length / modulesPerPage)
  const startIndex = currentPage * modulesPerPage
  const endIndex = startIndex + modulesPerPage
  const currentModules = modulos.slice(startIndex, endIndex)

  const handleNextPage = () => {
    if (currentPage < totalPages - 1) {
      setCurrentPage(currentPage + 1)
    }
  }

  const handlePrevPage = () => {
    if (currentPage > 0) {
      setCurrentPage(currentPage - 1)
    }
  }

  return (
    <>
      <DialogAcciones
        open={openAcciones}
        handleClose={() => setOpenAcciones(false)}
        acciones={acciones}
        setAcciones={(e) => setAcciones(e)}
      />
      <Dialog onClose={handleClose} open={open} maxWidth="md" fullWidth sx={{ '& .MuiDialog-paper': { overflowX: 'hidden' } }}>
        <DialogTitle>
          <Typography variant="h4" align="center">
            Agregar nuevo rol
          </Typography>
          <DialogCloseButton onClick={handleClose} />
        </DialogTitle>
        <CardContent >
          <form>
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
                    <Button key={modulo.nombre ?? idx} variant={currentModule == modulo.moduloid ? 'contained' : 'tonal'} fullWidth onClick={() => setCurrentModule(modulo.moduloid)}>
                      {modulo.nombre}
                    </Button>
                  </Grid>
                ))}
              </Grid>
            </Box>


            <Box mb={3}>
              <Typography variant="subtitle1" gutterBottom>
                Acceso de {newRole.nombre}
              </Typography>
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
                            <Checkbox
                              size="small"
                              checked={nrSubmodulos.find(s => s.submoduloid === row.submoduloid)?.accesos.find(a => a.accesoid === acceso.accesoid)?.isActive || false}
                              onChange={() => {
                                const submoduloState = nrSubmodulos.find(s => s.submoduloid === row.submoduloid);
                                const isCurrentlyActive = !!submoduloState?.accesos.find(a => a.accesoid === acceso.accesoid)?.isActive;

                                handleCheckbox(row.submoduloid, acceso.accesoid)

                                if (!isCurrentlyActive && row.accionesDtos && row.accionesDtos.length > 0) {
                                  const accionesExistentes = submoduloState?.accesos.find(a => a.accesoid === acceso.accesoid)?.acciones;

                                  const accionesParaDialogo = (accionesExistentes && accionesExistentes.length > 0)
                                    ? accionesExistentes
                                    : row.accionesDtos.map(accion => ({
                                      ...accion,
                                      permisoid: 0,
                                      isActive: false,
                                    }));

                                  setAcciones(accionesParaDialogo);
                                  setEditingSubmodulo({ submoduloid: row.submoduloid, accesoid: acceso.accesoid });
                                  setOpenAcciones(true)
                                }
                              }}
                            />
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
