'use client'

import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'
import {
  // ToggleButtonGroup,
  // ToggleButton,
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
  Grid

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

  const { empresaId } = JSON.parse(localStorage.getItem('Values')!)

  const [openCreate, setOpenCreate] = useState<boolean>(false)
  const [openCreateOportunidad, setOpenCreateOportunidad] = useState<boolean>(false)
  const [dataOffer, setDataOffer] = useState<OfertasType>()
  const [contenido, setContenido] = useState<OfertaItemsType>()
  const [updateTrigger, setUpdateTrigger] = useState(false)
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
    setUpdateTrigger(!updateTrigger)
    setOpenCreate(false)

    console.log('type', type)
    setAlert({
      message: type == 1 ? 'Se ha modificado la categoria' : 'Se ha agregado una nueva categoria',
      severity: 'success'
    })
    setOpen(true)
  }

  const handleClickOpenOportunidad = (datarow: any, categoriaId: number) => {
    setContenido(datarow)
    updateContenido('categoriaid', categoriaId)
    setOpenCreateOportunidad(true)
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

        // fecha_inicio: prev?.fecha_inicio ?? new Date(),
        // fecha_fin: prev?.fecha_fin ?? new Date(),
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
  }

  const [data, setData] = useState<categoriesWithOffersType[]>([])

  useEffect(() => {
    GetcategoriesWithOffers(empresaId).then(data => {
      console.log('Category-Ofertas: ', data)
      setData(data)
    })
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
        typeId={0}
      />
      <div>
        <Grid container display='flex' justifyContent='end' alignContent={'end'}>
          <Grid item xs={6} display='flex' justifyContent='start'>
            <TextField size='small' id='outlined-basic' label='Buscar' variant='outlined' />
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
                      {/* <i className='iconify' data-icon="'tabler-list" data-width='40' data-height='40'></i> */}
                    </StyledButton>
                  }
                />
                <FormControlLabel
                  value='Cards'
                  control={<StyledRadio />}
                  label={
                    <StyledButton selected={viewFormat === 'Cards'} onClick={() => setSwitcher('Cards')}>
                      <i className='tabler-layout-dashboard' />
                      {/* <i className='iconify' data-icon="'tabler-layout-dashboard" data-width='40' data-height='40'></i> */}
                    </StyledButton>
                  }
                />
              </ButtonGroup>
            </RadioGroup>

            {/* <ToggleButtonGroup
            size='small'
            exclusive
            value={viewFormat}
            onChange={handleviewFormat}
            aria-label='text alignment'
          >
            <ToggleButton value='Table' aria-label='left aligned'>
              <i className='ic-round-list' />
            </ToggleButton>
            <ToggleButton value='Cards' aria-label='center aligned'>
              <i className='ph-squares-four-bold' />
            </ToggleButton>
          </ToggleButtonGroup> */}

            <Button variant='tonal' onClick={() => handleClickOpen(null, 0)} style={{ margin: 10 }}>
              <i className='tabler-circle-plus' />
            </Button>
          </Grid>
          {/* <RadioGroup
            row
            aria-labelledby='demo-row-radio-buttons-group-label'
            name='controlled-radio-buttons-group'
            value={viewFormat}
            onChange={handleviewFormat}
          >
            <ButtonGroup>
              <FormControlLabel value='Table' control={<Radio />} label='ic-round-list' />
              <FormControlLabel value='Cards' control={<Radio />} label='ph-squares-four-bold' />
            </ButtonGroup>
          </RadioGroup> */}
        </Grid>

        {data.length > 0 ? (
          data.map(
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
                            <OptionMenu
                              iconClassName='text-[22px] text-textSecondary step-5'
                              tourProps={5}
                              tourClass='step-6'
                              options={[
                                {
                                  text: 'Crear Contenido',
                                  icon: 'tabler-circle-plus text-[22px]',
                                  menuItemProps: {
                                    className: 'flex items-center gap-2 text-textSecondary',
                                    onClick: () => handleClickOpenOportunidad(null, categoryData.id) //{
                                    //handleClickOpen(row.original, 1)
                                    //}
                                  }
                                },
                                {
                                  text: 'Editar Contenido',
                                  icon: 'tabler-edit text-[22px]',
                                  menuItemProps: {
                                    className: 'flex items-center gap-2 text-textSecondary',
                                    onClick: () => handleClickOpen(categoryData, 1) //{
                                    //handleClickOpen(row.original, 1)
                                    //}
                                  }
                                },
                                {
                                  text: 'Eliminar Contenido',
                                  icon: 'tabler-trash text-[22px]',
                                  menuItemProps: {
                                    className: 'flex items-center gap-2 text-textSecondary',
                                    onClick: async () => {
                                      //await RemoveOfferta({ id: row.original.id, empresaId })
                                      //setUpdateTrigger(prevUpdateTrigger => !prevUpdateTrigger)
                                    }
                                  }
                                }
                              ]}
                            />
                            {/* <Button className='step-9' variant='tonal' onClick={() => handleClickOpen(categoryData, 1)}>
                              Editar
                            </Button>
                            <Button
                              variant='tonal'
                              className='step-2'
                              onClick={() => handleClickOpenOportunidad(null, categoryData.id)}
                            >
                              <i className='tabler-trash '></i>
                              Insertar Contenido
                            </Button> */}
                          </Grid>
                        </Grid>
                      </Grid>
                      <Grid
                        container
                        spacing={2}
                        alignItems='center'
                        style={{ overflowX: 'auto', flexWrap: 'nowrap', paddingBottom: '16px', paddingTop: '16px' }}
                      >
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
                        {viewFormat === 'Cards' &&
                          categoryData.offerts.map(offer => (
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
                                  overflow: 'hidden'
                                }}
                              >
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
                                    <strong>Te esperamos en @nocciolard 😋</strong>
                                  </Typography>
                                  <Typography variant='body2'>
                                    Publicacion: &nbsp; &nbsp; &nbsp; <strong>9/08/2024</strong>{' '}
                                  </Typography>
                                  <Typography variant='body2'>
                                    Creacion: &nbsp; &nbsp; &nbsp; <strong>10/08/2024</strong>{' '}
                                  </Typography>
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
                                  {offer.img1.includes('youtube') ? (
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
                                    <i className='tabler-thumb-up' />0
                                  </div>
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                                    <i className='tabler-thumb-down' /> 0
                                  </div>
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                                    <i className='tabler-brand-hipchat' />0
                                  </div>
                                </div>
                              </div>
                            </Grid>
                          ))}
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
