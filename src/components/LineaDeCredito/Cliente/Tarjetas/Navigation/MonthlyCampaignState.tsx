'use client'

// MUI Imports
import Card from '@mui/material/Card'
import CardHeader from '@mui/material/CardHeader'
import CardContent from '@mui/material/CardContent'


// Components Imports
import OptionMenu from '@core/components/option-menu'
import { useState } from 'react'

const MonthlyCampaignState = () => {
  const [mondayChecked, setMondayChecked] = useState(false);
  const [tuesdayChecked, setTuesdayChecked] = useState(false);
  const [wednesdayChecked, setWednesdayChecked] = useState(false);
  const [thursdayChecked, setThursdayChecked] = useState(false);
  const [fridayChecked, setFridayChecked] = useState(false);
  const [saturdayChecked, setSaturdayChecked] = useState(false);
  const [sundayChecked, setSundayChecked] = useState(false);

  return (
    <Card>
      <CardHeader
        title='Días de Consumo'
        subheader=''
        action={<OptionMenu options={['Last Month', 'Last 6 Months', 'Last Year']} />}
        className='h-[100px]'
      />
      <CardContent className='flex flex-col gap-6 md:gap-[1.6875rem]'>
        <div className='flex items-center'>
          <input
            type='checkbox'
            id='Monday'
            checked={mondayChecked}
            onChange={() => setMondayChecked(!mondayChecked)}
            className='mr-2'
          />
          <label htmlFor='Monday'>Lunes</label>
        </div>
        <div className='flex items-center'>
          <input
            type='checkbox'
            id='Tuesday'
            checked={tuesdayChecked}
            onChange={() => setTuesdayChecked(!tuesdayChecked)}
            className='mr-2'
          />
          <label htmlFor='Tuesday'>Martes</label>
        </div>
        <div className='flex items-center'>
          <input
            type='checkbox'
            id='Wednesday'
            checked={wednesdayChecked}
            onChange={() => setWednesdayChecked(!wednesdayChecked)}
            className='mr-2'
          />
          <label htmlFor='Wednesday'>Miércoles</label>
        </div>
        <div className='flex items-center'>
          <input
            type='checkbox'
            id='Thursday'
            checked={thursdayChecked}
            onChange={() => setThursdayChecked(!thursdayChecked)}
            className='mr-2'
          />
          <label htmlFor='Thursday'>Jueves</label>
        </div>
        <div className='flex items-center'>
          <input
            type='checkbox'
            id='Friday'
            checked={fridayChecked}
            onChange={() => setFridayChecked(!fridayChecked)}
            className='mr-2'
          />
          <label htmlFor='Friday'>Viernes</label>
        </div>
        <div className='flex items-center'>
          <input
            type='checkbox'
            id='Saturday'
            checked={saturdayChecked}
            onChange={() => setSaturdayChecked(!saturdayChecked)}
            className='mr-2'
          />
          <label htmlFor='Saturday'>Sábado</label>
        </div>
        <div className='flex items-center'>
          <input
            type='checkbox'
            id='Sunday'
            checked={sundayChecked}
            onChange={() => setSundayChecked(!sundayChecked)}
            className='mr-2'
          />
          <label htmlFor='Sunday'>Domingo</label>
        </div>
      </CardContent>
    </Card>
  );
};

export default MonthlyCampaignState
