


import CustomTextField from '@/@core/components/mui/TextField'
import type { ThemeColor } from '@/@core/types'
import { Chip, MenuItem } from '@mui/material'
import React, { useEffect, useState } from 'react'

type InvoiceStatusObj = {
  key: number
  label: String,
  icon: string
  color: ThemeColor
}

const invoiceStatusObj: InvoiceStatusObj[] = [

  { key: 0, label: 'Inactivo', color: 'secondary', icon: 'tabler-x' },
  { key: 1, label: 'Activo', color: 'success', icon: 'tabler-check' }
]

interface Props {
  SetReasonSettingsStatus: (status: number) => void,
  ReasonSettingsStatus?: number
  ReasonSettingsLabel?: string
}

const SettingsStatusSelector = ({ SetReasonSettingsStatus, ReasonSettingsStatus, ReasonSettingsLabel }: Props) => {
  const [status, setStatus] = useState<number>()


  // Hooks
  useEffect(() => {
    setStatus(ReasonSettingsStatus);
  }, [ReasonSettingsStatus])

  // Functions

  const OnStatusChange = (value: string) => {
    const convertToNumber = Number(value)

    setStatus(convertToNumber)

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
        displayEmpty: true
      }}
    >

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
