import React, { useEffect, useState } from 'react'
import { GetFilterVendedorBySupervisorId } from '@/libs/CRMApi/VendedoresRequest'
import type { SellerType } from '@/types/apps/CRM/VendedoresTableTypes'
import CustomTextField from '@/@core/components/mui/TextField'
import { MenuItem } from '@mui/material'
import CustomAvatar from '@/@core/components/mui/Avatar'



function CustomSelectVendedores({ supervisor, onSellerSelect }: { supervisor: number, onSellerSelect: (sellerId: string) => void }) {
  const valor = JSON.parse(localStorage.getItem('Values')!);
  const [data, setData] = useState<Array<SellerType>>([])

  const defaultValue = valor.sellerId !== '4' ? "todos" : valor.sellerId
  const [sellerId, setSellerId] = useState<string>(defaultValue)

  const getFilterAvatar = (params: Pick<any, 'avatar'>) => {
    const { avatar } = params

    return <CustomAvatar src={avatar} size={22} />
  }

  useEffect(() => {

    if (valor.sellerId == '4') {

      setSellerId("todos")

    } else {

      setSellerId(valor.sellerId)
    }

    let supervisorParam = supervisor

    if (supervisor == 0 && valor.sellerId !== '4') {

      supervisorParam = valor.sellerId

    }

    GetFilterVendedorBySupervisorId(supervisorParam)
      .then(response => {
        if (Array.isArray(response)) {

          const usuarios: SellerType[] = response;

          const usuariosUnicos = usuarios.filter(
            (usuario, index, self) =>
              index === self.findIndex((u) => u.usuarioid === usuario.usuarioid)
          );

          setData(usuariosUnicos)

        }
      })

  }, [supervisor])


  const handleSellerChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedSellerId = e.target.value

    setSellerId(selectedSellerId)
    const sellerId = String(selectedSellerId).length == 1 ? `0${selectedSellerId}` : String(selectedSellerId)

    if (sellerId != "todos") {

      onSellerSelect(sellerId)

    } else {

      onSellerSelect("0")

    }
  }


  return (
    <>
      <CustomTextField select value={sellerId} onChange={handleSellerChange} className='is-[250px]'>
        {
          valor.sellerId == '4' ? (
            <MenuItem value="todos">
              Todos los Vendedores
            </MenuItem>
          ) : (<></>)}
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
