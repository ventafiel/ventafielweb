/* eslint-disable */
'use client'
import { useEffect, useState } from 'react'

import { Grid } from '@mui/material'

import ContactsComponent from '@/components/LoyaltyComponents/Contacts/ContactsComponents'
import UseFidelizacionHook from '@/hooks/UseFidelizacionRequestApi'
import { GetContacts } from '@/libs/ContactosApi/ContactosRequestApi'

const Contacts = () => {
  const valor = JSON.parse(localStorage.getItem('Values')!)

  const params = {
    ClienteCode: valor.clientcode,
    companycode: valor.companycode
  }

  const getContatocs = UseFidelizacionHook(GetContacts, params)

  const [data, setData] = useState({
    name: '',
    number: '',
    imageUrl: ''
  })

  useEffect(() => {
    if (getContatocs.data && typeof getContatocs.data === 'object') {
      setData(prevState => ({ ...prevState, ...getContatocs.data }))
    }
  }, [getContatocs.data])

  type AddGeneralsData = {
    agenteDeCobro?: {
      name: string
      number: string
      imageUrl: string
    }
    servicioAlCliente?: {
      name: string
      number: string
      imageUrl: string
    }
    vendedor?: {
      name: string
      number: string
      imageUrl: string
    }
  }

  type AddGeneralsDataProps = {
    data?: AddGeneralsData
  }

  const initialgenearlData: AddGeneralsDataProps['data'] = {
    agenteDeCobro: {
      name: data.name,
      number: data.number,
      imageUrl: data.imageUrl
    },
    vendedor: {
      name: data.name,
      number: data.number,
      imageUrl: data.imageUrl
    },
    servicioAlCliente: {
      name: data.name,
      number: data.number,
      imageUrl: data.imageUrl
    }
  }

  const [value, setValue] = useState<AddGeneralsData>(initialgenearlData)

  console.log(value)

  useEffect(() => {
    setValue(prevState => ({ ...prevState, ...getContatocs.data }))
  }, [getContatocs.data])

  return (
    <Grid container>
      <Grid xs={12} md={4} className='mb-4 flex justify-center'>
        <ContactsComponent
          Nombre={value?.agenteDeCobro != null ? value.agenteDeCobro.name : ''}
          Contacto={value.agenteDeCobro != null ? value.agenteDeCobro.number : ''}
          departamento={value.agenteDeCobro != null ? 'Agente De Cobros' : ''}
          imageUrl={value.agenteDeCobro != null ? value.agenteDeCobro.imageUrl : ''}
        />
      </Grid>

      <Grid xs={12} md={4} className='mb-4 flex justify-center'>
        <ContactsComponent
          Nombre={value.servicioAlCliente != null ? value.servicioAlCliente.name : ''}
          Contacto={value.servicioAlCliente != null ? value.servicioAlCliente.number : ''}
          departamento={value.servicioAlCliente != null ? 'Servicio al Cliente' : ''}
          imageUrl={value.servicioAlCliente != null ? value.servicioAlCliente.imageUrl : ''}
        />
      </Grid>

      <Grid xs={12} md={4} className='mb-4 flex justify-center'>
        <ContactsComponent
          Nombre={value.vendedor != null ? value.vendedor.name : ''}
          Contacto={value.vendedor != null ? value.vendedor.number : ''}
          departamento={value.vendedor != null ? 'Vendedor' : ''}
          imageUrl={value.vendedor != null ? value.vendedor.imageUrl : ''}
        />
      </Grid>
    </Grid>
  )
}

export default Contacts
