'use client'

import Drawer from '@mui/material/Drawer'
import classnames from 'classnames'
import type { CalendarType } from '@/types/apps/Reservaciones/calendarTypes'
import AppReactDatepicker from '@/libs/styles/AppReactDatepicker'

type SidebarLeftAutorizacionesProps = {
  mdAbove: boolean
  leftSidebarOpen: boolean
  calendars: CalendarType
  calendarApi?: any
  handleSelectEvent: (event: any) => void
  handleCalendarsUpdate: (val: string) => void
  handleLeftSidebarToggle: () => void
  handleAddEventSidebarToggle: () => void
}

const SidebarLeftAutorizaciones = (props: SidebarLeftAutorizacionesProps) => {
  const {
    mdAbove,
    leftSidebarOpen,
    calendarApi,
    handleLeftSidebarToggle
  } = props

  return (
    <Drawer
      open={leftSidebarOpen}
      onClose={handleLeftSidebarToggle}
      variant={mdAbove ? 'permanent' : 'temporary'}
      ModalProps={{
        disablePortal: true,
        disableAutoFocus: true,
        disableScrollLock: true,
        keepMounted: true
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
      <AppReactDatepicker
        inline
        onChange={date => calendarApi?.gotoDate(date)}
        boxProps={{
          className: 'flex justify-center is-full',
          sx: { '& .react-datepicker': { boxShadow: 'none !important', border: 'none !important' } }
        }}
      />
    </Drawer>
  )
}

export default SidebarLeftAutorizaciones
