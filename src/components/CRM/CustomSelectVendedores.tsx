import React, { useEffect, useState } from 'react'
import { GetFilterVendedorBySupervisorId } from '@/libs/CRMApi/VendedoresRequest'
import type { SellerType } from '@/types/apps/CRM/VendedoresTableTypes'
import CustomTextField from '@/@core/components/mui/TextField'
import { MenuItem, TextField } from '@mui/material'
import CustomAvatar from '@/@core/components/mui/Avatar'
import { useDataSeller } from '@/store/datafilterStore'
import { moduleFromAtom } from './AppModule/Atoms';
import { useAtom } from 'jotai'

interface props {
  selectedSeller?: string | undefined,
  creator?: boolean,
  isProgramerOrDesigner?: boolean
  supervisor: number,
  onSellerSelect: (sellerId: string) => void,
  label: string | null | undefined
}

function CustomSelectVendedores({ supervisor, selectedSeller, creator = false, isProgramerOrDesigner = false, onSellerSelect, label = "" }: props) {
  const valor = JSON.parse(localStorage.getItem('Values')!);


  const [data, setData] = useState<Array<SellerType>>([])
  const { setSellerId } = useDataSeller();

  const [sellerId, setsellerId] = useState<string>("todos")
  const [moduleFrom,] = useAtom<string>(moduleFromAtom)
  const [searchTerm, setSearchTerm] = useState('');

  const getFilterAvatar = (params: Pick<any, 'avatar'>) => {
    const { avatar } = params

    return <CustomAvatar src={avatar} size={22} />
  }

  useEffect(() => {

    setsellerId("todos")

    let supervisorParam = supervisor

    if (supervisor == 0 && valor.sellerId !== '4') {

      supervisorParam = valor.sellerId

    }

    GetFilterVendedorBySupervisorId(supervisorParam)
      .then(response => {
        if (Array.isArray(response)) {

          let usuarios: SellerType[] = response;

          if (moduleFrom === "App" && isProgramerOrDesigner === true) {
            usuarios = response.filter(resp => resp.rolid === 1 || resp.rolid === 13 || resp.rolid === 14)
          }

          const usuariosUnicos = usuarios.filter(
            (usuario, index, self) =>
              index === self.findIndex((u) => u.usuarioid === usuario.usuarioid)
          );


          setData(usuariosUnicos)

        }
      })

  }, [supervisor])

  useEffect(() => {

    setSellerId(sellerId)
  }, [sellerId])

  useEffect(() => {

    if (data.length <= 1) {
      if (!!selectedSeller) {
        setsellerId(selectedSeller)
        onSellerSelect(selectedSeller)
      }
      else {
        if (creator) {
          setsellerId("todos")
          onSellerSelect("0")
        }
        else {
          setsellerId(valor.sellerId)
          onSellerSelect(valor.sellerId)
        }

      }
    }
  }, [data])

  useEffect(() => {
    setsellerId("todos")
    onSellerSelect("0")

    if (selectedSeller != "0" && selectedSeller != "" && selectedSeller != undefined && selectedSeller != null) {
      setsellerId(selectedSeller)
      onSellerSelect(selectedSeller)
    }
  }, [])


  const handleSellerChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedSellerId = e.target.value

    setsellerId(selectedSellerId)
    const sellerId = String(selectedSellerId).length == 1 ? `0${selectedSellerId}` : String(selectedSellerId)

    if (sellerId != "todos") {

      onSellerSelect(sellerId)

    } else {

      onSellerSelect("0")

    }
  }

  const filteredData = data.filter((option) =>
    option.nombre.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <>
      <CustomTextField label={label} select defaultValue={selectedSeller} value={sellerId}
        onChange={handleSellerChange} className='is-[250px]' disabled={data.length <= 1}
        onInput={e => e.stopPropagation()}
        onKeyDown={e => e.stopPropagation()}
        onKeyDownCapture={e => e.stopPropagation()}
        onKeyUp={e => e.stopPropagation()}
        onKeyUpCapture={e => e.stopPropagation()}
        SelectProps={{
          MenuProps: { disableAutoFocusItem: true } // Evita que el menú cierre al enfocar
        }}
      >
        {/* Campo de búsqueda */}
        <MenuItem>
          <TextField
            autoFocus
            placeholder="Buscar..."
            size="small"
            fullWidth
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            onClick={e => e.stopPropagation()} // Evita que el menú se cierre
            onMouseDown={e => e.stopPropagation()} // También evita el cierre

          />
        </MenuItem>
        {
          moduleFrom === "App" ?
            <MenuItem value="todos">
              Todos
            </MenuItem>
            :
            <MenuItem value="todos">
              Todos los Vendedores
            </MenuItem>
        }


        {filteredData.map(option => (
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
