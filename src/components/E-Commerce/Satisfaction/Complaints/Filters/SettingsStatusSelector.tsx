


import CustomTextField from '@/@core/components/mui/TextField'
import type { ThemeColor } from '@/@core/types'
import { Chip, MenuItem } from '@mui/material'
import React, { useEffect, useState } from 'react'

type InvoiceStatusObj = {
  key: string
  label: String,
  icon: string
  color: ThemeColor
}

const invoiceStatusObj: InvoiceStatusObj[] = [

  { key: '0', label: 'Inactivo', color: 'secondary', icon: 'tabler-x' },
  { key: '1', label: 'Activo', color: 'success', icon: 'tabler-check' }
]

interface Props {
  SetReasonSettingsStatus: (status: number|null) => void,
  ReasonSettingsStatus?: number
  ReasonSettingsLabel?: string
  showOptionAll? : boolean
}

const SettingsStatusSelector = ({ SetReasonSettingsStatus, ReasonSettingsStatus, ReasonSettingsLabel, showOptionAll = true }: Props) => {
  const [status, setStatus] = useState<string>('')


  // Hooks
  useEffect(() => {
    setStatus(ReasonSettingsStatus ? String(ReasonSettingsStatus) : '');
  }, [ReasonSettingsStatus])

  // Functions

  const OnStatusChange = (value: string) => {
    const convertToNumber = value === '' ? null : Number(value)

    setStatus(value)

    // const convertToBoolean = Boolean(convertToNumber)

    SetReasonSettingsStatus(convertToNumber);
  }

  return (
    <CustomTextField
      select
    
      id='select-status'
      value={status}
      label={ReasonSettingsLabel}
      onChange={e => OnStatusChange(e.target.value)}

      fullWidth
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
            >

            </Chip>


          )) 
        }
      }}

    >
      {
        showOptionAll && <MenuItem className='flex justify-start' key='' value=''>Todos los estados</MenuItem>
        
      }
            
      {
        invoiceStatusObj.map(status => (
          <MenuItem className='flex justify-center' key={status.key} value={status.key}>

            <Chip
              label={status.label}

              //style={{ backgroundColor: invoiceStatusObj[row.original.invoiceStatus].color, color: invoiceStatusObj[row.original.invoiceStatus].color }}
              color={status.color}
              size='small'
              variant='tonal'
            >

            </Chip>

          </MenuItem>

        ))
      }
    </CustomTextField>
  )
}

export default SettingsStatusSelector
