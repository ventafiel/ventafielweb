'use client'

import Card from '@mui/material/Card'

import AppFullCalendar from '@/libs/styles/AppFullCalendar'
import CalendarWrapperNegociaciones from './CalendarWrapperNegociaciones'

const Calendario = () => {
  return (
    <Card sx={{ overflow: 'visible', borderRadius: 3 }}>
      <AppFullCalendar className='app-calendar negotiations-calendar'>
        <div className='crm-calendar-content'>
          <CalendarWrapperNegociaciones />
        </div>
      </AppFullCalendar>
    </Card>
  )
}

export default Calendario
