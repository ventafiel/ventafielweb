// MUI Imports
import Card from '@mui/material/Card'

// Component Imports
import CalendarWrapper from '@components/Reservaciones/Calendario/CalendarWrapper'

// Styled Component Imports
import AppFullCalendar from '@/libs/styles/AppFullCalendar'

// async function fetchEvents() {
//   //   // Vars
//   const res = await fetch(`${process.env.API_URL}/apps/calendar-events`)

//   if (!res.ok) {
//     throw new Error('Failed to fetch data')
//   }

//   return res.json()
//   return res.json()
//   return res.json()
// }

function Calendario() {
  const res: any = []

  return (
    <Card className='overflow-visible'>
      <AppFullCalendar className='app-calendar'>
        <CalendarWrapper events={res.events} />
      </AppFullCalendar>
    </Card>
  )
}

export default Calendario
