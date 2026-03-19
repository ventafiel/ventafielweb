import CustomTextField from "@/@core/components/mui/TextField"
import { CircularProgress, MenuItem, TextField } from "@mui/material"
import {type ChangeEvent, useEffect, useState } from "react"
import type { Sucursal } from "./Interfaces/Sucursales"
import type { SucursalesPalapizza } from "./Interfaces/SucursalOduPalaPizza"
import { GetSucursalesForComplaints } from "@/libs/Ecommerce/ComplaintsRequests"


interface Props {
  setSucursal: (sucursalId: number) => void
}

export default function SucursalSelector({ setSucursal }: Props) {
  const [sucursalSelected, setSucursalSelected] = useState<number>(0)
  const [sucursalesPalaPizza, setSucursalesPalaPizza] = useState<SucursalesPalapizza[]>([])
  const [sucursales, setSucursales] = useState<Sucursal[]>([])
   const [searchTerm, setSearchTerm] = useState('');
   const [dataLoaded, setDataLoaded] = useState<boolean>(false)

  useEffect(() => {
    GetSucursales();

  },[])

  useEffect(() => {
    MapSucursales();

  },[sucursalesPalaPizza])


  const  GetSucursales = async () => {
    setDataLoaded(false);
    const data: SucursalesPalapizza[] = await GetSucursalesForComplaints();

    setDataLoaded(true);
    setSucursalesPalaPizza(data);
  }

  const MapSucursales = () => {
    const mappedSucursales: Sucursal[] = sucursalesPalaPizza.map(sucursal => ({
      id: sucursal.id,
      name: sucursal.name
    }))

    setSucursales(mappedSucursales);
  }

  const onSucursalSelected = (value: ChangeEvent<HTMLTextAreaElement | HTMLInputElement>) => {
    setSucursal(Number(value.target.value));
    setSucursalSelected(Number(value.target.value));
  }

const filteredSucursales = sucursales.filter(sucursal => sucursal.name.toLowerCase().includes(searchTerm.toLowerCase()))

  return (
    !dataLoaded ?

     <CircularProgress />

     :

    <CustomTextField
                  select
                  id='select-status'
                  InputLabelProps={{
                    shrink: false
                  }}
                  value={sucursalSelected}
                  onChange={onSucursalSelected}
                  className='max-sm:is-full sm:is-[160px]'
                  onInput={e => e.stopPropagation()}
                              onKeyDown={e => e.stopPropagation()}
                              onKeyDownCapture={e => e.stopPropagation()}
                              onKeyUp={e => e.stopPropagation()}
                              onKeyUpCapture={e => e.stopPropagation()}
                  SelectProps={{
                    MenuProps: { disableAutoFocusItem: true }, // Evita que el menú cierre al enfocar
                    displayEmpty: true,
                    renderValue: (selected: any) => {
                      if (!selected) {
                        return <span className='opacity-50'>Sucursales</span>
                      }

                      return filteredSucursales.find(sucursal => sucursal.id === selected)?.name || selected
                    }
                  }}
                >


                              {/* Campo de búsqueda */}
                              <MenuItem  className='flex justify-center'>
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
                              <MenuItem className='flex justify-start' key={0} value={0}>Todas las Sucursales</MenuItem>
                  {
                    filteredSucursales.map((sucursal) => (
                      <MenuItem className='flex justify-start' key={sucursal.id} value={sucursal.id}>
                        {sucursal.name}
                      </MenuItem>
                    ))
                  }

                </CustomTextField>

  )
}
