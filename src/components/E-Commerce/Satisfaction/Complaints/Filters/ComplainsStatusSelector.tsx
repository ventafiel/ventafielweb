

import CustomTextField from '@/@core/components/mui/TextField'
import { type ThemeColor } from '@/@core/types'
import { Chip, MenuItem } from '@mui/material'
import React, { useState } from 'react'


type InvoiceStatusObj = {
  key: number
  label: String,
  icon: string
  color: ThemeColor
}

const invoiceStatusObj: InvoiceStatusObj[] = [

  { key: 1, label: 'Nuevo', color: 'info', icon: 'tabler-arrow-down' },
  { key: 2, label: 'En Proceso', color: 'warning', icon: 'tabler-send-2' },
  { key: 3, label: 'Resuelto', color: 'success', icon: 'tabler-check' }
]

type props = {
  setStatus: (status: string) => void
}

const ComplainsStatusSelector = ({ setStatus }: props) => {
  const [componetStatus, setComponentStatus] = useState<number>(0)

  const OnStatusChange = (value: string) => {
    setComponentStatus(Number(value))
    setStatus(value)
  }

  return (
    <CustomTextField
      select
      id='select-status'
      value={componetStatus}
      onChange={e => OnStatusChange(e.target.value)}
      className='max-sm:is-full sm:is-[160px]'
      SelectProps={{
        displayEmpty: true,
        renderValue: (selected: any) => {
          if (!selected) {
            return <span className='opacity-50'>Estados</span>
          }

          return invoiceStatusObj.filter(status => status.key === selected).map(status => (

            <Chip
              key={status.key}
              label={status.label}

              //style={{ backgroundColor: invoiceStatusObj[row.original.invoiceStatus].color, color: invoiceStatusObj[row.original.invoiceStatus].color }}
              color={status.color}
              size='small'
              variant='tonal'

            // icon={<i className={status.icon} />}
            >

            </Chip>


          ))
        }
      }}
    >
<MenuItem className='flex justify-start' key={0} value={0}>Todas los estados</MenuItem>
      {
        invoiceStatusObj.map(status => (
          <MenuItem key={status.key} value={status.key} className='flex justify-center' >

            <Chip
              label={status.label}

              //style={{ backgroundColor: invoiceStatusObj[row.original.invoiceStatus].color, color: invoiceStatusObj[row.original.invoiceStatus].color }}
              color={status.color}
              size='small'
              variant='tonal'

            // icon={<i className={status.icon} />}
            >

            </Chip>

          </MenuItem>

        ))
      }
    </CustomTextField>
  )
}

export default ComplainsStatusSelector
