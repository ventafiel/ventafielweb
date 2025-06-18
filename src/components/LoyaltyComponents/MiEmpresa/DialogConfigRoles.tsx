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

  const [iniPermisos, setIniPermisos] = useState<Permiso[]>([])

  const [openAcciones, setOpenAcciones] = useState<boolean>(false)
  const [acciones, setAcciones] = useState<Acciones[]>([])

  const [accesos] = useState<Accesos[]>(
    [
      { accesoid: 1, nombre: 'Ver', acciones: [], isActive: false },
      { accesoid: 2, nombre: 'Modificar', acciones: [], isActive: false },
      { accesoid: 3, nombre: 'Crear', acciones: [], isActive: false },
      { accesoid: 4, nombre: 'Eliminar', acciones: [], isActive: false },
      { accesoid: 5, nombre: 'Exportar', acciones: [], isActive: false }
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
      iniPermisos.forEach(iniPermiso => {
        const stillExists = nrSubmodulos.some(nrSub =>
          nrSub.submoduloid === iniPermiso.submoduloid &&
          nrSub.accesos.some(acc => acc.accesoid === iniPermiso.accesoid && acc.isActive)
        )

        if (!stillExists) {
          deletedPermisoids.push(iniPermiso.permisoid)
        }
      })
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

        const submodulosMap = new Map<number, Submodulos>();

        rolData.forEach((item: Permiso) => {
          const { submoduloid, accesoid } = item;

          const submoduloInfo = modulos.flatMap(m =>
            Array.isArray(m.opcionesDto) ? m.opcionesDto : [m.opcionesDto]
          ).find(s => s.submoduloid === submoduloid);

          if (!submodulosMap.has(submoduloid)) {
            submodulosMap.set(submoduloid, {
              submoduloid,
              nombre: submoduloInfo?.nombre ?? '',
              accesos: accesos.map(a => ({
                ...a,
                isActive: a.accesoid === accesoid
              }))
            });
          } else {
            const existingSubmodulo = submodulosMap.get(submoduloid)!;

            const updatedAccesos = existingSubmodulo.accesos.map(a => ({
              ...a,
              isActive: a.isActive || a.accesoid === accesoid
            }));

            submodulosMap.set(submoduloid, {
              ...existingSubmodulo,
              accesos: updatedAccesos
            });
          }
        });

        setNrSubmodulos(Array.from(submodulosMap.values()));

      } catch (error) {
        console.error('Error loading role permissions:', error)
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
            isActive: a.accesoid === accesoid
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
      />
      <Dialog onClose={handleClose} open={open} maxWidth="md" fullWidth>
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
                                handleCheckbox(row.submoduloid, acceso.accesoid)

                                if (!nrSubmodulos.find(s => s.submoduloid === row.submoduloid)?.accesos.find(a => a.accesoid === acceso.accesoid)?.isActive) {

                                  setAcciones(submodulos.find(s => s.submoduloid === row.submoduloid)?.accionesDtos || [])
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
