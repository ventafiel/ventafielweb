import React, { useEffect, useState } from 'react'
import { GetVendedoresList } from '@/libs/CRMApi/VendedoresRequest'
import type { SellerType } from '@/types/apps/CRM/VendedoresTableTypes'
import CustomTextField from '@/@core/components/mui/TextField'
import { MenuItem } from '@mui/material'

type Props = {
  getIdVendedor: (Sellerid: string) => void
}

function CustomSelectVendedores({ getIdVendedor }: Props) {
  const valor = JSON.parse(localStorage.getItem('Values')!)

  // const vendedorEjemplo: VendedoresTableTypes = {
  //   usuarioid: 0,
  //   nombre: '',
  //   correo: '',
  //   clave: '',
  //   foto: null,
  //   status: 'ACT', // o "INACT" según tus necesidades
  //   tipo: '',
  //   fecha: new Date().toISOString(), // O una cadena vacía "" si prefieres
  //   empresaid: 0,
  //   clienteid: 0,
  //   jtoken: null,
  //   DueDate: null,
  //   sellerId: null,
  //   SuperViserSellerId: null,
  //   nombre_supervisor: null,
  //   correo_supervisor: null,
  //   telefono: null,
  //   direccion: null,
  //   empleadoid: null,
  //   pais: null,
  //   paisid: null,
  //   ciudad: null,
  //   ciudadid: null
  // }

  const [firstData, setfirstData] = useState<SellerType[]>([])
  const [seller, setSeller] = useState('0')

  useEffect(() => {
    GetVendedoresList(valor.sellerId).then(response => {
      if (Array.isArray(response)) {
        setfirstData(response)
      }
    })
  }, [valor.sellerId])

  useEffect(() => {
    getIdVendedor(seller)
  }, [seller])

  return (
    <>
      <CustomTextField select value={seller} onChange={e => setSeller(e.target.value)} className='is-[250px]'>
        <MenuItem key={'0'} value={'0'}>
          Vendedores
        </MenuItem>
        {firstData.map(option => (
          <MenuItem key={option.sellerId} value={String(option.sellerId)}>
            {option.nombre}
          </MenuItem>
        ))}
      </CustomTextField>
    </>
  )
}

export default CustomSelectVendedores
