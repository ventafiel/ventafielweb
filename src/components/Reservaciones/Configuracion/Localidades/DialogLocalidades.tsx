'use client'

// React Imports

// MUI Imports
import CustomTextField from '@core/components/mui/TextField'


import { formatNumberInput, parseNumberInput } from '@/utils/formatNumberInput'
import { Button, Divider, Drawer, IconButton, MenuItem, Typography } from '@mui/material'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'
import type { ZonaType } from '@/types/apps/Reservaciones/restauranteTypes'
import { useEffect, useMemo, useState } from 'react'
import { GetSucursales } from '@/libs/ReservacionesApi/Empresa_Servicio'
import { CreateLocalidad, UpdateLocalidad } from '@/libs/ReservacionesApi/LocalidadesRequest'
import { useTour } from '@reactour/tour'
import {
  normalizeReservacionesSucursalOptions,
  readReservacionesSucursalContext,
  resolveReservacionesEmpresaId,
  writeReservacionesSucursalContext,
  type SucursalOption
} from './sucursalContext'

/**
 * Define la estructura de datos utilizada por el formulario para crear o editar una zona/localidad.
 */
type ArticulosType = {
  Nombre: string
  Img_url: string
  Price: number
  Enable_Precio: boolean
}

/**
 * Props del componente DialogCrearRestaurante.
 *
 * @property open - Indica si el drawer debe mostrarse o permanecer cerrado.
 * @property setOpen - Función para actualizar el estado de apertura del drawer.
 * @property data - Información de la zona/localidad cuando se está editando un registro existente.
 * @property title - Título que se muestra en el encabezado del drawer. Si no se envía, se muestra "Crear Zona".
 * @property onRefresh - Callback opcional que permite refrescar la información luego de crear o actualizar una zona.
 */
type RoleDialogProps = {
  open: boolean
  setOpen: (open: boolean) => void
  data?: ZonaType
  title: string
  onRefresh?: () => Promise<void> | void
}

/**
 * Renderiza el drawer usado para crear o editar zonas/localidades de reservaciones.
 *
 * El componente carga las sucursales disponibles, mantiene sincronizado el contexto de sucursal
 * seleccionado y evita envíos duplicados mientras se ejecuta la petición de creación o actualización.
 *
 * @param props - Propiedades necesarias para controlar el drawer y los datos del formulario.
 * @returns Componente de formulario dentro de un Drawer de MUI.
 */
const DialogCrearRestaurante = ({ open, setOpen, data, title, onRefresh }: RoleDialogProps) => {
  const { setCurrentStep } = useTour()
  const params = useParams()

  const [isSubmitting, setIsSubmitting] = useState(false)

  const values = JSON.parse(localStorage.getItem('Values') ?? '{}')
  const InfoUser = values
  const empresaPrincipalId = resolveReservacionesEmpresaId(values?.empresaId, Number(values?.empresaId ?? 0))

  /**
   * Resuelve la sucursal asociada a la zona en modo edición.
   *
   * Algunas respuestas históricas solo traen `EmpresaId`; en ese caso se usa
   * como fallback para mantener compatibilidad.
   */
  const resolveZonaSucursalId = (zona?: ZonaType) => {
    const zonaAny = zona as any
    const candidates = [zonaAny?.SucursalId, zonaAny?.sucursalId, zonaAny?.EmpresaId, zonaAny?.empresaId]

    for (const candidate of candidates) {
      const parsed = Number(candidate)

      if (Number.isFinite(parsed) && parsed > 0) return parsed
    }

    return null
  }

  const selectedZonaSucursalId = resolveZonaSucursalId(data)

  const storedSucursalContext = readReservacionesSucursalContext()

  /**
   * Construye una sucursal base desde la información del usuario guardada en localStorage.
   *
   * Esta sucursal se usa como respaldo cuando no existen sucursales disponibles desde la API
   * o cuando no hay un contexto de sucursal previamente seleccionado.
   */
  const fallbackSucursal = useMemo(
    () => ({
      empresaId: Number(values.empresaId),
      rnc: values?.rnc,
      nombre: values?.empresaName ?? values?.empresa ?? values?.nombreEmpresa ?? 'Sucursal principal'
    }),
    [values?.empresa, values?.empresaId, values?.empresaName, values?.nombreEmpresa, values?.rnc]
  )

  const [sucursales, setSucursales] = useState<SucursalOption[]>([])

  const [selectedEmpresaId, setSelectedEmpresaId] = useState<number>(
    selectedZonaSucursalId ?? storedSucursalContext?.empresaId ?? fallbackSucursal.empresaId
  )

  /**
   * Sincroniza el paso actual del tour dependiendo de si el drawer está creando
   * una nueva zona o editando una existente.
   */
  useEffect(() => {
    if (open && data == undefined) {
      setCurrentStep(17)
    } else if (open) {
      setCurrentStep(0)
    }
  }, [data, open, setCurrentStep])

  /**
   * Carga las sucursales activas asociadas al RNC del usuario.
   *
   * Si la petición falla, normaliza la lista con la sucursal de respaldo para que
   * el formulario siempre tenga una opción válida disponible.
   */
  useEffect(() => {
    let isMounted = true

    /**
     * Obtiene las sucursales desde la API y actualiza el estado del componente
     * únicamente si el componente continúa montado.
     */
    const loadSucursales = async () => {
      try {
        const response = await GetSucursales({ empresaId: fallbackSucursal.empresaId })

        if (!isMounted) return

        setSucursales(normalizeReservacionesSucursalOptions(response, fallbackSucursal))
      } catch {
        if (!isMounted) return

        setSucursales(normalizeReservacionesSucursalOptions([], fallbackSucursal))
      }
    }

    void loadSucursales()

    return () => {
      isMounted = false
    }
  }, [fallbackSucursal])

  /**
   * Inicializa la sucursal seleccionada cada vez que se abre el drawer.
   *
   * Prioriza la empresa de la zona en edición, luego el contexto guardado y, por último,
   * la sucursal de respaldo construida desde los datos del usuario.
   */
  useEffect(() => {
    if (open) {
      setSelectedEmpresaId(selectedZonaSucursalId ?? storedSucursalContext?.empresaId ?? fallbackSucursal.empresaId)
    }
  }, [open, selectedZonaSucursalId, storedSucursalContext?.empresaId, fallbackSucursal.empresaId])

  /**
   * Guarda en el contexto local la sucursal seleccionada cuando existe dentro
   * de la lista de sucursales visibles.
   */
  useEffect(() => {
    if (sucursales.length === 0) return

    const selectedSucursal = sucursales.find(sucursal => sucursal.empresaId === selectedEmpresaId)

    if (selectedSucursal) {
      writeReservacionesSucursalContext(selectedSucursal)
    }
  }, [selectedEmpresaId, sucursales])

  /**
   * Valida que la sucursal seleccionada siga estando disponible en la lista.
   *
   * Si la sucursal actual no está visible, selecciona automáticamente la primera
   * opción para evitar enviar una empresa inválida en el formulario.
   */
  useEffect(() => {
    if (sucursales.length === 0) return

    const visible = sucursales.some(sucursal => sucursal.empresaId === selectedEmpresaId)

    if (!visible) {
      setSelectedEmpresaId(sucursales[0].empresaId)
    }
  }, [selectedEmpresaId, sucursales])

  /**
   * Calcula los valores iniciales del formulario a partir de la zona en edición.
   *
   * Cuando no existe data, retorna valores vacíos para crear una nueva zona.
   */
  const initialData = useMemo<ArticulosType>(
    () => ({
      Nombre: data?.Nombre || '',
      Img_url: data?.IMG_url || '',
      Price: data?.Precio || 0,
      Enable_Precio: data?.Enable_Precio || false
    }),
    [data]
  )

  const [formData, setFormData] = useState<ArticulosType>(initialData)

  /**
   * Reinicia el formulario con los datos iniciales cuando cambia el registro en edición
   * o cuando se abre/cierra el drawer.
   */
  useEffect(() => {
    setFormData(initialData)
  }, [open, data, initialData])

  /**
   * Crea o actualiza una zona/localidad según el modo actual del drawer.
   *
   * También evita múltiples envíos simultáneos mediante el estado isSubmitting,
   * refresca la información del padre cuando existe onRefresh y actualiza el paso
   * correspondiente del tour al finalizar correctamente.
   */
  const handleCreate = async () => {
    if (isSubmitting) return

    setIsSubmitting(true)

    const sucursalIdParaPersistir = resolveReservacionesEmpresaId(selectedEmpresaId, fallbackSucursal.empresaId)

    const empresaIdParaPersistir =
      Number(sucursalIdParaPersistir) > 0 && Number(sucursalIdParaPersistir) !== Number(empresaPrincipalId)
        ? empresaPrincipalId
        : Number(sucursalIdParaPersistir) || empresaPrincipalId

    const requestPayload = {
      id: data?.ID,
      empresaId: empresaIdParaPersistir,
      SucursalId: sucursalIdParaPersistir,
      nombre: formData.Nombre,
      price: formData.Price,
      image: formData.Img_url,
      usuarioid: InfoUser.usuarioid
    }

    try {
      if (title != null) {
        await UpdateLocalidad({
          ...requestPayload,
          usuarioid: InfoUser.usuarioid
        })
      } else {
        await CreateLocalidad(requestPayload)
      }

      await onRefresh?.()

      setOpen(false)

      if (data == undefined || data == null) {
        setCurrentStep(18)
      } else {
        setCurrentStep(15)
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  /**
   * Cierra el drawer y actualiza el paso del tour según si el usuario estaba creando
   * una nueva zona o editando una existente.
   */
  const handleClose = () => {
    setOpen(false)

    if (data == undefined || data == null) {
      setCurrentStep(18)
    } else {
      setCurrentStep(0)
    }
  }

  /**
   * Maneja el envío del formulario.
   *
   * @param e - Evento de envío del formulario HTML.
   */
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    await handleCreate()
    setFormData(initialData)
  }

  return (
    <Drawer
      open={open}
      anchor='right'
      variant='temporary'
      onClose={handleClose}
      ModalProps={{ keepMounted: true }}
      sx={{ '& .MuiDrawer-paper': { width: { xs: 300, sm: 400 } } }}
    >
      <div className='flex items-center justify-between plb-5 pli-6'>
        <Typography variant='h5'>{title || TraduccionPages(params).Reseervaciones.ConfiguracionLocalidades.crearZona}</Typography>

        <IconButton onClick={handleClose}>
          <i className='tabler-x text-textPrimary' />
        </IconButton>
      </div>

      <Divider />

      <div className={data == undefined || data == null ? 'step-18' : 'step-15'}>
        <form onSubmit={handleSubmit} className='flex flex-col gap-6 p-6'>
          <CustomTextField
            label={TraduccionPages(params).Reseervaciones.ConfiguracionLocalidades.nombre}
            variant='outlined'
            fullWidth
            placeholder={TraduccionPages(params).Reseervaciones.ConfiguracionLocalidades.localizacion}
            value={formData.Nombre}
            onChange={e => setFormData({ ...formData, Nombre: e.target.value })}
          />

          <CustomTextField
            select
            label={TraduccionPages(params).Reseervaciones.ConfiguracionLocalidades.sucursal}
            variant='outlined'
            fullWidth
            value={selectedEmpresaId}
            onChange={e => setSelectedEmpresaId(resolveReservacionesEmpresaId(e.target.value, fallbackSucursal.empresaId))}
          >
            {sucursales.length === 0 ? (
              <MenuItem value={fallbackSucursal.empresaId}>{fallbackSucursal.nombre}</MenuItem>
            ) : (
              sucursales.map(sucursal => (
                <MenuItem key={sucursal.empresaId} value={sucursal.empresaId}>
                  {sucursal.nombre || `Sucursal ${sucursal.empresaId}`}
                </MenuItem>
              ))
            )}
          </CustomTextField>
          {/* <CustomTextField
              label={TraduccionPages(params).Reseervaciones.ConfiguracionLocalidades.imagen}
                  variant='outlined'
                  type={'file'}
                  fullWidth
                  placeholder=''
                  value={formData.Img_url}
                  onChange={e => setFormData({...formData, Img_url: e.target.value})}
                /> */}
          <CustomTextField
            label={TraduccionPages(params)?.Reseervaciones.ConfiguracionMesa.precio}
            variant='outlined'
            type='text'
            fullWidth
            placeholder='$0'
            value={formatNumberInput(formData.Price)}
            onChange={e => setFormData({ ...formData, Price: parseNumberInput(e.target.value) })}
          />

          <div className='flex items-center justify-center gap-4'>
            <Button variant='tonal' color='error' type='reset' onClick={handleClose}>
              {TraduccionPages(params).Compras.CategoriaDrawer.descartar}
            </Button>

            <Button variant='contained' type='submit' disabled={isSubmitting}>
              {TraduccionPages(params).Compras.CategoriaDrawer.add}
            </Button>
          </div>
        </form>
      </div>
    </Drawer>
  )
}

export default DialogCrearRestaurante
