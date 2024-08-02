'use client'
import MyCompany from '@/components/LoyaltyComponents/MiEmpresa/UserComponentStyle'
import { GetUsuariosTerminales } from '@/libs/MiEmpresaApi/UserTerminales'
import TableUsuariosTerminal from '@components/LoyaltyComponents/MiEmpresa/TableUsuariosTerminal'
import { useParams } from 'next/navigation'
import UseFidelizacionRequestApi from '@/hooks/UseFidelizacionRequestApi'
import React, { useEffect, useState } from 'react'

const UsuariosTerminales = () => {
  const valor = JSON.parse(localStorage.getItem('Values')!)

  const initialValue = {
    totalUsers: 0,
    usersAct: 0,
    usersIna: 0,
    usuariosList: []
  }

  const [value, setValue] = useState(initialValue)

  const userTerminalesData = UseFidelizacionRequestApi(GetUsuariosTerminales, valor.rnc)

  useEffect(() => {
    if (userTerminalesData.data && typeof userTerminalesData.data === 'object') {
      setValue(prevState => ({ ...prevState, ...userTerminalesData.data }))
    }
  }, [userTerminalesData.data])

  const Refrescardata = () => {
    GetUsuariosTerminales(valor.rnc).then(resp => {
      setValue(initialValue)
      setTimeout(() => {
        setValue(resp)
      }, 300)
    })
  }

  return (
    <MyCompany Data={value} TableParams={TableUsuariosTerminal} params={useParams()} Refrescardata={Refrescardata} />
  )
}

export default UsuariosTerminales
