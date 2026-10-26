'use client'

import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'
import {
  Alert,
  Snackbar,

  // TableContainer,
  // Table,
  // TableHead,
  // TableBody,
  // TableRow,
  // TableCell,
  // IconButton,
  Radio,
  RadioGroup,
  FormControlLabel,
  ButtonGroup,
  Button,
  TextField,

  //Paper,
  Grid,


  // Box
} from '@mui/material'

// import type { MouseEvent } from 'react'
import type { categoriesWithOffersType } from '@/types/apps/Offers/categoriesWithOffers'

// import TablePagination from '@mui/material/TablePagination'
// import TablePaginationComponent from '@components/TablePaginationComponent'
import { GetcategoriesWithOffers } from '@/libs/OffersApi/categoriaRequest'

import { useState, useEffect } from 'react'
import DialogCrearOferta from '@/components/Offers/DialogCrearOferta'
import DialogCreateOportunidad from '@/components/Offers/DialogCrearOportunidad'
import type { OfertasType } from '@/types/apps/Offers/Oferta'
import type { OfertaItemsType } from '@/types/apps/Offers/OfertaItems'
import type { SnackbarCloseReason } from '@mui/material'
import { useTour } from '@reactour/tour'
import TableOffers from '@/components/Offers/TableOffers'
import OptionMenu from '@core/components/option-menu'
import { styled } from '@mui/system'
import { InactivarCategory } from '@/libs/OffersApi/categoriaRequest'
import { atom, useAtom } from 'jotai'
import * as React from 'react'

//import type { TooltipProps } from '@mui/material/Tooltip'
//import Tooltip, { tooltipClasses } from '@mui/material/Tooltip'

import { styled as stiledMaterial } from '@mui/material/styles';

import Tooltip, { type TooltipProps, tooltipClasses } from '@mui/material/Tooltip';
import { inactivarOfferta } from '@/libs/OffersApi/ofertaRequest'

// Imports para permisos
import { ACTION_IDS, SUBMODULE_IDS } from '@/const/actionIds'
import PermisosAcciones from '@/components/PermisosAcciones'
import AccionPermisoWrapper from '@/components/AccionPermisoWrapper'

//import { useParams } from 'next/navigation'

// Estilos personalizados para ocultar el Radio tradicional
const StyledRadio = styled(Radio)(() => ({
  display: 'none' // Ocultamos el radio tradicional
}))

// Estilos personalizados para los botones
interface StyledButtonProps {
  selected: boolean
}

const StyledButton = styled(Button)<StyledButtonProps>(({ selected, theme }) => ({
  backgroundColor: selected ? theme.palette.primary.main : theme.palette.grey[300],
  color: selected ? theme.palette.common.white : theme.palette.text.primary,
  borderColor: selected ? theme.palette.primary.main : theme.palette.grey[300],
  '&:hover': {
    backgroundColor: selected ? theme.palette.primary.dark : theme.palette.grey[400]
  }
}))

// const Item = styled(Paper)(({ theme }) => ({
//   backgroundColor: '#fff',
//   ...theme.typography.body2,
//   padding: theme.spacing(1),
//   textAlign: 'center',
//   color: theme.palette.text.secondary,
//   ...theme.applyStyles('dark', {
//     backgroundColor: '#1A2027'
//   })
// }))

const HtmlTooltip = stiledMaterial(({ className, ...props }: TooltipProps) => (
  <Tooltip {...props} classes={{ popper: className }} />
))(({ theme }) => ({
  [`& .${tooltipClasses.tooltip}`]: {
    backgroundColor: '#f5f5f9',
    color: 'rgba(0, 0, 0, 0.87)',
    maxWidth: 500,
    fontSize: theme.typography.pxToRem(12),  // Aquí asegúrate de que theme esté bien tipado
    border: '1px solid #dadde9',
  },
}));

export const ListadoUpdateTrigger = atom(false)

function Listado() {
  //const [selectedValue, setSelectedValue] = useState<string>('Cards')
  const { setIsOpen, setCurrentStep } = useTour()

  // TOUR
  const isTourOpen = localStorage.getItem('isTourOpen') === 'true'

  useEffect(() => {
    if (isTourOpen) {
      setIsOpen(true)

      setCurrentStep(0)
    }
  }, [isTourOpen, setIsOpen, setCurrentStep])

  const { empresaId, usuarioid } = JSON.parse(localStorage.getItem('Values')!)

  const [openCreate, setOpenCreate] = useState<boolean>(false)
  const [openCreateOportunidad, setOpenCreateOportunidad] = useState<boolean>(false)
  const [dataOffer, setDataOffer] = useState<OfertasType>()
  const [contenido, setContenido] = useState<OfertaItemsType>()
  const [updateTrigger, setUpdateTrigger] = useAtom(ListadoUpdateTrigger)
  const [type, setType] = useState(0)

  const [alert, setAlert] = useState<{ message: string; severity: 'success' | 'error' | 'info' | 'warning' } | null>(
    null
  )

  const [open, setOpen] = useState(false)

  const [viewFormat, setViewFormat] = useState<string | null>('Cards')

  const handleClickOpen = (rowdata: any, type: number) => {
    setType(type)
    setDataOffer(rowdata)
    setOpenCreate(true)
  }

  const handleClose = () => {
    setOpenCreate(false)
  }

  const handleCloseUpdate = (type: number) => {
    ; `setUpdateTrigger(!updateTrigger)`
    setOpenCreate(false)

    console.log('type', type)
    setAlert({
      message: type == 1 ? 'Se ha modificado la categoria' : 'Se ha agregado una nueva categoria',
      severity: 'success'
    })
    setOpen(true)
    setUpdateTrigger(!updateTrigger)
  }

  const handleClickOpenOportunidad = (datarow: any, categoriaId: number, type: number) => {
    if (type !== 1) {
      setContenido(datarow)
      updateContenido('categoriaid', categoriaId)
      setOpenCreateOportunidad(true)
      setType(type)
    } else {
      setType(type)
      setContenido(datarow)
      setOpenCreateOportunidad(true)
    }

  }

  const updateContenido = (key: keyof OfertaItemsType, value: any) => {
    console.log()
    setContenido((prev: OfertaItemsType | undefined) => {
      return {
        ...prev,
        id: prev?.id ?? 0,
        empresaid: prev?.empresaid ?? 0,
        categoriaid: prev?.categoriaid ?? 0,
        descripcion: prev?.descripcion ?? '',

        fecha_inicio: prev?.fecha_inicio ?? new Date(),
        fecha_fin: prev?.fecha_fin ?? new Date(),
        img1: prev?.img1 ?? '',
        estado: prev?.estado ?? '',
        nombre: prev?.nombre ?? '',
        renglon: prev?.renglon ?? '',
        img2: prev?.img2 ?? '',
        [key]: value
      }
    })

    console.log(contenido, 'value: ', value)
  }

  const handleCloseOportunidad = () => {
    setOpenCreateOportunidad(false)
  }

  const handleCloseUpdateOportunidad = () => {
    setUpdateTrigger(!updateTrigger)
    setOpenCreateOportunidad(false)

    setAlert({ message: 'Se agrego un nuevo contenido', severity: 'success' })
    setOpen(true)
    getData()
  }

  const [data, setData] = useState<categoriesWithOffersType[]>([])
  const [filtereddata, setfilteredData] = useState<categoriesWithOffersType[]>([])

  const getData = () => {
    GetcategoriesWithOffers(empresaId).then(data => {
      setData(data)
      setfilteredData(data)
    })
  }

  useEffect(() => {
    getData()
  }, [empresaId, updateTrigger])

  const handleCloseSnackbar = (event?: React.SyntheticEvent | Event, reason?: SnackbarCloseReason) => {
    if (reason === 'clickaway') {
      return
    }

    setOpen(false)
  }

  // const handleviewFormat = (event: MouseEvent<HTMLElement>, newViewFormat: string | null) => {
  //   setViewFormat(newViewFormat)
  // }

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setViewFormat(event.target.value)
  }

  const setSwitcher = (value: string) => {
    setViewFormat(value)
  }

  const filteringCategory = (event: React.ChangeEvent<HTMLInputElement>) => {
    console.log('category data: ', data, 'filter event: ', event.target.value)

    const value = event.target.value
    let filtered_data: categoriesWithOffersType[]

    if (!value) {
      filtered_data = data
    } else {
      filtered_data = data.filter(cat => cat.nombre.toLowerCase().includes(event.target.value.toLowerCase()))
    }

    setfilteredData(filtered_data)
  }

  const filteringContenido = (event: React.ChangeEvent<HTMLInputElement>, categoryId: number) => {
    console.log('contenido data: ', data, 'categoryId: ', categoryId, 'filter event: ', event.target.value)

    const value = event.target.value // Valor del campo de texto
    let filtered_data: categoriesWithOffersType[] // Para almacenar el resultado filtrado
    let index: number

    // Si el valor está vacío, restaurar la lista original
    if (!value) {
      filtered_data = [...data]
    } else {
      // Buscar el índice de la categoría con el ID proporcionado
      filtered_data = [...data]
      index = filtered_data.findIndex(cat => cat.id === categoryId)

      console.log('categoria selected: ', filtered_data[index], 'index: ', index)

      // Crear una copia de las ofertas filtradas (evitar mutaciones directas)

      filtered_data[index] = {
        ...filtered_data[index],
        offerts: filtered_data[index].offerts.filter(offer => offer.nombre.toLowerCase().includes(value.toLowerCase()))
      }

      console.log('categoria selected after: ', filtered_data[index])
    }

    // Actualizar el estado con los datos filtrados
    setfilteredData(filtered_data)
  }

  // const filteringContenido = (event: React.ChangeEvent<HTMLInputElement>, categoryId: number) => {
  //   console.log('contenido data: ', data, 'categoryId: ', categoryId, 'filter event: ', event.target.value)

  //   const value = event.target.value
  //   let filtered_data: categoriesWithOffersType[]
  //   let index: number

  //   if (!value) {
  //     filtered_data = filtereddata
  //   } else {
  //     index = filtereddata.findIndex(cat => cat.id === categoryId)

  //     console.log('categoria selected: ', filtereddata[index], 'index: ', index)
  //     filtereddata[index].offerts = filtereddata[index].offerts.filter(offer =>
  //       offer.nombre.toLowerCase().includes(value.toLowerCase())
  //     )
  //     filtered_data = filtereddata

  //     console.log('categoria selected after: ', filtered_data[index])
  //   }

  //   setfilteredData(filtered_data)
  // }

  interface FormatDate {
    (dateStr: string | undefined | null): string;
  }

  const formatDate: FormatDate = (dateStr) => {
    if (!dateStr) return 'N/A';
    const datePart = dateStr.split('T')[0];
    const [year, month, day] = datePart.split('-');

    return `${day}/${month}/${year}`;
  };


  return (
    <>
      <Snackbar
        open={open}
        autoHideDuration={4000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert onClose={handleCloseSnackbar} severity={alert?.severity} variant='filled' sx={{ width: '100%' }}>
          {alert?.message}
        </Alert>
      </Snackbar>
      <DialogCrearOferta
        open={openCreate}
        onClose={handleClose}
        onCloseUpdate={handleCloseUpdate}
        data={dataOffer}
        type={type}
      />
      <DialogCreateOportunidad
        open={openCreateOportunidad}
        onClose={handleCloseOportunidad}
        onCloseUpdate={handleCloseUpdateOportunidad}
        data={contenido}
        typeId={type}
      />
      <div>
        <Grid container display='flex' justifyContent='end' alignContent={'end'}>
          <Grid item xs={6} display='flex' justifyContent='start'>
            <TextField
              size='small'
              id='outlined-basic'
              label='Buscar Categoria'
              variant='outlined'
              onInput={filteringCategory}
            />
          </Grid>
          <Grid item xs={6} display='flex' justifyContent='end'>
            <RadioGroup row value={viewFormat} onChange={handleChange}>
              <ButtonGroup>
                <FormControlLabel
                  value='Table'
                  control={<StyledRadio />}
                  label={
                    <StyledButton selected={viewFormat === 'Table'} onClick={() => setSwitcher('Table')}>
                      <i className='tabler-list' />
                    </StyledButton>
                  }
                />
                <FormControlLabel
                  value='Cards'
                  control={<StyledRadio />}
                  label={
                    <StyledButton selected={viewFormat === 'Cards'} onClick={() => setSwitcher('Cards')}>
                      <i className='tabler-layout-dashboard' />
                    </StyledButton>
                  }
                />
              </ButtonGroup>
            </RadioGroup>

            <AccionPermisoWrapper
              submoduloId={SUBMODULE_IDS.CONTENIDO}
              accionId={ACTION_IDS.CREAR_CONTENIDO}
            >
              <Button variant='tonal' onClick={() => handleClickOpen(null, 0)} style={{ margin: 10 }}>
                <i className='tabler-circle-plus' />
              </Button>
            </AccionPermisoWrapper>
          </Grid>
        </Grid>

        {filtereddata.length > 0 ? (
          [...filtereddata].reverse().map(
            categoryData =>
              categoryData.estado == 'ACT' && (
                <Card key={categoryData.id} style={{ marginBottom: '20px' }}>
                  <CardContent>
                    <Grid container spacing={6}>
                      <Grid item xs={12}>
                        <Grid container spacing={1}>
                          <Grid item xs={6} display='flex'>
                            <Typography fontSize={18} fontWeight={500}>
                              {categoryData.nombre}
                            </Typography>
                          </Grid>
                          <Grid item xs={6} display='flex' justifyContent='end' gap={3}>
                            <PermisosAcciones
                              submoduloId={SUBMODULE_IDS.CONTENIDO}
                              options={[
                                {
                                  text: 'Crear Contenido a esta Categoria',
                                  icon: 'tabler-circle-plus text-[22px]',
                                  accionId: ACTION_IDS.CREAR_CONTENIDO,
                                  menuItemProps: {
                                    className: 'flex items-center gap-2 text-textSecondary',
                                    onClick: () => handleClickOpenOportunidad(null, categoryData.id, 0)
                                  }
                                },
                                {
                                  text: 'Editar Categoria de Contenido',
                                  icon: 'tabler-edit text-[22px]',
                                  accionId: ACTION_IDS.EDITAR_CATEGORIA_OFFERS,
                                  menuItemProps: {
                                    className: 'flex items-center gap-2 text-textSecondary',
                                    onClick: () => handleClickOpen(categoryData, 1)
                                  }
                                },
                                {
                                  text: 'Eliminar Categoria de Contenido',
                                  icon: 'tabler-trash text-[22px]',
                                  accionId: ACTION_IDS.ELIMINAR_CATEGORIA_OFFERS,
                                  menuItemProps: {
                                    className: 'flex items-center gap-2 text-textSecondary',
                                    onClick: async () => {
                                      const { id } = categoryData

                                      await InactivarCategory({ id, empresaId, usuarioid })
                                      setUpdateTrigger(!updateTrigger)
                                    }
                                  }
                                }
                              ]}
                            >
                              {(filteredOptions) => (
                                <OptionMenu
                                  iconClassName='text-[22px] text-textSecondary step-5'
                                  tourProps={5}
                                  tourClass='step-6'
                                  options={filteredOptions}
                                />
                              )}
                            </PermisosAcciones>
                          </Grid>
                        </Grid>
                      </Grid>
                      <Grid
                        container
                        spacing={2}
                        alignItems='center'
                        style={{ overflowX: 'auto', flexWrap: 'nowrap', paddingBottom: '16px', paddingTop: '16px' }}
                      >
                        <Grid item xs={12}>
                          {

                            // params={useParams()}

                            viewFormat === 'Table' && <TableOffers tableData={categoryData.offerts} />

                            /*(
                            <TableContainer component={Paper} style={{ paddingTop: '15px' }}>
                              <Table sx={{ minWidth: 650 }} aria-label='Offers table'>
                                <TableHead>
                                  <TableRow>
                                    <TableCell align='right'>ACCIONES</TableCell>
                                    <TableCell align='right'>CONTENIDO</TableCell>
                                    <TableCell align='right'>VISUALIZACIÓN</TableCell>
                                    <TableCell align='right'>FECHA DE PUBLICACIÓN</TableCell>
                                    <TableCell align='right'>FECHA DE CREACIÓN</TableCell>
                                    <TableCell align='right'>COMENTARIO</TableCell>
                                  </TableRow>
                                </TableHead>
                                <TableBody>
                                  {categoryData.offerts.map(offert => (
                                    <TableRow
                                      key={offert.id}
                                      sx={{ '&:last-child td, &:last-child th': { border: 0 } }}
                                    >
                                      <TableCell align='right'>
                                        <IconButton aria-label='delete'>
                                          <i className='bx:edit' />
                                        </IconButton>
                                      </TableCell>
                                      <TableCell align='right'>Actions</TableCell>
                                      <TableCell align='right'>Actions</TableCell>
                                      <TableCell align='right'>Actions</TableCell>
                                      <TableCell align='right'>Actions</TableCell>
                                      <TableCell align='right'>Actions</TableCell>
                                    </TableRow>
                                  ))}
                                </TableBody>
                              </Table>
                            </TableContainer>
                          )*/
                          }
                          {viewFormat === 'Cards' && (
                            <Grid container xs={12} spacing={2}>
                              <Grid item xs={6} display='flex' justifyContent='start' style={{ marginLeft: '10px' }}>
                                <TextField
                                  size='small'
                                  id='outlined-basic'
                                  label='Buscar Contenido'
                                  variant='outlined'
                                  onInput={(event: React.ChangeEvent<HTMLInputElement>) => filteringContenido(event, categoryData.id)}
                                />
                              </Grid>
                            </Grid>
                          )}

                          {viewFormat === 'Cards' && (
                            <Grid
                              container
                              xs={12}
                              spacing={2}
                              alignItems='center'
                              style={{
                                overflowX: 'auto',
                                flexWrap: 'nowrap',
                                paddingBottom: '16px',
                                paddingTop: '16px'
                              }}
                            >
                              {categoryData.offerts.map(offer => (
                                <Grid item key={offer.id}>
                                  <div
                                    className='card'
                                    style={{
                                      width: '259px',
                                      height: '409px',
                                      display: 'flex',
                                      flexDirection: 'column',
                                      alignItems: 'center',
                                      backgroundColor: '#436CFF29',
                                      borderRadius: '16px',
                                      boxShadow: '0 4px 8px rgba(0,0,0,0.1)',
                                      padding: '40px',
                                      marginLeft: '10px',
                                      overflow: 'hidden',
                                      position: 'relative'
                                    }}
                                  >
                                    <div style={{ position: 'absolute', top: 12, right: 12, zIndex: 2 }}>
                                      <PermisosAcciones
                                        submoduloId={SUBMODULE_IDS.CONTENIDO}
                                        options={[
                                          {
                                            text: 'Editar Contenido',
                                            icon: 'tabler-edit text-[22px]',
                                            accionId: ACTION_IDS.EDITAR_CONTENIDO,
                                            menuItemProps: {
                                              className: 'flex items-center gap-2 text-textSecondary',
                                              onClick: async () => {
                                                handleClickOpenOportunidad(offer, 0, 1)
                                              }
                                            }
                                          },
                                          {
                                            text: 'Eliminar Contenido',
                                            icon: 'tabler-trash text-[22px]',
                                            accionId: ACTION_IDS.ELIMINAR_CONTENIDO,
                                            menuItemProps: {
                                              className: 'flex items-center gap-2 text-textSecondary',
                                              onClick: async () => {
                                                await inactivarOfferta({ id: offer.id, empresaId: offer.empresaid, usuarioid: usuarioid })
                                                setUpdateTrigger(!updateTrigger)
                                              }
                                            }
                                          }
                                        ]}
                                      >
                                        {(filteredOptions) => (
                                          <OptionMenu
                                            iconClassName='text-[22px] text-textSecondary step-5'
                                            tourProps={5}
                                            tourClass='step-6'
                                            options={filteredOptions}
                                          />
                                        )}
                                      </PermisosAcciones>
                                    </div>
                                    <div
                                      className='card-title'
                                      style={{
                                        width: '220px',
                                        marginTop: '-25px',
                                        textAlign: 'left',
                                        fontSize: '18px',
                                        fontWeight: 'bold',
                                        boxSizing: 'border-box'
                                      }}
                                    >
                                      <Typography variant='h6'>
                                        <HtmlTooltip
                                          title={
                                            <React.Fragment>
                                              <Typography color='inherit'>
                                                <h3>{offer.nombre}</h3>
                                              </Typography>
                                            </React.Fragment>
                                          }
                                          placement='top'
                                        >
                                          <h3 style={{ width: '200px' }}>
                                            {offer.nombre.length > 20
                                              ? offer.nombre.slice(0, 20) + '...'
                                              : offer.nombre}
                                          </h3>
                                        </HtmlTooltip>

                                        <HtmlTooltip
                                          title={
                                            <React.Fragment>
                                              <p style={{ fontWeight: 600, fontSize: 14 }}>{offer.descripcion}</p>
                                            </React.Fragment>
                                          }
                                          placement='bottom'
                                        >
                                          <p style={{ width: '200px' }}>
                                            {offer.descripcion.length > 25
                                              ? offer.descripcion.slice(0, 25) + '...'
                                              : offer.descripcion}
                                          </p>
                                        </HtmlTooltip>
                                      </Typography>
                                      <div style={{ lineHeight: '18px', minHeight: '36px' }}>
                                      {
                                        (offer.fecha_inicio == null && offer.fecha_fin == null) ?
                                        <>  
                                      <Typography variant='body2'>
                                        Creacion : <strong>{formatDate(offer.created)}</strong>{' '}
                                      </Typography>
                                        </> :
                                        <>
                                        <Typography variant='body2'>
                                        Publicacion : <strong>{formatDate(offer.fecha_fin)}</strong>{' '}
                                      </Typography>
                                      <Typography variant='body2'>
                                        Creacion : <strong>{formatDate(offer.fecha_inicio)}</strong>{' '}
                                      </Typography>
                                        </>
                                      }                                      
                                    </div>
                                    </div>
                                    <div
                                      className='card-body'
                                      style={{
                                        display: 'flex',
                                        justifyContent: 'center',
                                        alignItems: 'center',
                                        flex: '1 0 auto',
                                        padding: '12px'
                                      }}
                                    >
                                      {offer.img1?.includes('youtube') ? (
                                        <iframe
                                          width='239'
                                          height='257'
                                          src={offer.img1.replace('watch?v=', 'embed/')}
                                          title='YouTube video player'
                                          frameBorder='0'
                                          allow='accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share'
                                          referrerPolicy='strict-origin-when-cross-origin'
                                          allowFullScreen
                                          style={{ borderRadius: '16px' }}
                                        ></iframe>
                                      ) : (
                                        <img
                                          src={offer.img1}
                                          alt={offer.nombre}
                                          width={239}
                                          height={257}
                                          style={{ borderRadius: '16px' }}
                                        />
                                      )}
                                    </div>
                                    <div
                                      className='icon-container'
                                      style={{
                                        display: 'flex',
                                        justifyContent: 'center',
                                        alignItems: 'center',
                                        gap: '10px'
                                      }}
                                    >
                                      <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                                        <i className='tabler-thumb-up' />{offer.likes > 0 ? offer.likes : 0}
                                      </div>
                                      <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                                        <i className='tabler-thumb-down' />{offer.likes < 0 ? Math.abs(offer.likes) : 0}
                                      </div>
                                      <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                                        <i className='tabler-brand-hipchat' />{offer.comments}
                                      </div>
                                    </div>
                                  </div>
                                </Grid>
                              ))}
                            </Grid>
                          )}
                        </Grid>
                      </Grid>
                    </Grid>
                  </CardContent>
                </Card>
              )
          )
        ) : (
          <div>No hay nada que mostrar</div>
        )}
      </div>
    </>
  )
}

export default Listado
