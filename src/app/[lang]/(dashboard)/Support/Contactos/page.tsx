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
    <div>
      <Grid item xs={12}>
        <div className='flex justify-between flex-col gap-4 flex-wrap sm:flex-row'>
          <div className='flex flex-col gap-2'>
            <ContactsComponent
              Nombre={value?.agenteDeCobro != null ? value.agenteDeCobro.name : ''}
              Contacto={value.agenteDeCobro != null ? value.agenteDeCobro.number : ''}
              departamento={value.agenteDeCobro != null ? 'Agente De Cobros' : ''}
              imageUrl={value.agenteDeCobro != null ? value.agenteDeCobro.imageUrl : ''}
            />
          </div>

          <div className='flex flex-col gap-2'>
            <ContactsComponent
              Nombre={value.servicioAlCliente != null ? value.servicioAlCliente.name : ''}
              Contacto={value.servicioAlCliente != null ? value.servicioAlCliente.number : ''}
              departamento={value.servicioAlCliente != null ? 'Servicio al Cliente' : ''}
              imageUrl={value.servicioAlCliente != null ? value.servicioAlCliente.imageUrl : ''}
            />
          </div>

          <div className='flex flex-col gap-2'>
            <ContactsComponent
              Nombre={value.vendedor != null ? value.vendedor.name : ''}
              Contacto={value.vendedor != null ? value.vendedor.number : ''}
              departamento={value.vendedor != null ? 'Vendedor' : ''}
              imageUrl={value.vendedor != null ? value.vendedor.imageUrl : ''}
            />
          </div>
        </div>
      </Grid>
    </div>
  )
}

export default Contacts
