"use client"
import React, { useState, useEffect, useMemo } from 'react'
import Drawer from '@mui/material/Drawer'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import TextField from '@mui/material/TextField'
import Box from '@mui/material/Box'
import FormControl from '@mui/material/FormControl'
import Select from '@mui/material/Select'
import MenuItem from '@mui/material/MenuItem'
// eslint-disable-next-line @typescript-eslint/no-unused-vars
import Divider from '@mui/material/Divider'
import Swal from 'sweetalert2'
import { GetAllActivosByEmpresaId } from '@/libs/RentaApi/ActivosRequest'
import { GetClientes } from '@/libs/ShoppingApi/ClientesRequest'
import CircularProgress from '@mui/material/CircularProgress'
import IconButton from '@mui/material/IconButton'

import { CreateOrder, UpdateOrder } from '@/libs/Renta/ordenes'
import type { AddEventSidebarType } from '@/types/apps/Reservaciones/calendarTypes'

const getSwalTarget = () => document.getElementById('reservaciones-calendar-drawer') as HTMLElement | null

const normalizeStr = (str: string) =>
  String(str || '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')

const getStoredArray = (key: string) => {
  try {
    const raw = localStorage.getItem(key)

    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

const getSelectedCategoriaText = (selected: any) =>
  String(
    selected?.categoriaName ??
    selected?.categoria ??
    selected?.extendedProps?.categoriaName ??
    selected?.extendedProps?.categoria ??
    ''
  ).trim()

const getSelectedCategoriaId = (selected: any) =>
  Number(
    selected?.categoriaId ??
    selected?.CategoriaId ??
    selected?.categoriaActivoId ??
    selected?.extendedProps?.categoriaId ??
    selected?.extendedProps?.CategoriaId ??
    selected?.extendedProps?.categoriaActivoId ??
    0
  )

const getSelectedArticuloId = (selected: any) => {
  const resolvedArt = String(
    selected?.articulo ??
    selected?.extendedProps?.articulo ??
    selected?.activoId ??
    selected?.extendedProps?.activoId ??
    selected?.ActivoId ??
    selected?.extendedProps?.ActivoId ??
    selected?.eventId ??
    selected?.extendedProps?.eventId ??
    ''
  )

  return resolvedArt && resolvedArt !== '0' && resolvedArt !== 'null' && resolvedArt !== 'undefined' ? resolvedArt : ''
}

// Lee el tipo de renta configurado en el activo. Este valor viene del campo nuevo
// ModalidadDeDisponibilidad y no del estado legacy ModalidadRenta.
const normalizeTipoRenta = (value: any): string => {
  const normalizedValue = String(value || '').trim().toUpperCase()

  if (normalizedValue === 'D') return 'D'
  if (normalizedValue === 'DH' || normalizedValue === 'HD') return 'DH'
  if (normalizedValue === 'H') return 'H'

  return ''
}

const getTipoRenta = (item: any): string => {
  return normalizeTipoRenta(
    item?.ModalidadDeDisponibilidad ??
    item?.modalidadDeDisponibilidad ??
    item?.modalidad_de_disponibilidad ??
    item?.disponibilidad_renta ??
    item?.Disponibilidad_Renta ??
    item?.disponibilidadRenta ??
    item?.DisponibilidadRenta
  )
}

const getModalidadFromTipoRenta = (tipoRenta: string): string => {
  if (tipoRenta === 'D') return 'Días'
  if (tipoRenta === 'DH') return 'Ambas'

  return 'Horas'
}

const formatToLocalDateTimeString = (date: any) => {
  if (!date) return ''
  const d = new Date(date)

  if (isNaN(d.getTime())) return ''
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  const hours = String(d.getHours()).padStart(2, '0')
  const minutes = String(d.getMinutes()).padStart(2, '0')

  return `${year}-${month}-${day}T${hours}:${minutes}`
}

const formatToLocalDateTimeSeconds = (date: any) => {
  if (!date) return ''
  const d = new Date(date)

  if (isNaN(d.getTime())) return ''
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  const hours = String(d.getHours()).padStart(2, '0')
  const minutes = String(d.getMinutes()).padStart(2, '0')
  const seconds = String(d.getSeconds()).padStart(2, '0')

  return `${year}-${month}-${day}T${hours}:${minutes}:${seconds}`
}

const formatToLocalDateOnly = (date: any) => {
  if (!date) return ''
  const d = new Date(date)

  if (isNaN(d.getTime())) return ''
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

const AddEventSidebarRenta = (props: AddEventSidebarType) => {
  const {
    calendars,
    calendarApi,
    addEventSidebarOpen,
    handleAddEventSidebarToggle,
    onRefreshEvents
  } = props

  const selected = calendars.selectedEvent

  const [description, setDescription] = useState(() =>
    selected?.description ??
    selected?.notes ??
    selected?.extendedProps?.description ??
    selected?.extendedProps?.descripcion ??
    selected?.extendedProps?.notes ??''
  )

  const [start, setStart] = useState(() => formatToLocalDateTimeString(selected?.start))
  const [end, setEnd] = useState(() => formatToLocalDateTimeString(selected?.end))

  // Campos adicionales según la estructura de eventos de renta, con lógica de pre-selección basada en el evento seleccionado (para edición)
  const [categoria, setCategoria] = useState<string>(() =>
    getSelectedCategoriaText(selected)
  )

  const [articulo, setArticulo] = useState<string>(() => {
    return getSelectedArticuloId(selected)
  })

  const [usuarioReserva, setUsuarioReserva] = useState<string>(() => {
    const resolvedUser = String(
      selected?.usuarioReserva ??
      selected?.extendedProps?.usuarioReserva ??
      selected?.clienteId ??
      selected?.extendedProps?.clienteId ??
      selected?.usuarioId ??
      selected?.extendedProps?.usuarioId ??
      ''
    )

    return resolvedUser && resolvedUser !== 'null' && resolvedUser !== 'undefined' && resolvedUser !== '0' ? resolvedUser : ''
  })

  const [modalidad, setModalidad] = useState<string>(() =>
    String(
      selected?.modalidad ??
      selected?.extendedProps?.modalidad ??
      'Horas'
    )
  )

  const [tiempoRenta, setTiempoRenta] = useState<number | ''>(() => {
    const val = selected?.tiempoRenta ?? selected?.extendedProps?.tiempoRenta

    return val != null && val !== '' ? Number(val) : 2
  })

  const [monto, setMonto] = useState<number | ''>(() => {
    const val = selected?.monto ?? selected?.extendedProps?.monto

    return val != null && val !== '' ? Number(val) : 0
  })

  const [descuento, setDescuento] = useState<number | ''>(() => {
    const val = selected?.descuento ?? selected?.extendedProps?.descuento
    
    return val != null && val !== '' ? Number(val) : 0
  })
  
  const [activosList, setActivosList] = useState<any[]>([])
  const [categoriasList, setCategoriasList] = useState<string[]>([])
  const [articulosList, setArticulosList] = useState<any[]>([])
  const [usersList, setUsersList] = useState<any[]>([])
  const [loading, setLoading] = useState<boolean>(false)
  const [loadingError, setLoadingError] = useState<string>('')

  useEffect(() => {
    setDescription(
      selected?.description ??
      selected?.notes ??
      selected?.extendedProps?.description ??
      selected?.extendedProps?.descripcion ??
      selected?.extendedProps?.notes ??
      ''
    )
    setStart(formatToLocalDateTimeString(selected?.start))
    setEnd(formatToLocalDateTimeString(selected?.end))
    setCategoria(getSelectedCategoriaText(selected))
    setArticulo(getSelectedArticuloId(selected))

    const resolvedUser = String(
      selected?.usuarioReserva ??
      selected?.extendedProps?.usuarioReserva ??
      selected?.clienteId ??
      selected?.extendedProps?.clienteId ??
      selected?.usuarioId ??
      selected?.extendedProps?.usuarioId ??''
    )

    setUsuarioReserva(resolvedUser && resolvedUser !== 'null' && resolvedUser !== 'undefined' && resolvedUser !== '0' ? resolvedUser : '')
    setModalidad(
      String(
        selected?.modalidad ??
        selected?.extendedProps?.modalidad ??
        'Horas'
      )
    )

    const valTiempo = selected?.tiempoRenta ?? selected?.extendedProps?.tiempoRenta

    setTiempoRenta(valTiempo != null && valTiempo !== '' ? Number(valTiempo) : 2)
    const valMonto = selected?.monto ?? selected?.extendedProps?.monto

    setMonto(valMonto != null && valMonto !== '' ? Number(valMonto) : 0)
    const valDescuento = selected?.descuento ?? selected?.extendedProps?.descuento

    setDescuento(valDescuento != null && valDescuento !== '' ? Number(valDescuento) : 0)
  }, [selected])

  // Cargar activos y usuarios sólo cuando se abre el sidebar
  useEffect(() => {
    let mounted = true

    const load = async () => {
      try {
        setLoading(true)
        setLoadingError('')
        const stored = localStorage.getItem('Values')
        const parsed = stored ? JSON.parse(stored) : null
        const empresaId = Number(parsed?.empresaId ?? 0)

        if (!empresaId || empresaId <= 0) return

        const activosData = await GetAllActivosByEmpresaId(empresaId)
        const usersData = await GetClientes({ empresaId })

        if (!mounted) return

        const activosArray: any[] = Array.isArray(activosData) ? activosData : []
        const usersArray: any[] = Array.isArray(usersData) ? usersData : []
        const categoriaCatalog = getStoredArray('RentaCatalog').filter((item: any) => String(item?.type ?? '') === 'categoria')
        const selectedArticuloId = getSelectedArticuloId(selected)
        const selectedCategoriaId = getSelectedCategoriaId(selected)
        const selectedCategoriaText = getSelectedCategoriaText(selected)

        const resolveCategoriaNameById = (categoriaId: any) => {
          const normalizedId = Number(categoriaId)

          if (!Number.isFinite(normalizedId) || normalizedId <= 0) return ''

          const match = categoriaCatalog.find((item: any) =>
            Number(item?.Id ?? item?.id ?? item?.categoriaActivoId ?? item?.categoriaId ?? 0) === normalizedId
          )

          return String(match?.Nombre ?? match?.nombre ?? match?.categoriaName ?? '').trim()
        }

        const normalizedActivos = activosArray.map((item: any) => {
          const categoriaActivoId = Number(item.categoriaActivoId ?? item.categoriaId ?? 0)
          const tipoRenta = getTipoRenta(item)

          return {
            id: Number(item.id ?? item.activoId ?? item.activo ?? 0),
            empresaId: item.empresaId ?? empresaId,
            nombre: String(item.nombre ?? item.nombreActivo ?? item.nombreArticulo ?? '').trim(),
            categoriaActivoId,
            categoriaName: String(item.categoriaName ?? item.categoria ?? resolveCategoriaNameById(categoriaActivoId)).trim(),
            referenciaPlaca: String(item.referenciaPlaca ?? '').trim(),
            codigoSerial: String(item.codigoSerial ?? '').trim(),
            precio: item.precio ?? item.price ?? 0,
            marca: item.marca ?? item.brand ?? item.marcaVehiculo ?? item.nombreMarca ?? item.codigoMarca ?? item.referenciaMarca ?? '',
            modelo: item.modelo ?? item.model ?? '',
            descripcion: item.descripcion ?? item.description ?? '',

            // El sidebar usa esto para activar Horas, Dias o Ambas al seleccionar el activo.
            modalidadDeDisponibilidad: tipoRenta,
            modalidadRentaConfigurada: getModalidadFromTipoRenta(tipoRenta)
          }
        })

        setActivosList(normalizedActivos)
        setUsersList(usersArray)
        const selectedActivo = normalizedActivos.find((a: any) => String(a.id) === String(selectedArticuloId))
        const selectedCategoriaFromId = resolveCategoriaNameById(selectedCategoriaId)
        const selectedCategoriaFromEvent = normalizeStr(selectedCategoriaText) !== 'renta' ? selectedCategoriaText : ''
        const effectiveCategoria = selectedCategoriaFromEvent || selectedCategoriaFromId || selectedActivo?.categoriaName || selectedCategoriaText || ''

        if (selectedArticuloId) setArticulo(selectedArticuloId)
        if (effectiveCategoria) setCategoria(effectiveCategoria)

        // derivar categorias únicas
        const cats = Array.from(new Set([
          ...categoriaCatalog.map((item: any) => String(item?.Nombre ?? item?.nombre ?? item?.categoriaName ?? '').trim()),
          ...normalizedActivos.map((a: any) => a.categoriaName),
          effectiveCategoria
        ].filter(Boolean)))

        setCategoriasList(cats as string[])

        // si hay categoria preseleccionada (ej. en modo edición), pre-filtrar articulos de inmediato
        if (effectiveCategoria) {
          const arts = normalizedActivos.filter((a: any) => normalizeStr(a.categoriaName) === normalizeStr(effectiveCategoria))

          setArticulosList(arts)
        }
      } catch (err: any) {
        const msg = err?.message || 'Error al cargar datos'

        console.error('Error loading activos/users', err)
        setLoadingError(msg)
      } finally {
        if (mounted) setLoading(false)
      }
    }

    if (addEventSidebarOpen) load()

    return () => { mounted = false }
  }, [addEventSidebarOpen, selected])

  useEffect(() => {
    // Si los datos se están cargando en segundo plano, evitamos recalcular y resetear
    // para no perder el artículo preseleccionado por un estado transitorio vacío
    if (loading) return

    const arts = activosList.filter(a => normalizeStr(a.categoriaName) === normalizeStr(categoria))

    setArticulosList(arts)

    // Resetear el artículo únicamente si los datos están listos, ya existe una selección
    // y el artículo preseleccionado no pertenece a la nueva categoría
    if (articulo && activosList.length > 0) {
      const existsInCurrentCategory = arts.some((a: any) => String(a.id) === String(articulo))

      if (!existsInCurrentCategory) {
        setArticulo('')
      }
    }
  }, [categoria, activosList, articulo, loading])

  useEffect(() => {
    if (!articulo || activosList.length === 0) return

    const selectedHasModalidad = Boolean(selected?.modalidad ?? selected?.extendedProps?.modalidad)

    // En edicion de una orden, se respeta la modalidad ya guardada en la orden.
    if (selectedHasModalidad) return

    const selectedActivo = activosList.find((a: any) => String(a.id) === String(articulo))
    const modalidadConfigurada = selectedActivo?.modalidadRentaConfigurada

    if (modalidadConfigurada) {
      setModalidad(modalidadConfigurada)
    }
  }, [articulo, activosList, selected])

  // 1. Obtener el precio unitario real del activo seleccionado
  const unitPrice = useMemo(() => {
    const selectedActivo = activosList.find(a => String(a?.id ?? a?.nombre ?? '') === String(articulo))

    if (!selectedActivo) return 0

    const rawPrice = selectedActivo.precio ?? 0

    if (typeof rawPrice === 'number') return rawPrice

    return Number(String(rawPrice).replace('$', '').replace(/,/g, '')) || 0
  }, [articulo, activosList])

  // 2. Sincronizar tiempo de renta cuando cambian start, end o modalidad en el calendario
  useEffect(() => {
    if (!start || !end) return
    const startDate = new Date(start)
    const endDate = new Date(end)

    if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) return

    const diffMs = endDate.getTime() - startDate.getTime()

    if (diffMs <= 0) {

      setTiempoRenta(1)

      return
    }

    if (modalidad === 'Días') {
      const diffDays = diffMs / (1000 * 60 * 60 * 24)

      setTiempoRenta(Math.max(1, Math.round(diffDays)))
    } else {
      const diffHours = diffMs / (1000 * 60 * 60)

      setTiempoRenta(Math.max(1, Math.round(diffHours)))
    }
  }, [start, end, modalidad])

  // 3. Sincronizar monto total (sumatoria automática) cuando cambia unitPrice, tiempoRenta o descuento
  useEffect(() => {
    const currentTiempo = tiempoRenta === '' ? 0 : Number(tiempoRenta)
    const currentDescuento = descuento === '' ? 0 : Number(descuento)
    const total = unitPrice * currentTiempo - currentDescuento

    setMonto(total < 0 ? 0 : total)
  }, [unitPrice, tiempoRenta, descuento])

  // 4. Manejar cambio manual del tiempo de renta para actualizar también la fecha final (end) en coherencia
  const handleTiempoRentaChange = (newVal: number | '') => {
    setTiempoRenta(newVal)
    if (newVal === '' || newVal <= 0) return

    if (start) {
      const startDate = new Date(start)

      if (!isNaN(startDate.getTime())) {
        let endDate: Date

        if (modalidad === 'Días') {
          endDate = new Date(startDate.getTime() + newVal * 24 * 60 * 60 * 1000)
        } else {
          endDate = new Date(startDate.getTime() + newVal * 60 * 60 * 1000)
        }

        const offset = endDate.getTimezoneOffset()
        const localEndDate = new Date(endDate.getTime() - offset * 60 * 1000)

        setEnd(localEndDate.toISOString().slice(0, 16))
      }
    }
  }

  const handleClose = () => {
    handleAddEventSidebarToggle()
  }

  const resolveArticuloLabel = (articuloId: string) => {
    const found = articulosList.find(a => String(a?.id ?? a?.nombre ?? '') === String(articuloId))

    if (!found) return articuloId

    const categoriaName = String(found.categoriaName ?? found.categoria ?? categoria ?? '').toLowerCase()

    const isVehicleCategory = ['vehiculo', 'vehículos', 'vehiculos', 'vehicle', 'auto', 'carro', 'coche'].some(keyword =>
      categoriaName.includes(keyword)
    )

    const vehicleBrand = found.marca ?? found.brand ?? found.marcaVehiculo ?? found.nombreMarca ?? found.codigoMarca ?? found.referenciaMarca

    if (isVehicleCategory) {
      return String(vehicleBrand ?? found.nombre ?? found.nombreArticulo ?? found.modelo ?? found.descripcion ?? found.referenciaPlaca ?? found.codigoSerial ?? articuloId)
    }

    return found.nombre ?? found.nombreArticulo ?? found.modelo ?? found.descripcion ?? found.referenciaPlaca ?? found.codigoSerial ?? articuloId
  }

  const buildRentaTitle = () => {
    const articuloLabel = articulo ? resolveArticuloLabel(articulo) : ''

    return articuloLabel || 'Renta'
  }

  const buildRentaSubtitle = () => {
    const timeLabel = tiempoRenta !== '' ? `${tiempoRenta} ${modalidad}` : modalidad

    return [categoria || '', timeLabel].filter(Boolean).join(' • ')
  }

  const buildRentaDto = () => {
    const nowLocal = formatToLocalDateTimeSeconds(new Date())
    const empresaId = Number(JSON.parse(localStorage.getItem('Values') ?? '{}')?.empresaId ?? 0)

    const toDateOnly = (value: string) => {
      if (!value) return formatToLocalDateOnly(new Date())

      return formatToLocalDateOnly(value) || formatToLocalDateOnly(new Date())
    }

    const startLocal = start ? formatToLocalDateTimeSeconds(start) : nowLocal
    const endLocal = end ? formatToLocalDateTimeSeconds(end) : nowLocal

    const selectedActivo =
      activosList.find(a => String(a.id) === String(articulo)) ||
      activosList.find(a => normalizeStr(a.categoriaName) === normalizeStr(categoria))

    const resolvedCategoriaId = Number(
      selectedActivo?.categoriaActivoId ??
      selectedActivo?.categoriaId ??
      selected?.categoriaId ??
      selected?.CategoriaId ??
      selected?.categoriaActivoId ??
      0
    )

    return {
      ActivoId: Number(articulo || 0),
      activoId: Number(articulo || 0),
      ClienteId: Number(usuarioReserva || 0),
      clienteId: Number(usuarioReserva || 0),
      EmpresaId: empresaId,
      empresaId: empresaId,
      Fecha: startLocal,
      fecha: startLocal,
      Monto: Number(monto || 0),
      monto: Number(monto || 0),
      Descuento: Number(descuento || 0),
      descuento: Number(descuento || 0),
      Desde: toDateOnly(start),
      DesdeRaw: startLocal,
      desde: toDateOnly(start),
      Hasta: toDateOnly(end),
      HastaRaw: endLocal,
      hasta: toDateOnly(end),
      CategoriaId: resolvedCategoriaId,
      categoriaId: resolvedCategoriaId,
      categoriaActivoId: resolvedCategoriaId,
      categoriaName: String(categoria || ''),
      categoria: String(categoria || ''),
      Factura: buildRentaTitle(),
      factura: buildRentaTitle(),
      Status: 1,
      status: 1,
      title: buildRentaTitle(),
      activoNombre: buildRentaTitle(),
      nombre: buildRentaTitle(),
      Modalidad: modalidad,
      modalidad: modalidad,
      TiempoRenta: Number(tiempoRenta || 0),
      tiempoRenta: Number(tiempoRenta || 0),
      Notes: description || buildRentaSubtitle() || buildRentaTitle(),
      notes: description || buildRentaSubtitle() || buildRentaTitle(),
      description: description || buildRentaSubtitle() || buildRentaTitle(),
      descripcion: description || buildRentaSubtitle() || buildRentaTitle()
    }
  }

  const handleCreate = async () => {
    try {
      const payload = buildRentaDto()

      await CreateOrder(payload)

      calendarApi?.refetchEvents?.()
      await onRefreshEvents?.()

      await Swal.fire({ target: getSwalTarget() ?? undefined, text: 'Renta creada', icon: 'success', heightAuto: false })

      handleClose()
    } catch (err) {
      console.error(err)
      await Swal.fire({ target: getSwalTarget() ?? undefined, text: 'Error al crear renta', icon: 'error', heightAuto: false })
    }
  }

  const handleUpdate = async () => {
    try {
      if (!selected) return

      const id = selected.id

      const payload = buildRentaDto()

      await UpdateOrder(id, payload)

      calendarApi?.refetchEvents?.()
      await onRefreshEvents?.()

      await Swal.fire({ target: getSwalTarget() ?? undefined, text: 'Renta actualizada', icon: 'success', heightAuto: false })

      handleClose()
    } catch (err) {
      console.error(err)
      await Swal.fire({ target: getSwalTarget() ?? undefined, text: 'Error al actualizar renta', icon: 'error', heightAuto: false })
    }
  }

  // Reusable styling templates to avoid bloated and verbose code
  const selectStyles = (hasValue: boolean) => ({
    borderRadius: '8px',
    backgroundColor: '#ffffff',
    height: '42px',
    '& .MuiOutlinedInput-notchedOutline': {
      borderColor: '#E5E7EB'
    },
    '&:hover .MuiOutlinedInput-notchedOutline': {
      borderColor: '#D1D5DB'
    },
    '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
      borderColor: '#3B82F6',
      borderWidth: '1.5px'
    },
    '& .MuiSelect-select': {
      py: '10px',
      px: '14px',
      color: hasValue ? '#1F2937' : '#9CA3AF',
      fontSize: '0.9375rem'
    }
  })

  const textFieldStyles = {
    '& .MuiOutlinedInput-root': {
      borderRadius: '8px',
      backgroundColor: '#ffffff',
      height: '42px',
      '& fieldset': {
        borderColor: '#E5E7EB'
      },
      '&:hover fieldset': {
        borderColor: '#D1D5DB'
      },
      '&.Mui-focused fieldset': {
        borderColor: '#3B82F6',
        borderWidth: '1.5px'
      },
      '& input': {
        py: '10px',
        px: '14px',
        color: '#1F2937',
        fontSize: '0.9375rem'
      }
    }
  }

  return (
    <Drawer
      anchor='right'
      open={addEventSidebarOpen}
      onClose={handleClose}
      id='reservaciones-calendar-drawer'
      sx={{
        '& .MuiDrawer-paper': {
          width: ['100%', 400],
          border: 'none',
          display: 'flex',
          flexDirection: 'column',
          backgroundColor: '#FFFFFF',
          boxShadow: '-4px 0px 24px rgba(0, 0, 0, 0.08)'
        }
      }}
    >
      {/* Header section with edge-to-edge separation line */}
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          px: 6,
          py: 4,
          borderBottom: '1px solid #E5E7EB'
        }}
      >
        <Typography
          variant='h6'
          sx={{
            fontWeight: 600,
            color: '#1F2937',
            fontSize: '1.125rem',
            fontFamily: 'inherit'
          }}
        >
          {selected?.id ? `Editar Renta: ${selected?.title || selected?.extendedProps?.factura || ''}` : 'Agregar Renta'}
        </Typography>
        <IconButton
          size='small'
          onClick={handleClose}
          sx={{
            color: '#9CA3AF',
            '&:hover': {
              color: '#4B5563',
              backgroundColor: '#F3F4F6'
            }
          }}
        >
          <i className='tabler-x text-xl' />
        </IconButton>
      </Box>

      {/* Scrollable Form Body */}
      <Box
        sx={{
          flexGrow: 1,
          overflowY: 'auto',
          px: 6,
          py: 5,
          display: 'flex',
          flexDirection: 'column',
          gap: 5
        }}
      >
        {/* Categoria Selection */}
        <Box>
          <Typography
            variant='body2'
            sx={{
              mb: 1.5,
              fontWeight: 500,
              color: '#4B5563',
              fontSize: '0.875rem'
            }}
          >
            Categoria
          </Typography>
          <FormControl fullWidth>
            <Select
              value={categoria}
              onChange={e => setCategoria(e.target.value)}
              displayEmpty
              sx={selectStyles(!!categoria)}
            >
              {loadingError ? (
                <MenuItem value='' disabled>{loadingError}</MenuItem>
              ) : loading ? (
                <MenuItem value='' disabled>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <CircularProgress size={14} />
                    Cargando...
                  </Box>
                </MenuItem>
              ) : categoriasList.length ? [
                <MenuItem key='empty-cat' value=''>Seleccionar</MenuItem>,
                ...categoriasList.map(cat => (
                  <MenuItem key={cat} value={cat}>{cat}</MenuItem>
                ))
              ] : (
                <MenuItem value='' disabled>No hay categorías</MenuItem>
              )}
            </Select>
          </FormControl>
        </Box>

        {/* Articulo Selection */}
        <Box>
          <Typography
            variant='body2'
            sx={{
              mb: 1.5,
              fontWeight: 500,
              color: '#4B5563',
              fontSize: '0.875rem'
            }}
          >
            Articulo
          </Typography>
          <FormControl fullWidth>
            <Select
              value={articulo}
              onChange={e => setArticulo(e.target.value)}
              displayEmpty
              sx={selectStyles(!!articulo)}
            >
              {loadingError ? (
                <MenuItem value='' disabled>{loadingError}</MenuItem>
              ) : loading ? (
                <MenuItem value='' disabled>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <CircularProgress size={14} />
                    Cargando...
                  </Box>
                </MenuItem>
              ) : articulosList.length ? [
                <MenuItem key='empty-art' value=''>Seleccionar</MenuItem>,
                ...articulosList.map(a => (
                  <MenuItem key={a.id} value={String(a.id)}>
                    {a.nombre}
                  </MenuItem>
                ))
              ] : (
                <MenuItem value='' disabled>No hay artículos</MenuItem>
              )}
            </Select>
          </FormControl>
        </Box>

        {/* Usuario de la reserva Selection */}
        <Box>
          <Typography
            variant='body2'
            sx={{
              mb: 1.5,
              fontWeight: 500,
              color: '#4B5563',
              fontSize: '0.875rem'
            }}
          >
            Usuario de la reserva
          </Typography>
          <FormControl fullWidth>
            <Select
              value={usuarioReserva}
              onChange={e => setUsuarioReserva(e.target.value)}
              displayEmpty
              sx={selectStyles(!!usuarioReserva)}
            >
              {loadingError ? (
                <MenuItem value='' disabled>{loadingError}</MenuItem>
              ) : loading ? (
                <MenuItem value='' disabled>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <CircularProgress size={14} />
                    Cargando...
                  </Box>
                </MenuItem>
              ) : usersList.length ? [
                <MenuItem key='empty-user' value=''>Listado de clientes/usuarios</MenuItem>,
                ...usersList.map(u => (
                  <MenuItem key={u.idProfile ?? u.id ?? u.email ?? JSON.stringify(u)} value={String(u.idProfile ?? u.id ?? u.email)}>
                    {typeof u === 'object' ? (u.nombre ?? u.nombreCliente ?? u.name ?? u.fullName ?? u.email ?? JSON.stringify(u)) : String(u)}
                  </MenuItem>
                ))
              ] : (
                <MenuItem value='' disabled>No hay usuarios</MenuItem>
              )}
            </Select>
          </FormControl>
        </Box>

        {/* Section Heading: Información de Renta */}
        <Typography
          variant='subtitle1'
          sx={{
            mb: -2,
            mt: 2,
            fontWeight: 600,
            color: '#374151',
            fontSize: '1.05rem',
            fontFamily: 'inherit'
          }}
        >
          Información de Renta
        </Typography>

        {/* Modalidad de Renta Selection */}
        <Box>
          <Typography
            variant='body2'
            sx={{
              mb: 1.5,
              fontWeight: 500,
              color: '#4B5563',
              fontSize: '0.875rem'
            }}
          >
            Modalidad de Renta
          </Typography>
          <FormControl fullWidth>
            <Select
              value={modalidad}
              onChange={e => setModalidad(e.target.value)}
              sx={selectStyles(true)}
            >
              <MenuItem value='Horas'>Horas</MenuItem>
              <MenuItem value='Días'>Días</MenuItem>
              <MenuItem value='Ambas'>Ambas</MenuItem>
            </Select>
          </FormControl>
        </Box>

        {/* Precio de Renta (Read Only) */}
        <Box>
          <Typography
            variant='body2'
            sx={{
              mb: 1.5,
              fontWeight: 500,
              color: '#4B5563',
              fontSize: '0.875rem'
            }}
          >
            Precio del activo
          </Typography>
          <TextField
            type='text'
            fullWidth
            value={unitPrice ? `$${unitPrice.toLocaleString()}` : '$0'}
            InputProps={{ readOnly: true }}
            sx={{
              ...textFieldStyles,
              '& .MuiOutlinedInput-root': {
                ...textFieldStyles['& .MuiOutlinedInput-root'],
                backgroundColor: '#F9FAFB'
              }
            }}
          />
        </Box>

        {/* Monto Input */}
        <Box>
          <Typography
            variant='body2'
            sx={{
              mb: 1.5,
              fontWeight: 500,
              color: '#4B5563',
              fontSize: '0.875rem'
            }}
          >
            Monto
          </Typography>
          <TextField
            type='number'
            fullWidth
            value={monto}
            InputProps={{ readOnly: true }}
            sx={{
              ...textFieldStyles,
              '& .MuiOutlinedInput-root': {
                ...textFieldStyles['& .MuiOutlinedInput-root'],
                backgroundColor: '#F9FAFB'
              }
            }}
          />
        </Box>

        {/* Descuento Input */}
        <Box>
          <Typography
            variant='body2'
            sx={{
              mb: 1.5,
              fontWeight: 500,
              color: '#4B5563',
              fontSize: '0.875rem'
            }}
          >
            Descuento
          </Typography>
          <TextField
            type='number'
            fullWidth
            value={descuento}
            onChange={e => setDescuento(e.target.value === '' ? '' : Number(e.target.value))}
            sx={textFieldStyles}
          />
        </Box>

        {/* Tiempo de Renta Input */}
        <Box>
          <Typography
            variant='body2'
            sx={{
              mb: 1.5,
              fontWeight: 500,
              color: '#4B5563',
              fontSize: '0.875rem'
            }}
          >
            Tiempo de renta
          </Typography>
          <TextField
            type='number'
            fullWidth
            value={tiempoRenta}
            onChange={e => handleTiempoRentaChange(e.target.value === '' ? '' : Number(e.target.value))}
            sx={textFieldStyles}
          />
        </Box>

        {/* Descripción Input */}
        {/* <Box>
          <Typography
            variant='body2'
            sx={{
              mb: 1.5,
              fontWeight: 500,
              color: '#4B5563',
              fontSize: '0.875rem'
            }}
          >
            Descripción
          </Typography>
          <TextField
            fullWidth
            multiline
            rows={3}
            value={description}
            onChange={e => setDescription(e.target.value)}
            sx={{
              ...textFieldStyles,
              '& .MuiOutlinedInput-root': {
                ...textFieldStyles['& .MuiOutlinedInput-root'],
                height: 'auto',
                '& textarea': {
                  color: '#1F2937',
                  fontSize: '0.9375rem'
                }
              }
            }}
          />
        </Box> */}

        {/* Buttons Action Section */}
        <Box sx={{ display: 'flex', gap: 3, mt: 4, mb: 2 }}>
          {selected?.id ? (
            <Button
              variant='contained'
              onClick={handleUpdate}
              sx={{
                flex: 1,
                backgroundColor: '#3B82F6',
                color: '#FFFFFF',
                borderRadius: '8px',
                py: '9px',
                fontWeight: 600,
                textTransform: 'none',
                boxShadow: '0 4px 6px -1px rgba(59, 130, 246, 0.2), 0 2px 4px -1px rgba(59, 130, 246, 0.1)',
                '&:hover': {
                  backgroundColor: '#2563EB',
                  boxShadow: '0 10px 15px -3px rgba(37, 99, 235, 0.3), 0 4px 6px -2px rgba(37, 99, 235, 0.1)'
                }
              }}
            >
              Actualizar
            </Button>
          ) : (
            <Button
              variant='contained'
              onClick={handleCreate}
              sx={{
                flex: 1,
                backgroundColor: '#3B82F6',
                color: '#FFFFFF',
                borderRadius: '8px',
                py: '9px',
                fontWeight: 600,
                textTransform: 'none',
                boxShadow: '0 4px 6px -1px rgba(59, 130, 246, 0.2), 0 2px 4px -1px rgba(59, 130, 246, 0.1)',
                '&:hover': {
                  backgroundColor: '#2563EB',
                  boxShadow: '0 10px 15px -3px rgba(37, 99, 235, 0.3), 0 4px 6px -2px rgba(37, 99, 235, 0.1)'
                }
              }}
            >
              Agregar
            </Button>
          )}

          <Button
            variant='contained'
            disableElevation
            onClick={handleClose}
            sx={{
              flex: 1,
              backgroundColor: '#FFE4E6',
              color: '#F43F5E',
              borderRadius: '8px',
              py: '9px',
              fontWeight: 600,
              textTransform: 'none',
              boxShadow: 'none !important',
              '&:hover': {
                backgroundColor: '#FEE2E2',
                boxShadow: 'none !important'
              }
            }}
          >
            Descartar
          </Button>
        </Box>
      </Box>
    </Drawer>
  )
}

export default AddEventSidebarRenta


