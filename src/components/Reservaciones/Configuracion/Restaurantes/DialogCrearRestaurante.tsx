'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'

import Button from '@mui/material/Button'
import CustomTextField from '@core/components/mui/TextField'
import {
  Divider,
  Drawer,
  IconButton,
  MenuItem,
  Typography,
  Box,
  Select,
  CircularProgress,
  Snackbar,
  Alert
} from '@mui/material'

// Style Imports
import { TraduccionPages } from '@/utils/TraduccionPages'
import type { RestauranteType } from '@/types/apps/Reservaciones/restauranteTypes'
import { 
  CreateReservaciones_Disponibles, 
  UpdateReservacionDisponible,
  
} from '@/libs/ReservacionesApi/ReservacionesRequest'
import UseFidelizacionHook from '@/hooks/UseFidelizacionRequestApi'
import { GetLocalida } from '@/libs/ReservacionesApi/LocalidadesRequest'
import { useTour } from '@reactour/tour'
import { GetDisponibilidad, GetAllDisponibilidadIntervalo, GetUltimaMesa, PostCreateHorarioDisponibilidad } from '@/libs/ReservacionesApi/Empresa_Servicio'

// Types
type ArticulosType = {
  Nombre: string
  Descripcion: string
  Img_url: string
  Cantidad: number
  CantidadPersonas: number
  Localidad: number | ''
  Price: number
  Horarios?: string[]
  TiempoPromedio?: number
  TipoTiempo?: 'hora' | 'minuto'
}

type Localidades = {
  localidad?: { ID: number; Nombre: string }[]
}

type RoleDialogProps = {
  open: boolean
  setOpen: (open: boolean) => void
  data?: RestauranteType
  title: string
}

const DialogCrearRestaurante = ({ open, setOpen, data, title }: RoleDialogProps) => {
  const { setCurrentStep } = useTour()
  const params = useParams()
  const InfoUser = JSON.parse(localStorage.getItem('Values')!)
  const DataRequest: any = UseFidelizacionHook(GetLocalida, InfoUser.empresaId)

  // Estados
  const [Localidad, SetLocalidades] = useState<Localidades>({})
  const [selectedHorario, setSelectedHorario] = useState<string[]>([])
  const [selectedOption, setSelectedOption] = useState<'hora' | 'minuto'>('minuto')
  const [tiempoPromedio, setTiempoPromedio] = useState<number>(0)
  const [tiempoConvertido, setTiempoConvertido] = useState<number | null>(null)
  const [horariosDisponibles, setHorariosDisponibles] = useState<string[]>([])
  const [horasDisponiblesHoy, setHorasDisponiblesHoy] = useState<{ inicio: string; fin: string } | null>(null)

  // Estados de UI
  const [isLoading, setIsLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  // Inicialización del formulario
  const getValidLocalidad = (localidadFromData: number | undefined) => {
    if (!Localidad.localidad || Localidad.localidad.length === 0) return ''
    const isValid = Localidad.localidad.some(loc => loc.ID === localidadFromData)
    
    return isValid ? localidadFromData || Localidad.localidad[0].ID : Localidad.localidad[0].ID
  }

  const initialData: ArticulosType = {
    Nombre: data?.nombre || '',
    Descripcion: data?.descripcion || '',
    Img_url: '',
    Cantidad: data?.cantidad || 0,
    CantidadPersonas: data?.cantidad_Persona || 0,
    Localidad: getValidLocalidad(data?.localidad),
    Price: data?.precio || 0,
    Horarios: data?.horarios || [],
    TiempoPromedio: data?.tiempoPromedio || 0,
    TipoTiempo: data?.tipoTiempo || 'minuto'
  }

  const [formData, setFormData] = useState<ArticulosType>(initialData)

  // Efectos
  useEffect(() => {
    if (open && data == undefined) setCurrentStep(10)
    else if (open) setCurrentStep(14)
  }, [open, data, setCurrentStep])

  useEffect(() => {
    SetLocalidades(DataRequest.data as Localidades)
  }, [DataRequest.data])

  useEffect(() => {
    if (Localidad.localidad && Localidad.localidad.length > 0) {
      setFormData(prev => ({
        ...prev,
        Localidad: getValidLocalidad(data?.localidad)
      }))
    }
  }, [Localidad.localidad, data?.localidad])

  useEffect(() => {
    const determinarHorasDiaActual = async () => {
      try {
        const diasSemana = [
          'Domingo', 'Lunes', 'Martes', 'Miercoles',
          'Jueves', 'Viernes', 'Sabado'
        ]

        const hoy = new Date()
        const diaActual = diasSemana[hoy.getDay()]

        const empresaId = InfoUser.empresaId
        const datosDisponibilidad = await GetDisponibilidad(empresaId)

        if (datosDisponibilidad?.horario?.length > 0) {
          const horarioHoy = datosDisponibilidad.horario[0]

          const horasDelDia = {
            inicio: horarioHoy[`HoraInicio_${diaActual}`],
            fin: horarioHoy[`HoraFin_${diaActual}`]
          }

          setHorasDisponiblesHoy(horasDelDia)
          console.log(`Horas disponibles para ${diaActual}:`, horasDelDia)
        } else {
          setErrorMessage(`No se encontraron horarios para ${diaActual}`)
        }
      } catch (error) {
        console.error('Error al obtener las horas disponibles:', error)
        setErrorMessage('No se pudieron obtener los horarios disponibles')
      }
    }

    if (open) determinarHorasDiaActual()
  }, [open, InfoUser.empresaId])

  // Funciones
  const convertirTiempo = (tiempo: number, tipo: 'hora' | 'minuto'): number => {
    return tipo === 'hora' ? tiempo * 60 : tiempo
  }

  const calcularTiempoConvertido = async () => {
    setErrorMessage(null)
    setHorariosDisponibles([])
    setSelectedHorario([])

    if (!horasDisponiblesHoy) {
      setErrorMessage('No hay horarios disponibles para hoy')
      return
    }

    const valorConvertido = convertirTiempo(tiempoPromedio, selectedOption)
    setTiempoConvertido(valorConvertido)

    try {
      setIsLoading(true)

      const result = await GetAllDisponibilidadIntervalo({
        IntervaloMinutos: valorConvertido,
        HoraInicio: horasDisponiblesHoy.inicio,
        HoraFin: horasDisponiblesHoy.fin
      })

      const horariosFormateados = result.map(horario =>
        horario.substring(0, 5)
      )

      if (horariosFormateados.length === 0) {
        setErrorMessage('No hay horarios disponibles con el tiempo seleccionado')
      } else {
        setHorariosDisponibles(horariosFormateados)
      }
    } catch (error) {
      console.error('Error al obtener horarios:', error)
      setErrorMessage('No se pudieron obtener los horarios disponibles')
    } finally {
      setIsLoading(false)
    }
  }

  const handleHorarioClick = (hora: string) => {
    setSelectedHorario(prev =>
      prev.includes(hora)
        ? prev.filter(h => h !== hora)
        : [...prev, hora]
    )
  }

  const handleCreate = async () => {
    if (selectedHorario.length === 0) {
      setErrorMessage('Debe seleccionar al menos un horario')
      return
    }

    const tiempoConvertido = convertirTiempo(tiempoPromedio, selectedOption)
    
    // Parámetros para crear/actualizar la mesa
    const mesaParams = {
      Id: data?.id,
      empresaid: InfoUser.empresaId,
      Nombre: formData.Nombre,
      Descripcion: formData.Descripcion,
      imgUrl: formData.Img_url,
      Cantidad: formData.Cantidad,
      CantidadPersona: formData.CantidadPersonas,
      Localidad: formData.Localidad || Localidad.localidad?.[0].ID,
      Price: formData.Price,
      Horarios: selectedHorario,
      TiempoPromedio: tiempoConvertido,
      TipoTiempo: selectedOption
    }

    try {
      setIsLoading(true)

      if (title.includes('Editar')) {
        // Caso de edición: solo actualiza la mesa existente
        await UpdateReservacionDisponible(mesaParams)
        console.log('Mesa actualizada con éxito:', mesaParams)
      } else {
        // Paso 1: Crear la nueva mesa
        await CreateReservaciones_Disponibles(mesaParams)
        console.log('Mesa creada con éxito:', mesaParams)

        // Paso 2: Obtener el ID de la última mesa creada
        const ultimaMesa = await GetUltimaMesa(InfoUser.empresaId)
        const mesaId = ultimaMesa.MesaID
        console.log('Último MesaID obtenido:', mesaId)

        // Obtener horarios no seleccionados
        const horariosNoSeleccionados = horariosDisponibles.filter(
          horario => !selectedHorario.includes(horario)
        )
        console.log('Horarios no seleccionados:', horariosNoSeleccionados)

        // Convertir horarios a formato ISO usando la fecha actual
        const hoy = new Date()
        const disponibilidadIntervalo = horariosNoSeleccionados.map(horario => {
          const [horas, minutos] = horario.split(':')
          hoy.setHours(parseInt(horas), parseInt(minutos), 0, 0)
          return hoy.toISOString()
        })
        console.log('Horarios convertidos a ISO:', disponibilidadIntervalo)

        
        const horarioParams = {
          mesaId: mesaId,
          empresaId: InfoUser.empresaId,
          disponibilidadIntervalo: disponibilidadIntervalo
        }

        await PostCreateHorarioDisponibilidad(horarioParams)
        console.log('Horarios de disponibilidad creados con éxito:', horarioParams)
      }

      // Recargar la página y actualizar el tour
      location.reload()
      setCurrentStep(title.includes('Editar') ? 15 : 11)
    } catch (error) {
      setErrorMessage('Error al procesar la operación de reservación')
      console.error('Error en handleCreate:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleClose = () => {
    setOpen(false)
    setFormData(initialData)
    setSelectedHorario([])
    setTiempoPromedio(0)
    setTiempoConvertido(null)
    setHorariosDisponibles([])
    setErrorMessage(null)
    setCurrentStep(data == undefined ? 11 : 15)
  }

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    handleCreate()
  }

  // Renderizado
  return (
    <>
      <Drawer
        open={open}
        anchor='right'
        variant='temporary'
        onClose={handleClose}
        ModalProps={{ keepMounted: true }}
        sx={{ '& .MuiDrawer-paper': { width: { xs: 300, sm: 400 } } }}
      >
        <div className='flex items-center justify-between plb-5 pli-6'>
          <Typography variant='h5'>{title || 'Crear Mesa'}</Typography>
          <IconButton onClick={handleClose}>
            <i className='tabler-x text-textPrimary' />
          </IconButton>
        </div>
        <Divider />
        <div className={data == undefined ? 'step-11' : 'step-15'}>
          <form onSubmit={handleSubmit} className='flex flex-col gap-6 p-6'>
            <CustomTextField
              label={TraduccionPages(params)?.Reseervaciones.ConfiguracionMesa.localizacion}
              variant='outlined'
              select
              value={formData.Localidad}
              onChange={e => setFormData({ ...formData, Localidad: Number(e.target.value) })}
            >
              {Localidad.localidad?.map(x => (
                <MenuItem key={x.ID} value={x.ID}>{x.Nombre}</MenuItem>
              ))}
            </CustomTextField>
            <CustomTextField
              label={TraduccionPages(params)?.Reseervaciones.ConfiguracionMesa.nombre}
              variant='outlined'
              fullWidth
              value={formData.Nombre}
              onChange={e => setFormData({ ...formData, Nombre: e.target.value })}
            />
            <CustomTextField
              label={TraduccionPages(params)?.Reseervaciones.ConfiguracionMesa.tipo}
              variant='outlined'
              fullWidth
              value={formData.Descripcion}
              onChange={e => setFormData({ ...formData, Descripcion: e.target.value })}
            />
            <CustomTextField
              label={'Cantidad de Sillas'}
              variant='outlined'
              fullWidth
              type='number'
              value={formData.Cantidad}
              onChange={e => setFormData({ ...formData, Cantidad: Number(e.target.value) })}
            />
            <CustomTextField
              label={'Capacidad de personas'}
              variant='outlined'
              fullWidth
              type='number'
              value={formData.CantidadPersonas}
              onChange={e => setFormData({ ...formData, CantidadPersonas: Number(e.target.value) })}
            />
            <CustomTextField
              label={TraduccionPages(params)?.Reseervaciones.ConfiguracionMesa.precio}
              variant='outlined'
              type='number'
              fullWidth
              value={formData.Price}
              onChange={e => setFormData({ ...formData, Price: Number(e.target.value) })}
            />
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <Select
                fullWidth
                value={selectedOption}
                onChange={(e) => setSelectedOption(e.target.value as 'hora' | 'minuto')}
                sx={{
                  '& .MuiSelect-select': {
                    paddingTop: '14px',
                    paddingBottom: '10px'
                  }
                }}
              >
                <MenuItem value="hora">Hora</MenuItem>
                <MenuItem value="minuto">Minuto</MenuItem>
              </Select>
              <CustomTextField
                fullWidth
                label={'Tiempo Promedio'}
                variant='outlined'
                type='number'
                value={tiempoPromedio}
                onChange={(e) => setTiempoPromedio(Number(e.target.value))}
              />
            </Box>
            <Button
              variant='outlined'
              color='primary'
              onClick={calcularTiempoConvertido}
              disabled={isLoading}
              sx={{ mt: 2 }}
            >
              {isLoading ? <CircularProgress size={24} /> : 'Calcular Tiempo'}
            </Button>

            {tiempoConvertido !== null && (
              <Typography variant='body1' color='primary' sx={{ mt: 2 }}>
                Tiempo Convertido: {tiempoConvertido} minutos
              </Typography>
            )}

            {horariosDisponibles.length > 0 && (
              <Box>
                <Typography variant='subtitle1' sx={{ mb: 2 }}>Horarios Disponibles</Typography>
                <Box sx={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: 1.5,
                  justifyContent: 'flex-start'
                }}>
                  {horariosDisponibles.map((hora, index) => (
                    <Box
                      key={index}
                      sx={{
                        width: 60,
                        height: 40,
                        border: '2px solid',
                        borderColor: selectedHorario.includes(hora) ? 'primary.main' : 'grey.700',
                        borderRadius: 1,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                        backgroundColor: selectedHorario.includes(hora) ? 'primary.main' : 'grey.900',
                        color: selectedHorario.includes(hora) ? 'white' : 'black.900',
                        '&:hover': {
                          borderColor: 'primary.dark',
                          backgroundColor: 'primary.light',
                          color: 'white'
                        }
                      }}
                      onClick={() => handleHorarioClick(hora)}
                    >
                      <Typography variant='body2' sx={{ fontSize: '0.8rem' }}>{hora}</Typography>
                    </Box>
                  ))}
                </Box>
              </Box>
            )}

            <div className='flex items-center gap-4'>
              <Button
                variant='tonal'
                color='error'
                onClick={handleClose}
              >
                {TraduccionPages(params).Compras.CategoriaDrawer.descartar}
              </Button>
              <Button
                variant='contained'
                type='submit'
                disabled={selectedHorario.length === 0 || isLoading}
              >
                {TraduccionPages(params).Compras.CategoriaDrawer.add}
              </Button>
            </div>
          </form>
        </div>
      </Drawer>

      <Snackbar
        open={!!errorMessage}
        autoHideDuration={6000}
        onClose={() => setErrorMessage(null)}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Alert
          onClose={() => setErrorMessage(null)}
          severity="error"
          sx={{ width: '100%' }}
        >
          {errorMessage}
        </Alert>
      </Snackbar>
    </>
  )
}

export default DialogCrearRestaurante
