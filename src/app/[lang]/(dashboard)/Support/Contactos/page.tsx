/* eslint-disable */
'use client'
import { useEffect, useState } from 'react'

import { Grid } from '@mui/material'

import ContactsComponent from '@/components/LoyaltyComponents/Contacts/ContactsComponents'
import UseFidelizacionHook from '@/hooks/UseFidelizacionRequestApi'
import { GetContacts } from '@/libs/ContactosApi/ContactosRequestApi'

const Contacts = () => {
  const params = {
    ClienteCode: 'CL001279',
    companycode: 'TB'
  }

  const getContatocs = UseFidelizacionHook(GetContacts, params)

  const [value, SetValue] = useState(...[getContatocs.data])

  useEffect(() => {
    SetValue(getContatocs.data)
  }, [getContatocs.data])

  //console.log(value)

  return (
    <div>
      <Grid item xs={12}></Grid>
    </div>
  )
}

export default Contacts
