import React, { useEffect, useState } from 'react'
import { GetFilterVendedorBySupervisorId } from '@/libs/CRMApi/VendedoresRequest'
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
        setData(response)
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
      <CustomTextField select value={sellerId} onChange={handleSellerChange} className='is-[250px]'>
        <MenuItem value="todos">
          Todos los Vendedores
        </MenuItem>
        {data.map(option => (
          <MenuItem key={option.usuarioid} value={option.sellerId}>
            <div className='flex items-center'>
              <div className='mr-2'>
                {getFilterAvatar({ avatar: option.foto })}
              </div>
              <span>{option.nombre}</span>
            </div>
          </MenuItem>
        ))}
      </CustomTextField>
    </>
  )
}

export default CustomSelectVendedores
