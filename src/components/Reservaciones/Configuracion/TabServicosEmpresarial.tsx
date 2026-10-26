'use client'

import TabContext from "@mui/lab/TabContext";
import TabPanel from "@mui/lab/TabPanel";
import { Box, Tab, Tabs } from "@mui/material"
import { useEffect, useState  } from "react";
import type {SyntheticEvent} from "react"
import Servicios from "./Servicios-profesionales/Servicios";
import Operadores from "@/app/[lang]/(dashboard)/Reservaciones/Configuracion/Operadores/page";
import DisponibilidadComponent from "./Restaurantes/Disponibilidad";
import type { Disponibilidad, Horarios } from "@/types/apps/Reservaciones/OperadoresTypes";
import { GetDisponibilidad } from "@/libs/ReservacionesApi/Empresa_Servicio";
import UseFidelizacionHook from "@/hooks/UseFidelizacionRequestApi";
import { useParams } from "next/navigation";
import { TraduccionPages } from "@/utils/TraduccionPages";

type Resultados = {
    horario: Horarios [],
    disponibilidad: Disponibilidad []
}

const TabServiciosEmpresarial = () => {

    const UserInfo = JSON.parse(localStorage.getItem('Values')!)
    const params = useParams()
    const t = TraduccionPages(params)?.Reseervaciones?.ConfiguracionTabs
    const DataRequest:any = UseFidelizacionHook(GetDisponibilidad,UserInfo.empresaId )
    const [value, setValue] = useState('one');
    const [Data, SetData] = useState(DataRequest as Resultados)

    const handleChange = (event: SyntheticEvent, newValue: string) => {
      setValue(newValue);
    };

    useEffect(()=> {
        SetData(DataRequest.data as Resultados)
    }, [DataRequest.data])


    return (
        <div>
            <TabContext value={value}>
            <Box sx={{ width: '100%' }}>
                <Tabs
                    value={value}
                    onChange={handleChange}
                    textColor="primary"
                    indicatorColor="primary"
                    aria-label="primary tabs example"
                    >
                        <Tab value="one" label={t?.serviciosProfesionales ?? "Servicios Profesionales"} />
                        <Tab value="two" label={t?.operadores ?? "Operadores"} />
                        <Tab value="threes" label={t?.disponibilidad ?? "Disponibilidad"}/>
                    </Tabs>
                <TabPanel value="one">
                    <Servicios/>
                </TabPanel>
                <TabPanel value="two">
                    <Operadores/>
                </TabPanel>
                <TabPanel value="threes">
                    <DisponibilidadComponent
                    disponibilidad={Data.disponibilidad != null ? Data.disponibilidad[0]  :{} as Disponibilidad}
                    Horarios={Data.horario != null ? Data.horario[0] :{} as Horarios}
                    onSaved={DataRequest.refresh}
                    />
                </TabPanel>
            </Box>
            </TabContext>
        </div>

    )
}

export default TabServiciosEmpresarial
