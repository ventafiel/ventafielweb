import CustomTextField from "@/@core/components/mui/TextField"
import { CircularProgress, MenuItem, TextField } from "@mui/material"
import {type ChangeEvent, useEffect, useState } from "react"
import type { ReasonForComplaint } from "../../ComplaintsSettings/SettingsType"
import { GetReasonsComplaints } from "@/libs/Ecommerce/ComplaintsRequests"

interface Props {
  setMotiveState: (motiveId: number) => void
}

export default function ComplaintMotiveSelector ({ setMotiveState }: Props) {
  const [motive, setMotive] = useState<number>(0)
  const [reasondata, setReasonData] = useState<ReasonForComplaint[]>([])
   const [searchTerm, setSearchTerm] = useState('');
  const [dataLoaded, setDataLoaded] = useState<boolean>(false)
   const valor = JSON.parse(localStorage.getItem('Values')!)

  useEffect(() => {
    GetReasonsData();
  },[])

    const GetReasonsData = async () => {

      const params = {
        empresaId: valor.empresaId
      }

      setDataLoaded(false);
      const reasonsData: ReasonForComplaint[] = await GetReasonsComplaints(params);

      setDataLoaded(true);
      setReasonData(reasonsData);
    }


  const motiveSelected = async (value: ChangeEvent<HTMLTextAreaElement | HTMLInputElement>) => {

    setMotiveState(Number(value.target.value));
    await setMotive(Number(value.target.value))

    // await   GetComplaintsData();
  }

  const filteredReasons = reasondata.filter(reason => reason.reasonType.toLowerCase().includes(searchTerm.toLowerCase()))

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
              value={motive}
              onChange={motiveSelected}
              className='max-sm:is-full sm:is-[160px]'
              SelectProps={{
                displayEmpty: true,
                renderValue: (selected: any) => {
                  if (!selected) {
                    return <span className='opacity-50'>Motivo de Queja</span>
                  }

                  return  filteredReasons.find(reason => reason.id === selected)?.reasonType || selected
                }
              }}
            >
               {/* Campo de búsqueda */}
                                            <MenuItem className='flex justify-center'>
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
                                            <MenuItem className='flex justify-start' key={0} value={0}>Todos los motivos</MenuItem>
              {
                filteredReasons.map(reason => (
                  <MenuItem className='flex justify-start' key={reason.id} value={reason.id}>
                    {reason.reasonType}
                  </MenuItem>
                ))
              }

            </CustomTextField>

    )
}
