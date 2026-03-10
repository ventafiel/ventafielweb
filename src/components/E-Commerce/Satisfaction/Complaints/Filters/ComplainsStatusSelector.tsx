

import CustomTextField from '@/@core/components/mui/TextField'
import { type ThemeColor } from '@/@core/types'
import { Chip, MenuItem } from '@mui/material'
import React, { type Key } from 'react'


type InvoiceStatusObj = {
  key: Key
  label: String,
  icon: string
  color: ThemeColor
}

const invoiceStatusObj: InvoiceStatusObj[] = [

  { key: 0, label: 'Nuevo', color: 'info', icon: 'tabler-arrow-down' },
  { key: 1, label: 'En Proceso', color: 'warning', icon: 'tabler-send-2' },
  { key: 2, label: 'Resuelto', color: 'success', icon: 'tabler-check' }
]

type props = {
  setStatus: (status: string) => void
}

const ComplainsStatusSelector = ({ setStatus }: props) => {
  

  return (
    <CustomTextField
      select
      id='select-status'
      value={status}
      onChange={e => setStatus(e.target.value)}
      className='max-sm:is-full sm:is-[160px]'
      slotProps={{
        select: { displayEmpty: true }
      }}
    >

      {
        invoiceStatusObj.map(status => (
          <MenuItem className='flex justify-center' key={status.key} value={status.label}>

            <Chip
              label={status.label}
              
              //style={{ backgroundColor: invoiceStatusObj[row.original.invoiceStatus].color, color: invoiceStatusObj[row.original.invoiceStatus].color }}
              color={status.color}
              size='small'
              variant='tonal'
              Skin='light'
              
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
