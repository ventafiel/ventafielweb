import React, { useEffect, useState } from 'react'
import { GetVendedoresList } from '@/libs/CRMApi/VendedoresRequest'
import type { SellerType } from '@/types/apps/CRM/VendedoresTableTypes'
import CustomTextField from '@/@core/components/mui/TextField'
import { MenuItem } from '@mui/material'

type Props = {
  getIdVendedor: (Sellerid: string) => void
  idSupVendedor: String
}

function CustomSelectVendedores({ getIdVendedor, idSupVendedor }: Props) {
  const valor = JSON.parse(localStorage.getItem('Values')!)
  const defaultSellerId = String(valor.sellerId).length == 1 ? `0${valor.sellerId}` : String(valor.sellerId)


  const [firstData, setfirstData] = useState<SellerType[]>([])
  const [seller, setSeller] = useState(defaultSellerId)

  useEffect(() => {
    GetVendedoresList(idSupVendedor).then(response => {
      if (Array.isArray(response)) {
        setfirstData(response)
      }
    })
  }, [idSupVendedor])

  useEffect(() => {
    getIdVendedor(seller)
  }, [seller])

  const formatSellerId = (id: number) => {
    return id < 10 ? `0${id}` : String(id);
  }

  return (
    <>
      <CustomTextField select value={seller} onChange={e => setSeller(e.target.value)} className='is-[210px]'>
        <MenuItem key={'0'} value="0">
          Todos los Vendedores
        </MenuItem>
        {firstData.map((option, index) => (
          <MenuItem key={`${option.sellerId}-${index}`} value={formatSellerId(option.sellerId)}>
            {option.nombre}
          </MenuItem>
        ))}
      </CustomTextField>
    </>
  )
}

export default CustomSelectVendedores
