'use client'
import Typography from '@mui/material/Typography'
import { useState, useEffect } from 'react'
import CustomTextField from '@core/components/mui/TextField'

import type { Breakpoint } from '@mui/material'
import { Avatar, FormControlLabel, Grid, Switch } from '@mui/material'

import CardContent from '@mui/material/CardContent'

import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import Button from '@mui/material/Button'
import MenuItem from '@mui/material/MenuItem'

import DialogCloseButton from '@components/utils/DialogCloseButton'
import AppReactDatepicker from '@/libs/styles/AppReactDatepicker'
import type { OfertaItemsType } from '@/types/apps/Offers/OfertaItems'
import { GetOffertas } from '@/libs/OffersApi/categoriaRequest'
import { InsertOffert, UpdateOffert } from '@/libs/OffersApi/ofertaRequest'

type PropCreate = {
  open: boolean
  onClose: () => void
  onCloseUpdate: () => void
  data?: OfertaItemsType
  typeId: number
}

const DialogCrearOportunidad = ({ open, onClose, onCloseUpdate, data, typeId }: PropCreate) => {
  const { empresaId } = JSON.parse(localStorage.getItem('Values')!)

  const [itemsSelected, setItemsSelected] = useState<OfertaItemsType[]>([])

  const [nombre, setNombre] = useState<string>('')

  // const [estado, setEstado] = useState<string>('')

  const [checked, setChecked] = useState(false)
  const [categoriaId, setCategoriaId] = useState<string>('')
  const [initDate, setInitDate] = useState<Date | null | undefined>(null)
  const [endDate, setEndDate] = useState<Date | null | undefined>(null)
  const [descripcion, setDescripcion] = useState<string>('')
  const [img, setImg] = useState<string>('')

  useEffect(() => {
    setNombre(...[String(data ? data.nombre : '')])
    setCategoriaId(...[String(data ? data.categoriaid : '')])
    setInitDate(...[data ? data.fecha_inicio : null])
    setEndDate(...[data ? data.fecha_fin : null])
    setDescripcion(...[String(data ? data.descripcion : '')])
    setImg(...[String(data ? data.img1 : '')])

    setChecked(data?.fecha_fin && data?.fecha_inicio ? true : false)
  }, [data])

  const [fullWidth] = useState<boolean>(true)
  const [maxWidth] = useState<Breakpoint>('md')

  const Title = typeId == 0 ? 'Crear Contenido' : 'Editar Contenido'

  useEffect(() => {
    GetOffertas(empresaId).then(response => {
      const data = response

      setItemsSelected(data)
    })
  }, [])

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setInitDate(null)
    setEndDate(null)
    setChecked(event.target.checked)
  }

  const handleCloseUpdate = () => {
    const request = {
      id: data?.id,
      empresaid: empresaId,
      nombre: nombre,
      categoriaid: Number(categoriaId),
      descripcion: descripcion,
      fecha_inicio: initDate,
      fecha_fin: endDate,
      img1: img,
      estado: 'INA'
    }

    if (typeId == 0) {
      InsertOffert(request)
    } else {
      UpdateOffert(request)
    }

    onCloseUpdate()
  }

  const handlePostCloseUpdate = () => {
    const request = {
      id: data?.id,
      empresaid: empresaId,
      nombre: nombre,
      categoriaid: Number(categoriaId),
      descripcion: descripcion,
      fecha_inicio: initDate,
      fecha_fin: endDate,
      img1: img,
      estado: 'ACT'
    }

    if (typeId == 0) {
      InsertOffert(request)
    } else {
      UpdateOffert(request)
    }

    onCloseUpdate()
  }

  const handleClose = () => {
    onClose()
  }

  // const menuItems = [
  //   {
  //     id: '1',
  //     nombre: 'Navidad'
  //   }
  // ]

  // const handleFileChange = (event: any) => {
  //   const file = event.target.files[0]

  //   console.log(file)

  //   // Aquí podrías hacer algo con el archivo seleccionado, como subirlo al servidor
  // }

  // const handleLinkChange = (event: any) => {
  //   const youtubeLink = event.target.value

  //   console.log(youtubeLink)
  // }

  return (
    <>
      <Dialog
        onClose={handleClose}
        aria-labelledby='customized-dialog-title'
        open={open}
        maxWidth={maxWidth}
        fullWidth={fullWidth}
      >
        <DialogTitle
          id='customized-dialog-title'
          sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative' }}
        >
          <Typography variant='h3' component='span'>
            {Title}
          </Typography>
          <DialogCloseButton
            onClick={handleClose}
            disableRipple
            sx={{ position: 'absolute', top: '8px', right: '8px' }}
          >
            <i className='tabler-x' />
          </DialogCloseButton>
        </DialogTitle>

        <DialogContent>
          <CardContent>
            <Grid container spacing={2} display='flex' justifyContent='center' alignItems='center'>
              <Grid container xs={12} sm={12} md={12} lg={12} marginLeft={'50px'}>
                <Grid item xs={12} sm={8} md={6} lg={6}>
                  <Typography>Nombre Contenido</Typography>
                  <CustomTextField value={nombre} onChange={e => setNombre(e.target.value)} className='is-[300px]' />
                </Grid>

                <Grid item xs={12} sm={8} md={6} lg={6}>
                  <Typography>Categoria</Typography>
                  <CustomTextField
                    select
                    fullWidth
                    id='select-plan'
                    value={categoriaId}
                    placeholder='Selecciona una categoria'
                    onChange={e => setCategoriaId(e.target.value)}
                    SelectProps={{ displayEmpty: true }}
                  >
                    {itemsSelected.map(item => (
                      <MenuItem key={item.id} value={item.id}>
                        {item.nombre}
                      </MenuItem>
                    ))}
                  </CustomTextField>
                </Grid>

                <Grid item xs={12} sm={12} md={12} lg={12}>
                  <FormControlLabel
                    control={<Switch defaultChecked checked={checked} onChange={handleChange} />}
                    label='Programar contenido'
                  />
                </Grid>

                {checked && (
                  <>
                    <Grid item xs={12} sm={8} md={6} lg={6}>
                      <Typography>Fecha de Inicio</Typography>
                      <AppReactDatepicker
                        boxProps={{ className: 'is-full' }}
                        selected={initDate}
                        className='is-[300px]'
                        placeholderText='YYYY-MM-DD'
                        dateFormat={'yyyy-MM-dd'}
                        onChange={(date: Date) => setInitDate(date)}
                        customInput={<CustomTextField fullWidth />}
                      />
                    </Grid>

                    <Grid item xs={12} sm={8} md={6} lg={6}>
                      <Typography>Fecha de Fin</Typography>
                      <AppReactDatepicker
                        boxProps={{ className: 'is-full' }}
                        selected={endDate}
                        className='is-[300px]'
                        placeholderText='YYYY-MM-DD'
                        dateFormat={'yyyy-MM-dd'}
                        onChange={(date: Date) => setEndDate(date)}
                        customInput={<CustomTextField fullWidth />}
                      />
                    </Grid>
                  </>
                )}
              </Grid>

              <Grid item xs={12} sm={8} md={12} lg={12} marginLeft={'50px'}>
                <Typography>Descipcion</Typography>
                <CustomTextField
                  rows={4}
                  multiline
                  value={descripcion}
                  onChange={e => setDescripcion(e.target.value)}
                  defaultValue=''
                  id='textarea-outlined-static'
                  className='is-[700px]'
                />
              </Grid>

              <Grid
                container
                spacing={0}
                display='flex'
                justifyContent='center'
                alignItems='center'
                marginTop={'20px'}
                style={{ border: '1px dashed #e0e0e0', padding: '20px', width: '100%' }}
              >
                <Grid
                  item
                  xs={12}
                  md={4}
                  display='flex'
                  flexDirection='column'
                  justifyContent='center'
                  alignContent='center'
                  textAlign='center'
                  alignItems='center'
                  marginTop={'20px'}
                >
                  <Avatar variant='rounded' className='mbe-3'>
                    <i className='tabler-camera-plus' />
                  </Avatar>
                  <div>
                    <Typography variant='h4' style={{ fontSize: '15px', marginBottom: '10px' }}>
                      Imagen, Video o Link de video de Youtube
                    </Typography>
                    <CustomTextField value={img} onChange={e => setImg(e.target.value)} className='is-[300px]' />
                    {/* <input type='file' accept='image/*, video/*' onChange={handleFileChange} /> */}
                    {/* Opcional: campo para ingresar el enlace de YouTube */}
                    {/* <input type="text" onChange={handleLinkChange} /> */}
                    {/* <Button type='file' variant='tonal' color='primary'>
                      Buscar imagen
                    </Button> */}

                    {/* <Typography variant='h4' style={{ fontSize: '15px', marginBottom: '10px' }}>
                      Imagen, Video o Link de video de Youtube
                    </Typography>
                    <Button variant='tonal' color='primary'>
                      Subir
                    </Button> */}
                  </div>
                </Grid>
              </Grid>

              <Grid
                item
                container
                display='flex'
                justifyContent='center'
                alignItems='center'
                width={'650px'}
                marginTop={'20px'}
              >
                <Grid item xs={12} sm={8} md={6} lg={3}>
                  <Button onClick={handleClose} variant='tonal' color='secondary'>
                    Descartar
                  </Button>
                </Grid>
                <Grid item xs={12} sm={8} md={6} lg={3}>
                  <Button onClick={handleCloseUpdate} variant='tonal'>
                    Guardar Oferta
                  </Button>
                </Grid>
                <Grid item xs={12} sm={8} md={6} lg={3}>
                  <Button onClick={handlePostCloseUpdate} variant='tonal'>
                    Publicar Oferta
                  </Button>
                </Grid>
              </Grid>
            </Grid>
          </CardContent>
        </DialogContent>
      </Dialog>
    </>
  )
}

export default DialogCrearOportunidad
