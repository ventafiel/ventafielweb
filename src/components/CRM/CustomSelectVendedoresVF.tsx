'use client'

import React, { useEffect, useState } from 'react'

import { MenuItem, TextField } from '@mui/material'

import CustomTextField from '@/@core/components/mui/TextField'
import CustomAvatar from '@/@core/components/mui/Avatar'

import { GetVendedoresVF } from '@/libs/CRMApi/VendedoresRequest'

type VendedorVF = {
  usuarioid: number
  nombre: string
  foto: string | null
  correo: string | null
  sellerId: string
  superViserSellerId: number
  rolid: number
}

type Props = {
  selectedSeller?: string
  onSellerSelect: (sellerId: string) => void
  label?: string | null
}

const CustomSelectVendedoresVF = ({ selectedSeller, onSellerSelect, label = '' }: Props) => {
  const valor = JSON.parse(localStorage.getItem('Values')!)
  const [data, setData] = useState<VendedorVF[]>([])
  const [sellerId, setsellerId] = useState<string>(String(valor.sellerId))
  const [searchTerm, setSearchTerm] = useState('')

  useEffect(() => {
    GetVendedoresVF()
      .then(resp => {
        if (!Array.isArray(resp)) return

        const unique = resp.filter(
          (u: VendedorVF, i: number, arr: VendedorVF[]) =>
            i === arr.findIndex(x => x.usuarioid === u.usuarioid)
        )

        setData(unique)
      })
      .catch(() => setData([]))
  }, [])

  useEffect(() => {
    if (selectedSeller && selectedSeller !== '0' && selectedSeller !== '') {
      setsellerId(selectedSeller)
      onSellerSelect(selectedSeller)
    } else {
      const padded = String(valor.sellerId).length === 1 ? `0${valor.sellerId}` : String(valor.sellerId)

      setsellerId(String(valor.sellerId))
      onSellerSelect(padded)
    }
  }, [])

  const handleSellerChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value

    setsellerId(raw)

    if (raw === 'todos') {
      onSellerSelect('0')
    } else {
      const padded = String(raw).length === 1 ? `0${raw}` : String(raw)

      onSellerSelect(padded)
    }
  }

  const filtered = data.filter(o => o.nombre.toLowerCase().includes(searchTerm.toLowerCase()))

  return (
    <CustomTextField
      label={label}
      select
      value={sellerId}
      onChange={handleSellerChange}
      className='is-[250px]'
      disabled={data.length <= 1}
      SelectProps={{ MenuProps: { disableAutoFocusItem: true } }}
    >
      <MenuItem>
        <TextField
          autoFocus
          placeholder='Buscar...'
          size='small'
          fullWidth
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
          onClick={e => e.stopPropagation()}
          onMouseDown={e => e.stopPropagation()}
        />
      </MenuItem>

      {valor.sellerId === '4' && <MenuItem value='todos'>Todos los Vendedores</MenuItem>}

      {filtered.map(v => (
        <MenuItem key={v.usuarioid} value={String(v.sellerId)}>
          <div className='flex items-center'>
            <div className='mr-2'>
              <CustomAvatar src={v.foto ?? ''} size={22} />
            </div>
            <span>{v.nombre}</span>
          </div>
        </MenuItem>
      ))}
    </CustomTextField>
  )
}

export default CustomSelectVendedoresVF
