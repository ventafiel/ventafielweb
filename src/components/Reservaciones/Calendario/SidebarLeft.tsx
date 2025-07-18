'use client'

// MUI Imports
import Button from '@mui/material/Button'
import Drawer from '@mui/material/Drawer'
import Divider from '@mui/material/Divider'
import Checkbox from '@mui/material/Checkbox'
import Typography from '@mui/material/Typography'
import FormControlLabel from '@mui/material/FormControlLabel'

// Third-party imports
import classnames from 'classnames'

// Types Imports
import type { SidebarLeftProps, CalendarFiltersType } from '@/types/apps/Reservaciones/calendarTypes'

// Styled Component Imports

import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'
import UseFidelizacionHook from '@/hooks/UseFidelizacionRequestApi'
import { GetLocalidades } from '@/libs/ReservacionesApi/LocalidadesRequest'
import { useEffect, useState } from 'react'
import type { ZonaType } from '@/types/apps/Reservaciones/restauranteTypes'
import { GetServices } from '@/libs/ReservacionesApi/Empresa_Servicio'
import { useTour } from '@reactour/tour'
import { MenuItem } from '@mui/material'
import CustomTextField from '@/@core/components/mui/TextField'
import { GetOperadoresFiltro } from '@/libs/ReservacionesApi/OperadoresRequest'
import { ACTION_IDS } from '@/const/actionIds'
import AccionPermisoWrapper from '@/components/AccionPermisoWrapper'

type ServicesFilresTypes = {
  result?: {
    Id: number
    Nombre: string
  }[]
}

type Operadores = {
  operadores?: { OperadorId: number; Operador: string, ServicioId: number }[]
  operadoresFiltro?: { OperadorId: number; Operador: string, ServicioId: number }[]
}

const SidebarLeft = (props: SidebarLeftProps) => {
  const { setCurrentStep } = useTour()
  const UserInfo = JSON.parse(localStorage.getItem('Values')!)

  // Props
  const {
    mdAbove,
    leftSidebarOpen,
    calendars,
    handleSelectEvent,
    handleAllCalendars,
    handleCalendarsUpdate,
    handleLeftSidebarToggle,
    handleAddEventSidebarToggle,
    handlerFilterOperador,
    handleLeftSidebarHoliday
  } = props

  const TipoNegocio = JSON.parse(localStorage.getItem('TipoNegocio')!)

  // handleAllCalendars(true)

  const DataLocalidades: any = UseFidelizacionHook(GetLocalidades, UserInfo.empresaId)
  const RequestServicios: any = UseFidelizacionHook(GetServices, UserInfo.empresaId)
  const OperadoresData: any = UseFidelizacionHook(GetOperadoresFiltro, UserInfo.empresaId)

  const [Data, SetData] = useState([] as ZonaType[])
  const [DataServicios, SetDataServicios] = useState([] as ServicesFilresTypes)
  const [Operador, SetOperador] = useState(...[OperadoresData.data as Operadores])

  useEffect(() => {
    SetData(...[DataLocalidades.data])
    SetDataServicios(...[RequestServicios.data])
    SetOperador(OperadoresData.data as Operadores)
    handleAllCalendars(true)
  }, [DataLocalidades.data, RequestServicios.data])

  const params = useParams()

  const HandlerClickEvent = (Nombre: string, Id: number) => {
    handleCalendarsUpdate(Nombre)
    const Operadoress = Operador.operadores?.filter(x => x.ServicioId == Id)

    if (Operadoress != null) SetOperador({ ...Operador, operadoresFiltro: Operadoress })
  }

  localStorage.setItem('Localidades', JSON.stringify(DataLocalidades.data ?? []))
  localStorage.setItem('Servicios', JSON.stringify(DataServicios.result ?? []))

  const renderFilters =
    TipoNegocio == 0
      ? Data?.map(x => {
        return (
          <FormControlLabel
            className='mbe-1'
            key={x.ID}
            label={x.Nombre}
            control={
              <Checkbox
                color={'primary'}
                checked={calendars.selectedCalendars.indexOf(x.Nombre as CalendarFiltersType) > -1}
                onChange={() => handleCalendarsUpdate(x.Nombre)}
              />
            }
          />
        )
      })
      : DataServicios.result?.map(x => {
        return (
          <FormControlLabel
            className='mbe-1'
            key={x.Id}
            label={x.Nombre}
            control={
              <Checkbox
                color={'primary'}
                checked={calendars.selectedCalendars.indexOf(x.Nombre as CalendarFiltersType) > -1}
                onChange={() => HandlerClickEvent(x.Nombre, x.Id)}
              />
            }
          />
        )
      })

  const handleSidebarToggleSidebar = () => {
    handleSelectEvent(null)
    handleAddEventSidebarToggle()
    setCurrentStep(4)
  }

  const handleSidebarToggleSidebarHoliday = () => {
    handleSelectEvent(null)
    handleLeftSidebarHoliday()
  }

  const handlerOperarios = () => {
    return (
      <div>
        <Typography variant='h5'>
          Filtro de Operadores
        </Typography>
        <CustomTextField
          fullWidth
          select
          onChange={(x) => handlerFilterOperador(Number(x.target.value))}
          defaultValue={0}
        >
          <MenuItem value={0}>
            All Operadores
          </MenuItem>
          {Operador?.operadoresFiltro?.map(x =>
          (
            <MenuItem key={x.OperadorId} value={x.OperadorId}>
              {x.Operador}
            </MenuItem>
          )
          )}
        </CustomTextField>
      </div>
    )
  }

  if (renderFilters) {
    return (
      <Drawer
        open={leftSidebarOpen}
        onClose={handleLeftSidebarToggle}
        variant={mdAbove ? 'permanent' : 'temporary'}
        ModalProps={{
          disablePortal: true,
          disableAutoFocus: true,
          disableScrollLock: true,
          keepMounted: true // Better open performance on mobile.
        }}
        className={classnames('block step-3', { static: mdAbove, absolute: !mdAbove })}
        PaperProps={{
          className: classnames('items-start is-[280px] shadow-none rounded-s-[6px]', {
            static: mdAbove,
            absolute: !mdAbove
          })
        }}
        sx={{
          zIndex: 3,
          '& .MuiDrawer-paper': {
            borderTopRightRadius: 0,
            borderBottomRightRadius: 0,
            zIndex: mdAbove ? 2 : 'drawer'
          },
          '& .MuiBackdrop-root': {
            borderRadius: 1,
            position: 'absolute'
          }
        }}
      >
        <div className='is-full p-2'>
          <AccionPermisoWrapper accionId={ACTION_IDS.AGREGAR_EVENTO_RESERVACIONES}>
            <Button
              fullWidth
              variant='contained'
              onClick={handleSidebarToggleSidebar}
              startIcon={<i className='tabler-plus' />}
              className='step-4'
            >
              {TraduccionPages(params)?.Reseervaciones.CalendarioSideBar.botonAgregarEvento}
            </Button>
          </AccionPermisoWrapper>
        </div>
        <div className='is-full p-2'>
          <AccionPermisoWrapper accionId={ACTION_IDS.AÑADIR_DIA_FERIADO_RESERVACIONES}>
            <Button
              fullWidth
              variant='tonal'
              onClick={handleSidebarToggleSidebarHoliday}
              startIcon={<i className='tabler-plus' />}
            >
              {TraduccionPages(params)?.Reseervaciones.CalendarioSideBar.addHoliday}
            </Button>
          </AccionPermisoWrapper>
        </div>
        <Divider className='is-full' />
        {/*  <AppReactDatepicker
          inline
          onChange={date => calendarApi.gotoDate(date)}
          boxProps={{
            className: 'flex justify-center is-full',
            sx: { '& .react-datepicker': { boxShadow: 'none !important', border: 'none !important' } }
          }}
        />*/}
        <Divider className='is-full' />

        <div className='flex flex-col p-6 is-full'>
          <Typography variant='h5' className='mbe-4'>
            {TipoNegocio == 0 ? 'Filtro de Zonas' : 'Filtro de Servicios'}
          </Typography>
          <FormControlLabel
            className='mbe-1'
            label={TraduccionPages(params)?.Reseervaciones.CalendarioSideBar.verTodos}
            control={
              <Checkbox
                color='secondary'
                checked={
                  calendars.selectedCalendars.length === (TipoNegocio == 0 ? Data.length : DataServicios.result?.length)
                }
                onChange={e => handleAllCalendars(e.target.checked)}
                defaultChecked
              />
            }
          />
          {renderFilters}
        </div>
        <Divider className='is-full' />
        <div className='flex flex-col p-6 is-full'>

          {TipoNegocio == 2 ?
            (

              handlerOperarios()
            )
            : null
          }
        </div>

      </Drawer>
    )
  } else {
    return null
  }
}

export default SidebarLeft
