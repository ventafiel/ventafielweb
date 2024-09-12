'use client'

import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Grid from '@mui/material/Grid'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import type { categoriesWithOffersType } from '@/types/apps/Offers/categoriesWithOffers'

import { GetcategoriesWithOffers } from '@/libs/OffersApi/categoriaRequest'

import { useState, useEffect } from 'react'
import DialogCrearOferta from '@/components/Offers/DialogCrearOferta'
import DialogCreateOportunidad from '@/components/Offers/DialogCrearOportunidad'
import type { OfertasType } from '@/types/apps/Offers/Oferta'
import type { OfertaItemsType } from '@/types/apps/Offers/OfertaItems'
import type { SnackbarCloseReason } from '@mui/material'
import { Alert, Snackbar } from '@mui/material'
import { useTour } from '@reactour/tour'

function Listado() {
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
      setData(data)
    })
  }, [empresaId, updateTrigger])

  const handleCloseSnackbar = (event?: React.SyntheticEvent | Event, reason?: SnackbarCloseReason) => {
    if (reason === 'clickaway') {
      return
    }

    setOpen(false)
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
        <Grid container display='flex' justifyContent='end'>
          <Button variant='tonal' onClick={() => handleClickOpen(null, 0)} style={{ margin: 10 }}>
            <i className='tabler-circle-plus' />
          </Button>
        </Grid>

        {data.length > 0 ? (
          data.map(
            categoryData =>
              categoryData.estado == 'ACT' && (
                <Card key={categoryData.id} style={{ marginBottom: '20px' }}>
                  <CardContent>
                    <Grid container spacing={6}>
                      <Grid item xs={12}>
                        <Typography fontSize={18} fontWeight={500}>
                          {categoryData.nombre}
                        </Typography>
                        <Grid
                          container
                          spacing={2}
                          alignItems='center'
                          style={{ overflowX: 'auto', flexWrap: 'nowrap', paddingBottom: '16px' }}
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

                      <Grid item xs={12} display='flex' gap={3}>
                        <Button className='step-9' variant='tonal' onClick={() => handleClickOpen(categoryData, 1)}>
                          Editar
                        </Button>
                        <Button
                          variant='tonal'
                          className='step-2'
                          onClick={() => handleClickOpenOportunidad(null, categoryData.id)}
                        >
                          Insertar Contenido
                        </Button>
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
