'use client'

import { useEffect, useMemo, useState } from 'react'

import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Chip from '@mui/material/Chip'
import CircularProgress from '@mui/material/CircularProgress'
import Grid from '@mui/material/Grid'
import Icon from '@mui/material/Icon'
import LinearProgress from '@mui/material/LinearProgress'
import MenuItem from '@mui/material/MenuItem'
import TablePagination from '@mui/material/TablePagination'
import Typography from '@mui/material/Typography'
import { format } from 'date-fns'
import { useTour } from '@reactour/tour'

import CustomAvatar from '@/@core/components/mui/Avatar'
import CustomTextField from '@core/components/mui/TextField'
import tableStyles from '@core/styles/table.module.css'
import AccionPermisoWrapper from '@/components/AccionPermisoWrapper'
import Buttonexport from '@/components/utils/Buttonexport'
import { ACTION_IDS } from '@/const/actionIds'
import { GetAllActivosByEmpresaId } from '@/libs/RentaApi/ActivosRequest'
import { GetAllRentaActivoSastifacionByActivoId } from '@/libs/Renta/satisfaccion'

type SatisfaccionRow = {
  id: string
  sortId: number
  activoId: number
  rentaId: number
  usuarioId: number
  review: number
  comment: string
  fecha: string | null
  nombreProducto: string
  imagenProducto: string
  nombreCliente: string
  imagenCliente: string
}

const getValue = (item: any, keys: string[], fallback: any = '') => {
  for (const key of keys) {
    if (item?.[key] !== undefined && item?.[key] !== null) return item[key]
  }

  return fallback
}

const toNumber = (value: any, fallback = 0) => {
  const parsed = Number(value)

  return Number.isFinite(parsed) ? parsed : fallback
}

const getRows = (response: any) => {
  if (Array.isArray(response)) return response

  const rows = getValue(response, ['data', 'Data', 'items', 'Items', 'result', 'Result'], [])

  return Array.isArray(rows) ? rows : []
}

const getActivoId = (activo: any) => toNumber(getValue(activo, ['id', 'Id', 'ID', 'activoId', 'ActivoId', 'ActivoID']))

const getActivoName = (activo: any) =>
  getValue(
    activo,
    ['nombre', 'Nombre', 'name', 'Name', 'activoNombre', 'ActivoNombre', 'nombreActivo', 'NombreActivo'],
    'Activo no disponible'
  )

const getActivoImage = (activo: any) =>
  getValue(
    activo,
    ['imagen', 'Imagen', 'image', 'Image', 'imageUrl', 'ImageUrl', 'foto', 'Foto', 'fotoUrl', 'FotoUrl'],
    ''
  )

const getSatisfaccionTime = (row: SatisfaccionRow) => {
  const time = row.fecha ? new Date(row.fecha).getTime() : 0

  return Number.isNaN(time) ? 0 : time
}

const sortRecentSatisfaccion = (rows: SatisfaccionRow[]) =>
  [...rows].sort((a, b) => {
    const idDifference = b.sortId - a.sortId

    if (idDifference !== 0) return idDifference

    return getSatisfaccionTime(b) - getSatisfaccionTime(a)
  })

const normalizeSatisfaccionRow = (item: any, activo: any, index: number): SatisfaccionRow => {
  const activoId = toNumber(getValue(item, ['activoId', 'ActivoId', 'ActivoID'], getActivoId(activo)))
  const rentaId = toNumber(getValue(item, ['rentaId', 'RentaId', 'rentaID']))
  const usuarioId = toNumber(getValue(item, ['usuarioId', 'UsuarioId', 'usuarioID', 'clienteId', 'ClienteId']))
  const id = getValue(item, ['id', 'Id', 'ID'], `${activoId}-${rentaId}-${usuarioId}-${index}`)

  const sortId = toNumber(
    getValue(item, ['satisfaccionId', 'SatisfaccionId', 'calificacionId', 'CalificacionId', 'id', 'Id', 'ID'])
  )

  const review = toNumber(
    getValue(item, ['calificacion', 'Calificacion', 'review', 'Review', 'rating', 'Rating', 'star', 'Star'])
  )

  return {
    id: String(id),
    sortId,
    activoId,
    rentaId,
    usuarioId,
    review,
    comment: getValue(
      item,
      ['commentario', 'Commentario', 'comentario', 'Comentario', 'comment', 'Comment', 'opinion', 'Opinion'],
      ''
    ),
    fecha: getValue(item, ['fecha', 'Fecha', 'createdAt', 'CreatedAt', 'fechaCreacion', 'FechaCreacion'], null),
    nombreProducto: getValue(
      item,
      ['nombreProducto', 'NombreProducto', 'activoNombre', 'ActivoNombre', 'nombreActivo', 'NombreActivo'],
      getActivoName(activo)
    ),
    imagenProducto: getValue(
      item,
      ['imagenProducto', 'ImagenProducto', 'imageUrl', 'ImageUrl', 'fotoProducto', 'FotoProducto'],
      getActivoImage(activo)
    ),
    nombreCliente: getValue(
      item,
      ['nombreCliente', 'NombreCliente', 'cliente', 'Cliente', 'usuario', 'Usuario', 'reviewer', 'Reviewer'],
      usuarioId ? `Usuario ${usuarioId}` : 'Cliente no disponible'
    ),
    imagenCliente: getValue(item, ['imagenCliente', 'ImagenCliente', 'fotoCliente', 'FotoCliente'], '')
  }
}

const hasSatisfaccion = (row: SatisfaccionRow) => row.review > 0 || row.comment.trim().length > 0

const isCurrentWeek = (value: string | null) => {
  if (!value) return false

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return false

  const today = new Date()
  const start = new Date(today)

  start.setDate(today.getDate() - today.getDay())
  start.setHours(0, 0, 0, 0)

  const end = new Date(start)

  end.setDate(start.getDate() + 7)

  return date >= start && date < end
}

const renderStars = (review: number) => {
  const safeReview = Math.max(0, Math.min(5, Math.round(review)))

  if (safeReview === 0) return <Typography>No califico el activo</Typography>

  return (
    <div className='flex items-center'>
      {[1, 2, 3, 4, 5].map(star => (
        <i key={star} className='tabler-star-filled' style={{ color: star <= safeReview ? '#FF9F43' : '#2F2B3D29' }} />
      ))}
    </div>
  )
}

function Satisfaccion() {
  const { setIsOpen, setCurrentStep } = useTour()

  const [data, setData] = useState<SatisfaccionRow[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [globalFilter, setGlobalFilter] = useState('')
  const [reviewFilter, setReviewFilter] = useState('')
  const [page, setPage] = useState(0)
  const [rowsPerPage, setRowsPerPage] = useState(10)

  const valor = typeof window !== 'undefined' ? JSON.parse(localStorage.getItem('Values') || '{}') : {}
  const empresaId = valor?.empresaId

  useEffect(() => {
    const isTourOpen = localStorage.getItem('isTourOpen') === 'true'

    if (isTourOpen) {
      setIsOpen(true)
      setCurrentStep(38)
      localStorage.setItem('currentStep', String(38))
    }
  }, [setCurrentStep, setIsOpen])

  useEffect(() => {
    const loadSatisfaccion = async () => {
      if (!empresaId) return

      try {
        setIsLoading(true)

        // La pantalla de satisfacción de renta se alimenta por activo:
        // primero obtiene los activos de la empresa y luego consulta sus opiniones por activoId.
        const activosResponse = await GetAllActivosByEmpresaId(empresaId)
        const activos = getRows(activosResponse)

        const satisfaccionByActivo = await Promise.all(
          activos.map(async (activo: any) => {
            const activoId = getActivoId(activo)

            if (!activoId) return []

            try {
              const response = await GetAllRentaActivoSastifacionByActivoId(activoId)

              return getRows(response).map((item: any, index: number) => normalizeSatisfaccionRow(item, activo, index))
            } catch (error) {
              console.error(`Error fetching satisfaccion for activo ${activoId}:`, error)

              return []
            }
          })
        )

        setData(sortRecentSatisfaccion(satisfaccionByActivo.flat().filter(hasSatisfaccion)))
      } catch (error) {
        console.error('Error fetching renta satisfaccion:', error)
        setData([])
      } finally {
        setIsLoading(false)
      }
    }

    loadSatisfaccion()
  }, [empresaId])

  // Los filtros y métricas se calculan localmente sobre la data unificada de todos los activos.
  const filteredData = useMemo(() => {
    const search = globalFilter.trim().toLowerCase()

    const filteredRows = data.filter(item => {
      const matchesReview = reviewFilter === '' || Math.round(item.review) === Number(reviewFilter)

      const matchesSearch =
        search === '' ||
        item.nombreProducto.toLowerCase().includes(search) ||
        item.nombreCliente.toLowerCase().includes(search) ||
        item.comment.toLowerCase().includes(search)

      return matchesReview && matchesSearch
    })

    return sortRecentSatisfaccion(filteredRows)
  }, [data, globalFilter, reviewFilter])

  const opinionesPorEstrella = useMemo(
    () =>
      data.reduce(
        (acc, item) => {
          const review = Math.round(item.review)

          if (review >= 1 && review <= 5) acc[review] += 1

          return acc
        },
        { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 } as Record<number, number>
      ),
    [data]
  )

  const totalOpiniones = data.length
  const totalOpinionesSemanal = data.filter(item => isCurrentWeek(item.fecha)).length
  const totalEstrellas = Object.values(opinionesPorEstrella).reduce((a, b) => a + b, 0)

  const promedioEstrellas =
    totalEstrellas > 0
      ? (
          data.reduce((sum, item) => sum + (item.review > 0 ? item.review : 0), 0) /
          data.filter(item => item.review > 0).length
        ).toFixed(1)
      : '0'

  const paginatedData = filteredData.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)

  return (
    <Grid container spacing={3} className='step-39'>
      <Grid item xs={12} sm={6}>
        <Card>
          <CardContent>
            <Grid container spacing={3}>
              <Grid item xs={12} sm={6} className='border-r'>
                <div style={{ display: 'flex', alignItems: 'center', color: '#7367F0' }}>
                  <h2>{promedioEstrellas}&nbsp;</h2>
                  <Icon className='tabler-star-filled' color='primary' />
                </div>
                <Typography style={{ color: 'black' }}>
                  <strong>{totalOpiniones} Opiniones en Total</strong>
                </Typography>
                <Typography>Todas las reseñas son de clientes de renta</Typography>
                <Chip variant='tonal' size='small' color='primary' label={`+${totalOpinionesSemanal} Esta Semana`} />
              </Grid>
              <Grid item xs={12} sm={6}>
                {[5, 4, 3, 2, 1].map(star => {
                  const value = opinionesPorEstrella[star]
                  const percentage = totalEstrellas ? (value / totalEstrellas) * 100 : 0

                  return (
                    <div key={star} className='mbe-4' style={{ display: 'flex', alignItems: 'center' }}>
                      <Typography className='font-medium mbe-1.5'>{star} Estrellas&nbsp;&nbsp;</Typography>
                      <LinearProgress variant='determinate' value={percentage} style={{ width: '63%' }} />
                      <Typography className='font-medium mbe-1.5'>&nbsp;&nbsp;{value}</Typography>
                    </div>
                  )
                })}
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} sm={6}>
        <Card style={{ height: '100%' }}>
          <CardContent className='flex flex-col gap-4 justify-center h-full'>
            <Typography variant='h5'>Satisfacción de Renta</Typography>
            <Typography>{totalOpiniones} comentarios y calificaciones registrados desde la app.</Typography>
            <Typography color='success.main'>
              {totalEstrellas
                ? `${Math.round(((opinionesPorEstrella[4] + opinionesPorEstrella[5]) / totalEstrellas) * 100)}%`
                : '0%'}
              &nbsp; calificaciones positivas
            </Typography>
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12}>
        <Card>
          <div className='flex justify-between flex-col items-start md:flex-row md:items-center p-6 border-bs gap-4'>
            <CustomTextField
              value={globalFilter}
              onChange={event => {
                setGlobalFilter(event.target.value)
                setPage(0)
              }}
              placeholder='Buscar'
              className='is-full sm:is-auto'
            />

            <div className='flex flex-col sm:flex-row is-full sm:is-auto items-start sm:items-center gap-4'>
              <CustomTextField
                select
                value={rowsPerPage}
                onChange={event => {
                  setRowsPerPage(Number(event.target.value))
                  setPage(0)
                }}
                className='is-[70px]'
              >
                <MenuItem value='10'>10</MenuItem>
                <MenuItem value='25'>25</MenuItem>
                <MenuItem value='50'>50</MenuItem>
              </CustomTextField>

              <CustomTextField
                select
                className='is-[100px]'
                SelectProps={{ displayEmpty: true }}
                onChange={event => {
                  setReviewFilter(event.target.value)
                  setPage(0)
                }}
                value={reviewFilter}
              >
                <MenuItem value=''>Todos</MenuItem>
                {[5, 4, 3, 2, 1].map(star => (
                  <MenuItem key={star} value={String(star)}>
                    {star}&nbsp;&nbsp; <Icon className='tabler-star-filled' />
                  </MenuItem>
                ))}
              </CustomTextField>

              <AccionPermisoWrapper accionId={ACTION_IDS.EXPORTAR_SATISFACCION_RENTA}>
                <Buttonexport data={filteredData} />
              </AccionPermisoWrapper>
            </div>
          </div>

          <div className='overflow-x-auto'>
            <table className={tableStyles.table}>
              <thead>
                <tr>
                  <th>Activo</th>
                  <th>Cliente</th>
                  <th>Calificación</th>
                  <th>Fecha</th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  <tr>
                    <td colSpan={4} className='text-center'>
                      <CircularProgress disableShrink />
                    </td>
                  </tr>
                ) : paginatedData.length === 0 ? (
                  <tr>
                    <td colSpan={4} className='text-center'>
                      No hay opiniones disponibles
                    </td>
                  </tr>
                ) : (
                  paginatedData.map(row => (
                    <tr key={row.id}>
                      <td>
                        <div className='flex items-center gap-4'>
                          <CustomAvatar src={row.imagenProducto || undefined} skin='light' size={34} />
                          <Typography color='text.primary' className='font-medium'>
                            {row.nombreProducto}
                          </Typography>
                        </div>
                      </td>
                      <td>
                        <div className='flex items-center gap-4'>
                          <CustomAvatar src={row.imagenCliente || undefined} skin='light' size={34} />
                          <Typography color='text.primary' className='font-medium'>
                            {row.nombreCliente}
                          </Typography>
                        </div>
                      </td>
                      <td>
                        <div className='flex flex-col gap-2'>
                          {renderStars(row.review)}
                          <Typography color='text.primary' className='font-medium whitespace-pre-wrap'>
                            {row.comment || 'Sin comentario'}
                          </Typography>
                        </div>
                      </td>
                      <td>{row.fecha ? format(new Date(row.fecha), 'dd/MM/yyyy') : 'No disponible'}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <TablePagination
            rowsPerPageOptions={[10, 25, 50]}
            count={filteredData.length}
            rowsPerPage={rowsPerPage}
            page={page}
            onPageChange={(_, newPage) => setPage(newPage)}
            onRowsPerPageChange={event => {
              setRowsPerPage(parseInt(event.target.value, 10))
              setPage(0)
            }}
          />
        </Card>
      </Grid>
    </Grid>
  )
}

export default Satisfaccion
