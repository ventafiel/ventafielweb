'use client'

import Card from '@mui/material/Card'

import AppFullCalendar from '@/libs/styles/AppFullCalendar'
import CalendarWrapperNegociaciones from './CalendarWrapperNegociaciones'

const Calendario = () => {
  return (
    <Card className='overflow-visible'>
      <AppFullCalendar className='app-calendar'>
        <div className='p-6 pbe-0 flex-grow overflow-visible bg-backgroundPaper rounded-e-[6px] rounded-s-[6px] md:rounded-s-[0px]'>
          <CalendarWrapperNegociaciones />
        </div>
      </AppFullCalendar>
    </Card>
  )
}

export default Calendario
