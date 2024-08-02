'use client'

import TabContext from "@mui/lab/TabContext";
import TabPanel from "@mui/lab/TabPanel";
import { Box, Tab, Tabs } from "@mui/material"
import dynamic from "next/dynamic";
import { useState  } from "react";
import type {SyntheticEvent} from "react"
import Localidad from "./Localidades/Localidades";
import Servicios from "./Servicios-profesionales/Servicios";
import Operadores from "@/app/[lang]/(dashboard)/Reservaciones/Configuracion/Operadores/page";

const Restaurante = dynamic(() => import('@/components/Reservaciones/Configuracion/Restaurantes/Restaurante'))

const Articulos = () => {

    const [value, setValue] = useState('one');

    const handleChange = (event: SyntheticEvent, newValue: string) => {
      setValue(newValue);
    };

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
                        <Tab value="one" label="Mesas" />
                        <Tab value="two" label="Zonas" />
                        <Tab value="three" label="Servicios Profecionales" />
                        <Tab value="four" label="Operadores" />
                    </Tabs>
                <TabPanel value="one">
                    <Restaurante/>
                </TabPanel>
                <TabPanel value="two">
                    <Localidad/>
                </TabPanel>
                <TabPanel value="three">
                    <Servicios/>
                </TabPanel>
                <TabPanel value="four">
                    <Operadores/>
                </TabPanel>
            </Box>
            </TabContext>
        </div>

    )
}

export default Articulos
