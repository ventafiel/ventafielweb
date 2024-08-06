/* eslint-disable */
'use client'
import { useEffect, useState } from 'react'

import { Grid } from '@mui/material'

import ContactsComponent from '@/components/LoyaltyComponents/Contacts/ContactsComponents'
import { GetContacts } from '@/libs/ContactosApi/ContactosRequestApi'
import type { ContactType } from '@/types/apps/Soporte/contactosType'

const Contacts = () => {
  const valor = JSON.parse(localStorage.getItem('Values')!)

  const params = {
    ClienteCode: valor.clientcode,
    companycode: valor.companycode,
    clienteId: valor.clienteId
  }

  const [data, setData] = useState<Array<ContactType>>([])

  useEffect(() => {
    GetContacts(params).then(response => {
      if (Array.isArray(response)) {
        console.log(response)
        setData(response)
      }
    })
  }, [])

  return (
    <Grid container>
      {data.map((contacto, index) => (
        <Grid item xs={12} md={4} className='mb-4 flex justify-center' key={index}>
          <ContactsComponent
            Nombre={contacto.FullName}
            Contacto={
              contacto.WhatsApp != null
                ? contacto.WhatsApp
                : contacto.MobilePhoneNumber != null
                  ? contacto.MobilePhoneNumber
                  : contacto.PhoneNumber
            }
            JobTitle={contacto.JobTitle}
            imageUrl={contacto.CreatedImageUrl}
            Email={contacto.Email}
          />
        </Grid>
      ))}
    </Grid>
  )
}

export default Contacts
