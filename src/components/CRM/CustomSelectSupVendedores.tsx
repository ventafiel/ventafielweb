import React, { useEffect, useState } from 'react'
import { GetVendedoresList } from '@/libs/CRMApi/VendedoresRequest'
import type { SellerType, SupervisorInfo } from '@/types/apps/CRM/VendedoresTableTypes'
import CustomTextField from '@/@core/components/mui/TextField'
import { MenuItem } from '@mui/material'
import { GetAllSupervisor } from '@/libs/CRMApi/ComisionesRequestApi'

type Props = {
  getIdVendedor: (Sellerid: string) => void
}

function CustomSelectSupVendedores({ getIdVendedor }: Props) {
  const valor = JSON.parse(localStorage.getItem('Values')!)
  const defaultSellerId = String(valor.sellerId).length == 1 ? `0${valor.sellerId}` : String(valor.sellerId)


  const [firstData, setfirstData] = useState<SupervisorInfo[]>([])
  const [seller, setSeller] = useState(defaultSellerId)

  useEffect(() => {
    GetAllSupervisor().then(response => {
      if (Array.isArray(response)) {
        setfirstData(response)
      }
    })
  }, [valor.sellerId])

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
          <MenuItem key={`${option.supervisorData.sellerId}-${index}`} value={formatSellerId(option.supervisorData.sellerId)}>
            {option.supervisorData.nombre}
          </MenuItem>
        ))}
      </CustomTextField>
    </>
  )
}

export default CustomSelectSupVendedores
