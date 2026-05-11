// React Imports
import { useState, forwardRef, useEffect, useMemo } from 'react'

// MUI Imports
import Button from '@mui/material/Button'
import Drawer from '@mui/material/Drawer'
import IconButton from '@mui/material/IconButton'
import type { EventDateType } from '@/types/apps/Reservaciones/calendarTypes'
import Typography from '@mui/material/Typography'
import Divider from '@mui/material/Divider'

// Component Imports
import CustomTextField from '@core/components/mui/TextField'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'
import type { CategoriaTypes } from '@/types/apps/Shopping/CategoriaTypes'
import AppReactDatepicker from '@/libs/styles/AppReactDatepicker'
import { Alert, FormControl, FormControlLabel,MenuItem, styled, Switch } from '@mui/material'
import { CreateReservaciones_Espacio, GetMesaDisponible, GetReservaciones_Disponibles, ValidReservacion, GetAllHorarioDisponibleMesa } from '@/libs/ReservacionesApi/ReservacionesRequest'
import UseFidelizacionHook from '@/hooks/UseFidelizacionRequestApi'
import { GetLocalida } from '@/libs/ReservacionesApi/LocalidadesRequest'
import { GetSucursales } from '@/libs/FidelizacionApi/FidelizacionSucursales'
import {
  Unstable_NumberInput as BaseNumberInput,
  numberInputClasses,
} from '@mui/base/Unstable_NumberInput';

import type {NumberInputProps} from '@mui/base/Unstable_NumberInput';
import { locale } from 'moment'



interface PickerProps {
    label?: string
    error?: boolean
    registername?: string
  }

type Props = {
  open: boolean
  setOpen: (open: boolean) => void
  titulo: string
  data?: CategoriaTypes
}

/**
 * Props del drawer de creación de reservaciones desde la vista de lista.
 *
 * @property open Estado de visibilidad del drawer.
 * @property setOpen Callback para alternar visibilidad.
 * @property titulo Texto mostrado como título del drawer.
 * @property data Datos opcionales pre-cargados para edición rápida.
 */

type FormDataType = {
  title: string
  StartDate: Date,
  Articulo: number,
  EndDate: Date,
  description: string,
  EventType: number,
  EventTypes: {id: number, nombre:string} []
  allDay: boolean,
  QTY: number,
  price: number,
  Total: number
}

/**
 * Estado del formulario de reservación usado en el drawer de lista.
 */

type Localidades = {
  localidad?: {ID: number, Nombre: string} []
}

/**
 * Catálogo de localidades disponibles para clasificar mesas.
 */

type Articulos = {
  articulos?: {id: number, nombre: string, localizacion: number,  cantidad: number, precio: number} []
}

type SucursalOption = {
  id: string
  nombre: string
  isPrincipal?: boolean
}

/**
 * Catálogo de mesas/artículos disponibles por localidad.
 */

/**
 * Suma minutos a una fecha sin mutar la instancia original.
 * @param base Fecha base.
 * @param minutes Minutos a sumar.
 * @returns Nueva fecha desplazada.
 */
const addMinutes = (base: Date, minutes: number) => new Date(base.getTime() + minutes * 60000)

/**
 * Infiere la duración del slot a partir de los horarios de una mesa.
 * @param slots Horas disponibles de la mesa.
 * @returns Duración del slot en minutos (fallback: 120).
 */
const inferSlotDurationMinutes = (slots: Date[]) => {
  if (slots.length < 2) return 120

  const sorted = [...slots].sort((a, b) => a.getTime() - b.getTime())

  const diffs = sorted
    .slice(1)
    .map((slot, index) => Math.floor((slot.getTime() - sorted[index].getTime()) / 60000))
    .filter(diff => diff > 0)

  if (diffs.length === 0) return 120

  return Math.min(...diffs)
}

/**
 * Convierte una hora cruda de backend (HH:mm[:ss]) a Date del día actual.
 * @param rawTime Hora en formato string.
 * @returns Fecha parseada o `null` cuando el formato es inválido.
 */
const parseSlotDate = (rawTime: string) => {
  const match = String(rawTime).match(/(\d{1,2}):(\d{2})(?::(\d{2}))?/)

  if (!match) return null

  const now = new Date()
  const parsed = new Date(now)

  parsed.setHours(Number(match[1]), Number(match[2]), Number(match[3] ?? '0'), 0)

  return parsed
}

/**
 * Obtiene el identificador de sucursal desde múltiples llaves posibles.
 * @param item Registro crudo proveniente del backend de sucursales.
 * @returns Id normalizado o cadena vacía cuando no existe.
 */
const getSucursalId = (item: any) => {
  const candidates = [item?.empresaid, item?.empresaId, item?.sucursalid, item?.SucursalId, item?.id, item?.ID, item?.rnc]

  for (const candidate of candidates) {
    if (candidate === undefined || candidate === null) continue

    const normalized = String(candidate).trim()

    if (normalized.length > 0) return normalized
  }

  return ''
}

/**
 * Obtiene el nombre visible de sucursal desde múltiples llaves posibles.
 * @param item Registro crudo proveniente del backend de sucursales.
 * @returns Nombre de sucursal o un valor de respaldo legible.
 */
const getSucursalNombre = (item: any) => {
  const candidates = [item?.nombre, item?.Nombre, item?.descripcion, item?.Description, item?.rnc]

  for (const candidate of candidates) {
    if (candidate === undefined || candidate === null) continue

    const normalized = String(candidate).trim()

    if (normalized.length > 0) return normalized
  }

  return 'Sucursal'
}

/**
 * Normaliza las sucursales para el dropdown del formulario.
 * @param raw Respuesta cruda del endpoint de sucursales.
 * @param infoUser Contexto del usuario actual para usar como fallback.
 * @returns Sucursales únicas y listas para mostrar en UI.
 */
const normalizeSucursales = (raw: any, infoUser: any): SucursalOption[] => {
  const source = Array.isArray(raw) ? raw : []
  const principalId = String(infoUser?.empresaId ?? '').trim()
  const principalNombre = String(infoUser?.empresaName ?? infoUser?.empresa ?? infoUser?.nombreEmpresa ?? 'Sucursal principal').trim()

  const principalOption = principalId
    ? { id: principalId, nombre: principalNombre || 'Sucursal principal', isPrincipal: true }
    : null

  const normalized = source
    .map(item => ({ id: getSucursalId(item), nombre: getSucursalNombre(item) }))
    .filter(item => item.id.length > 0)

  const withPrincipal = principalOption
    ? [principalOption, ...normalized.filter(item => item.id !== principalId)]
    : normalized

  return Array.from(new Map(withPrincipal.map(item => [item.id, item])).values())
}

/**
 * Drawer para crear reservaciones desde la vista de lista.
 * @param open Estado de visibilidad.
 * @param setOpen Callback para abrir/cerrar.
 * @param titulo Título mostrado en el encabezado.
 * @param data Datos iniciales opcionales.
 * @returns Componente de formulario en panel lateral.
 */
const AddReservacionDrawer = ({ open, setOpen, titulo, data }: Props) => {

  const InfoUser = JSON.parse(localStorage.getItem("Values")!)
  const TipoNegocios = JSON.parse(localStorage.getItem("Tipo_negocio_Reservas")!)
  const infoUserRnc = InfoUser?.rnc
  const infoUserEmpresaId = InfoUser?.empresaId
  const infoUserEmpresaName = InfoUser?.empresaName ?? InfoUser?.empresa ?? InfoUser?.nombreEmpresa

  const DataRequest:any = UseFidelizacionHook(GetLocalida, InfoUser.empresaId)


  const [Localidad, SetLocalidades] = useState({} as Localidades)
  const [Articulo, SetArticulo] = useState({} as Articulos)
  const [VisibleFalseAlert, SetVisibleFalseAlert] = useState(false)
  const [DisableBotton, SetDisableBotton] = useState(true)
  const [VisibleTrueAlert, SetVisibleTrueAlert] = useState(false)
  const [mesaSlotDurationMinutes, setMesaSlotDurationMinutes] = useState(120)
  const [sucursales, setSucursales] = useState<SucursalOption[]>([])
  const [selectedSucursalId, setSelectedSucursalId] = useState('0')

  const [MaxValue, SetMaxValue] = useState(0)

  const params = useParams()

  const initialData: FormDataType = {
    title: data?.categoria || '',
    Articulo: 0,
    StartDate: new Date(),
    EndDate: new Date(),
    description: data?.categoriaDescripcion || '',
    EventType: 0,
    EventTypes: [{id: 1, nombre:'Terraza'}],
    allDay: false,
    QTY: 1,
    price: 0,
    Total: 0
  }

  // States
  const [formData, setFormData] = useState<FormDataType>(initialData)

  const selectedSucursalNumericId = Number(selectedSucursalId)

  const ArticulosRequest:any = UseFidelizacionHook(
    GetReservaciones_Disponibles,
    selectedSucursalNumericId > 0 ? { empresaId: InfoUser.empresaId, sucursalId: selectedSucursalNumericId } : InfoUser.empresaId
  )

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setOpen(false)
    setFormData(initialData)
  }

  const handleReset = () => {
    setOpen(false)
    setSelectedSucursalId('0')
    setFormData({
      title: '',
      Articulo: 0,
      StartDate: new Date(),
      EndDate: new Date(),
      description: '',
      EventType: 0,
      EventTypes: [{id: 1, nombre:''}],
      allDay: false,
      QTY: 1,
      price: 0,
      Total: 0
    })
  }

  const handleCreate = async () => {
    const selectedSucursalNumericId = Number(selectedSucursalId)

    if (selectedSucursalId === '0' || !Number.isFinite(selectedSucursalNumericId)) {
      SetVisibleFalseAlert(true)
      SetVisibleTrueAlert(false)

      return
    }

    const params = {
        empresaid: InfoUser.empresaId,
        SucursalId: selectedSucursalNumericId,
        ZonaId: Number(formData.EventType),
        tipoNegocio: TipoNegocios,
        title: formData.title,
        Articulo: formData.Articulo,
        startDate:FormateDate(formData.StartDate),
        endDate: FormateDate(formData.EndDate),
        description: formData.description,
        EventType: formData.EventType,
        allDay: formData.allDay,
        QTY: formData.QTY,
        price: parseFloat(formData.price.toString()+'.00'),
        executed : false,
        isEnable : true,
        total: parseFloat((formData.QTY * formData.price).toString()+'.00'),
        usuarioId: InfoUser.usuarioid,
        usuarioid: InfoUser.usuarioid
    }

    //console.log(params)

     await CreateReservaciones_Espacio(params)

     location.reload()
  }

  const handlerValidacion = async () => {
    const selectedSucursalNumericId = Number(selectedSucursalId)

    if (selectedSucursalId === '0' || !Number.isFinite(selectedSucursalNumericId)) {
      SetVisibleFalseAlert(true)
      SetVisibleTrueAlert(false)

      return
    }

    const params = {
      empresaid: InfoUser.empresaId,
      SucursalId: selectedSucursalNumericId,
      Articulo: formData.Articulo,
      startDate:FormateDate(formData.StartDate),
      endDate: FormateDate(formData.EndDate),
      EventTypeBool: Number(formData.EventType),
      ZonaId: Number(formData.EventType),
      usuarioid: InfoUser.usuarioid
  }



  const resp:any = await ValidReservacion(params)

  const isDisponible =
      resp?.disponible === true ||
      resp?.disponible === 1 ||
      resp?.disponible === '1' ||
      String(resp?.disponible).toLowerCase() === 'true'

    console.log(resp.disponible)

      if (!isDisponible) {
      SetVisibleFalseAlert(true)
      SetVisibleTrueAlert(false)
    } else {
      SetVisibleTrueAlert(true)
      SetVisibleFalseAlert(false)
    }

  }

  const alert = () => {
    if (VisibleFalseAlert) {
      return <Alert severity='error'>Reservacion no Disponible</Alert>
    }
    else if(VisibleTrueAlert){
      return <Alert severity='success'>Reservacion Disponible</Alert>
    }
  }

  const FormateDate = (fecha: Date) => {
    const dateObj = new Date(fecha);

    const year = dateObj.getFullYear();
    const month = String(dateObj.getMonth() + 1).padStart(2, '0');
    const day = String(dateObj.getDate()).padStart(2, '0');
    const hour = String(dateObj.getHours()).padStart(2, '0');
    const minutes = String(dateObj.getMinutes()).padStart(2, '0');


    return `${year}-${month}-${day} ${hour}:${minutes}`;
  }

  const handleStartDate = (date: Date) => {
    const nextStart = new Date(date)

    setFormData(prev => ({ ...prev, StartDate: nextStart, EndDate: addMinutes(nextStart, mesaSlotDurationMinutes) }))
  }

  useEffect(() => {
    SetLocalidades(DataRequest.data as Localidades)
  }, [DataRequest.data])

  useEffect(() => {
    SetArticulo(ArticulosRequest.data as Articulos)
  }, [ArticulosRequest.data])

  const PickersComponent = forwardRef(({ ...props }: PickerProps, ref) => {
    return (
      <CustomTextField
        inputRef={ref}
        fullWidth
        {...props}
        label={props.label || ''}
        className='is-full'
        error={props.error}
      />
    )
  })

  const handleChangeLocalidad = (event: number) => {
    if (selectedSucursalId === '0') return

    setFormData({ ...formData, EventType: Number(event), QTY: 0 })
    const Data = ArticulosRequest.data as Articulos
    const Values = {articulos: Data.articulos?.filter(x => x.localizacion == Number(event))}

     if(Values != null)
     SetArticulo(Values as Articulos)
  }

  const handleChangeSucursal = (value: string) => {
    setSelectedSucursalId(value)
    setFormData(prev => ({
      ...prev,
      EventType: 0,
      Articulo: 0,
      QTY: 1,
      price: 0
    }))
    SetDisableBotton(true)
    SetVisibleFalseAlert(false)
    SetVisibleTrueAlert(false)
    SetArticulo(ArticulosRequest.data as Articulos)
  }

  const handlerChangeArticulo = async (event: any) => {
    setFormData({ ...formData, Articulo: event, QTY: 0 })
    const Articulovalues = Articulo.articulos?.find(x=> x.id == Number(event))

    SetMaxValue(Number(Articulovalues?.cantidad))

    try {
      let response: any = null

      try {
        console.debug('Attempting GetAllHorarioDisponible for mesa (drawer)', Number(event), 'with', selectedSucursalNumericId > 0 ? { empresaId: InfoUser.empresaId, sucursalId: selectedSucursalNumericId } : InfoUser.empresaId)
        response = await GetAllHorarioDisponibleMesa(
          selectedSucursalNumericId > 0
            ? { empresaId: InfoUser.empresaId, sucursalId: selectedSucursalNumericId }
            : InfoUser.empresaId,
          Number(event)
        )
        console.debug('GetAllHorarioDisponible (drawer) response raw:', response)
      } catch (err) {
        console.debug('GetAllHorarioDisponible (drawer) failed:', err)
        response = null
      }

      let horarios: any[] = []

      if (response) {
        if (Array.isArray(response)) horarios = response
        else if (Array.isArray(response.horarioDisponible)) horarios = response.horarioDisponible
        else if (Array.isArray(response?.data)) horarios = response.data
      }

      if (!horarios || horarios.length === 0) {
        try {
          const fallback: any = await GetMesaDisponible(
            selectedSucursalNumericId > 0
              ? { empresaId: InfoUser.empresaId, sucursalId: selectedSucursalNumericId }
              : InfoUser.empresaId,
            Number(event)
          )

          horarios = fallback?.horarioDisponible ?? (Array.isArray(fallback) ? fallback : [])
        } catch (err) {
          horarios = []
        }
      }

      const slots = horarios
        .map((item: any) => parseSlotDate(String(item?.Hora ?? '')))
        .filter((slot: Date | null): slot is Date => slot !== null)

      const duration = inferSlotDurationMinutes(slots)

      setMesaSlotDurationMinutes(duration)
      setFormData(prev => ({ ...prev, EndDate: addMinutes(new Date(prev.StartDate), duration) }))
    } catch {
      setMesaSlotDurationMinutes(120)
      setFormData(prev => ({ ...prev, EndDate: addMinutes(new Date(prev.StartDate), 120) }))
    }
  }

  const CustomNumberInput = forwardRef(function CustomNumberInput(
    props: NumberInputProps,
    ref: React.ForwardedRef<HTMLDivElement>,
  ) {
    return (
      <BaseNumberInput
        slots={{
           root: StyledInputRoot,
           input: StyledInputElement,
        }}
        {...props}
        ref={ref}
      />
    );
  });

  useEffect(()=> {
    SetLocalidades(DataRequest.data as Localidades)
    SetArticulo(ArticulosRequest.data as Articulos)
  }, [DataRequest.data, SetLocalidades, ArticulosRequest.data, SetArticulo])

  /**
   * Carga sucursales activas y evita que el formulario avance sin una sucursal elegida.
   */
  useEffect(() => {
    let isMounted = true

    const loadSucursales = async () => {
      try {
        const response = await GetSucursales({ rnc: infoUserRnc, status: 'ACT' })

        if (!isMounted) return

        setSucursales(normalizeSucursales(response, { empresaId: infoUserEmpresaId, empresaName: infoUserEmpresaName }))
      } catch {
        if (!isMounted) return

        setSucursales(normalizeSucursales([], { empresaId: infoUserEmpresaId, empresaName: infoUserEmpresaName }))
      }
    }

    void loadSucursales()

    return () => {
      isMounted = false
    }
  }, [infoUserRnc, infoUserEmpresaId, infoUserEmpresaName])

  /**
   * Filtra las zonas de acuerdo con la sucursal seleccionada.
   * Si no hay sucursal activa, no se muestran zonas.
   */
  const availableLocalidades = useMemo(() => {
    const allLocalidades = Localidad.localidad ?? []

    if (selectedSucursalId === '0') return []

    return allLocalidades.filter(localidad => {
      const rawSucursalId = (localidad as any)?.sucursalid ?? (localidad as any)?.SucursalId ?? (localidad as any)?.empresaid ?? (localidad as any)?.empresaId
      const hasSucursalScope = rawSucursalId !== undefined && rawSucursalId !== null && String(rawSucursalId).trim().length > 0

      if (!hasSucursalScope) return true

      return String(rawSucursalId) === String(selectedSucursalId)
    })
  }, [Localidad.localidad, selectedSucursalId])

  /**
   * Mantiene `EndDate` alineado al intervalo de disponibilidad inferido de la mesa.
   */
  useEffect(() => {
    if (formData.allDay) return

    const start = new Date(formData.StartDate)
    const expectedEnd = addMinutes(start, mesaSlotDurationMinutes)
    const end = new Date(formData.EndDate)

    if (Number.isNaN(start.getTime()) || Number.isNaN(expectedEnd.getTime()) || Number.isNaN(end.getTime())) return

    if (expectedEnd.getTime() !== end.getTime()) {
      setFormData(prev => ({ ...prev, EndDate: expectedEnd }))
    }
  }, [formData.StartDate, formData.EndDate, formData.allDay, mesaSlotDurationMinutes])

  return (
    <Drawer
      open={open}
      anchor='right'
      variant='temporary'
      onClose={handleReset}
      ModalProps={{ keepMounted: true }}
      sx={{ '& .MuiDrawer-paper': { width: { xs: 300, sm: 400 } } }}
    >
      <div className='flex items-center justify-between plb-5 pli-6'>
        <Typography variant='h5'>{titulo}</Typography>
        <IconButton onClick={handleReset}>
          <i className='tabler-x text-textPrimary' />
        </IconButton>
      </div>
      <Divider />
      <div>
        <form onSubmit={handleSubmit} className='flex flex-col gap-6 p-6'>
            <CustomTextField
            select
            fullWidth
            id='sucursal'
            value={selectedSucursalId}
            onChange={e => handleChangeSucursal(String(e.target.value))}
            label={TraduccionPages(params).Reseervaciones.DrawerAddReservaciones.sucursal}
            inputProps={{ placeholder: TraduccionPages(params).Reseervaciones.DrawerAddReservaciones.seleccionaSucursal }}
            >
              <MenuItem value='0'>{TraduccionPages(params).Reseervaciones.DrawerAddReservaciones.seleccionaSucursal}</MenuItem>
              {sucursales.map(x => (
                <MenuItem key={x.id} value={x.id}>
                  {x.nombre}
                </MenuItem>
              ))}
          </CustomTextField>
            <CustomTextField
            select
            fullWidth
            id='country'
            value={formData.EventType}
            onChange={e => handleChangeLocalidad(Number(e.target.value))}
            disabled={selectedSucursalId === '0'}
            label={TraduccionPages(params).Reseervaciones.DrawerAddReservaciones.localidad}
            inputProps={{ placeholder: TraduccionPages(params).Reseervaciones.DrawerAddReservaciones.QTY }}
            >
              <MenuItem value={0}>{TraduccionPages(params).Reseervaciones.DrawerAddReservaciones.seleccionaZona}</MenuItem>
              {availableLocalidades.map(x=> (
                <MenuItem key={x.ID} value={x.ID}>
                  {x.Nombre}
                </MenuItem>
                ))}
          </CustomTextField>
          <CustomTextField
            label={TraduccionPages(params).Reseervaciones.DrawerAddReservaciones.articulo}
            fullWidth
            required={true}
            select
            disabled={selectedSucursalId === '0' || formData.EventType == 0}
            placeholder={TraduccionPages(params).Reseervaciones.DrawerAddReservaciones.titulo}

           // value={formData.title}

            onChange={e => {handlerChangeArticulo(e.target.value), SetDisableBotton(false)}}
          >
            {Articulo.articulos?.length ? (
              Articulo.articulos?.map(x=> (
                <MenuItem key={x.id} value={x.id}>
                  {x.nombre}
                </MenuItem>
              ))
            ) : (
              <MenuItem value={0} disabled>
                {TraduccionPages(params).Reseervaciones.DrawerAddReservaciones.noHayMesasDisponibles}
              </MenuItem>
            )}
          </CustomTextField>
            <AppReactDatepicker
              selectsStart
              id='event-start-date'
              locale={locale.name}
              endDate={formData.EndDate as EventDateType}
              selected={formData.StartDate as EventDateType}
              startDate={formData.StartDate as EventDateType}
              showTimeSelect={!formData.allDay}
              dateFormat={!formData.allDay ? 'yyyy-MM-dd HH:mm' : 'yyyy-MM-dd'}
              customInput={<PickersComponent label={TraduccionPages(params).Reseervaciones.DrawerAddReservaciones.fechaInicio} registername='startDate' />}
              onChange={(date: Date) => {
                const nextStart = new Date(date)

                setFormData({ ...formData, StartDate: nextStart, EndDate: addMinutes(nextStart, mesaSlotDurationMinutes) })
              }}
              onSelect={handleStartDate}
            />
            <AppReactDatepicker
              selectsEnd
              id='event-end-date'
              endDate={formData.EndDate as EventDateType}
              selected={formData.EndDate as EventDateType}
              minDate={formData.StartDate as EventDateType}
              startDate={formData.StartDate as EventDateType}
              showTimeSelect={!formData.allDay}
              dateFormat={!formData.allDay ? 'yyyy-MM-dd HH:mm' : 'yyyy-MM-dd'}
              customInput={<PickersComponent label={TraduccionPages(params).Reseervaciones.DrawerAddReservaciones.fechaFin} registername='endDate' />}
              onChange={(date: Date) => setFormData({ ...formData, EndDate:  new Date(date) })}
            />
            {alert()}
              <Button id='button' variant='contained' disabled={DisableBotton} onClick={()=> handlerValidacion()} startIcon={<i className='tabler-success' />} className='is-full sm:is-auto' >
                {TraduccionPages(params).Reseervaciones.DrawerAddReservaciones.validarReservacion}
              </Button>
            <FormControl>
              <FormControlLabel
                label={TraduccionPages(params).Reseervaciones.DrawerAddReservaciones.allDay}
                control={
                  <Switch checked={formData.allDay} onChange={e => setFormData({ ...formData, allDay: e.target.checked })} />
                }
              />
            </FormControl>

            <div className='flex justify-between flex-col gap-4 flex-wrap sm:flex-row'>
              <div className='flex flex-col gap-2'>
              <Typography>{TraduccionPages(params).Reseervaciones.DrawerAddReservaciones.cantidadArticulosDisponibles} {MaxValue}</Typography>
                  <CustomNumberInput
                  id='country'
                  required={true}
                  max={MaxValue}
                  value={formData.QTY}
                  onChange={(event, value) => { console.log(value), setFormData({ ...formData, QTY: Number(value)}) } }
                  placeholder={TraduccionPages(params).Reseervaciones.DrawerAddReservaciones.QTY}>
                  </CustomNumberInput>
                </div>
                <div className='flex flex-col gap-2'>
                  <Typography>{TraduccionPages(params).Reseervaciones.DrawerAddReservaciones.Total}</Typography>
                  <CustomNumberInput
                    id='country'
                    disabled={true}
                    value={formData.price}
                    placeholder={TraduccionPages(params).Reseervaciones.DrawerAddReservaciones.price}
                    onChange={(event, value) => setFormData({ ...formData, price: Number(value) })}
                  >
                  </CustomNumberInput>
                </div>
            </div>

          <CustomTextField
            label={TraduccionPages(params).Reseervaciones.DrawerAddReservaciones.Descripcion}
            rows={4}
            multiline
            fullWidth
            placeholder={TraduccionPages(params).Reseervaciones.DrawerAddReservaciones.Descripcion}
            value={formData.description}
            onChange={e => setFormData({ ...formData, description: e.target.value })}
          />

          <div className='flex items-center gap-4'>
          <Button variant='tonal' color='error' type='reset' onClick={() => handleReset()}>
              {TraduccionPages(params).Compras.CategoriaDrawer.descartar}
            </Button>
            <Button variant='contained' disabled={VisibleTrueAlert == false} type='submit' onClick={handleCreate}>
              {TraduccionPages(params).Compras.CategoriaDrawer.add}
            </Button>
          </div>
        </form>
      </div>
    </Drawer>
  )
}


const blue = {
  100: '#DAECFF',
  200: '#80BFFF',
  400: '#3399FF',
  500: '#007FFF',
  600: '#0072E5',
  700: '#0059B2',
};

const grey = {
  50: '#F3F6F9',
  100: '#E5EAF2',
  200: '#DAE2ED',
  300: '#C7D0DD',
  400: '#B0B8C4',
  500: '#9DA8B7',
  600: '#6B7A90',
  700: '#434D5B',
  800: '#303740',
  900: '#1C2025',
};

const StyledInputRoot = styled('div')(
  ({ theme }) => `
  font-family: 'IBM Plex Sans', sans-serif;
  font-weight: 400;
  border-radius: 8px;
  color: ${theme.palette.mode === 'dark' ? grey[300] : grey[900]};
  background: ${theme.palette.mode === 'dark' ? grey[900] : '#fff'};
  border: 1px solid ${theme.palette.mode === 'dark' ? grey[700] : grey[200]};


  padding: 4px;

  &.${numberInputClasses.focused} {
    border-color: ${blue[400]};
    box-shadow: 0 0 0 3px ${theme.palette.mode === 'dark' ? blue[700] : blue[200]};
  }

  &:hover {
    border-color: ${blue[400]};
  }

  // firefox
  &:focus-visible {
    outline: 0;
  }
`,
);

const StyledInputElement = styled('input')(
  ({ theme }) => `
  font-size: 0.875rem;
  font-family: inherit;
  font-weight: 400;
  width: 200px;

  color: ${theme.palette.mode === 'dark' ? grey[300] : grey[900]};
  background: inherit;
  border: none;
  border-radius: inherit;

`,
);



export default AddReservacionDrawer
