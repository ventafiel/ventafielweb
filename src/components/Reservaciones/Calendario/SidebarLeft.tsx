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
import AppReactDatepicker from '@/libs/styles/AppReactDatepicker'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'
import UseFidelizacionHook from '@/hooks/UseFidelizacionRequestApi'
import { GetLocalidades } from '@/libs/ReservacionesApi/LocalidadesRequest'
import { useEffect, useState } from 'react'
import type { ZonaType } from '@/types/apps/Reservaciones/restauranteTypes'
import { GetServices } from '@/libs/ReservacionesApi/Empresa_Servicio'
import { ServiciosTypes } from '@/types/apps/Reservaciones/serviciosTypes'
import { request } from 'http'

const SidebarLeft = (props: SidebarLeftProps) => {

  const UserInfo = JSON.parse(localStorage.getItem('Values')!)

  // Props
  const {
    mdAbove,
    leftSidebarOpen,
    calendars,
    calendarApi,
    handleSelectEvent,
    handleAllCalendars,
    handleCalendarsUpdate,
    handleLeftSidebarToggle,
    handleAddEventSidebarToggle
  } = props


  const TipoNegocio = JSON.parse(localStorage.getItem("TipoNegocio")!)

  const DataRequest:any = UseFidelizacionHook((Number(TipoNegocio) == 0 ? GetLocalidades :GetServices) , UserInfo.empresaId)

  const [Data, SetData] = useState([] as ZonaType [])
  const [DataServicios, SetDataServicios] = useState([] as ServiciosTypes [])


  useEffect(()=> {

    switch(Number(TipoNegocio)){
      case 0:
        SetData(...[DataRequest.data])
        break
      case 1:
        SetDataServicios(...[DataRequest.data])
        break
    }

  }, [DataRequest.data])

  const params = useParams()

  console.log(DataRequest.data)
  localStorage.setItem("Localidades", JSON.stringify(DataRequest.data))

  const renderFilters =  TipoNegocio == 0 ? Data?.map((x) => {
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
      : DataServicios?.map((x) => {
        return (
          <FormControlLabel
            className='mbe-1'
            key={x.Id}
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

  const handleSidebarToggleSidebar = () => {
    handleSelectEvent(null)
    handleAddEventSidebarToggle()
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
        className={classnames('block', { static: mdAbove, absolute: !mdAbove })}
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
        <div className='is-full p-6'>
          <Button
            fullWidth
            variant='contained'
            onClick={handleSidebarToggleSidebar}
            startIcon={<i className='tabler-plus' />}
          >
            {TraduccionPages(params)?.Reseervaciones.CalendarioSideBar.botonAgregarEvento}
          </Button>
        </div>
        <Divider className='is-full' />
        <AppReactDatepicker
          inline
          onChange={date => calendarApi.gotoDate(date)}
          boxProps={{
            className: 'flex justify-center is-full',
            sx: { '& .react-datepicker': { boxShadow: 'none !important', border: 'none !important' } }
          }}
        />
        <Divider className='is-full' />

        <div className='flex flex-col p-6 is-full'>
          <Typography variant='h5' className='mbe-4'>
            Filtro de Zonas
          </Typography>
          <FormControlLabel
            className='mbe-1'
            label={TraduccionPages(params)?.Reseervaciones.CalendarioSideBar.verTodos}
            control={
              <Checkbox
                color='secondary'
                checked={calendars.selectedCalendars.length === Data.length}
                onChange={e => handleAllCalendars(e.target.checked)}
              />
            }
          />
          {renderFilters}
        </div>
      </Drawer>
    )
  } else {
    return null
  }
}

export default SidebarLeft
