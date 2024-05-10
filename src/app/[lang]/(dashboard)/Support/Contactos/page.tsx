'use client'
import ContactsComponent from "@/components/LoyaltyComponents/Contacts/ContactsComponents"
import { Grid, CardHeader, CardContent } from "@mui/material"
import UseFidelizacionHook from "@/hooks/UseFidelizacionRequestApi"
import {GetContacts} from "@/libs/ContactosApi/ContactosRequestApi"
import { useEffect, useState } from "react"

const Contacts = () => {

    const params = {
        ClienteCode: "CL001279",
        companycode: "TB"
    }

    const getContatocs = UseFidelizacionHook(GetContacts, params);

    const [value, SetValue] =  useState(...[getContatocs.data]);

    useEffect(()=> {
        SetValue(getContatocs.data);
    }, [getContatocs.data]);

    console.log(value)

    return (
<div>
<Grid item xs={12}>
    <div className='flex justify-between flex-col gap-4 flex-wrap sm:flex-row'>

            <div className='flex flex-col gap-2'>
                <ContactsComponent 
                Nombre={(value.agenteDeCobro != null) ? value.agenteDeCobro.name : ""}
                Contacto={(value.agenteDeCobro != null) ? value.agenteDeCobro.number : ""}  
                departamento={(value.agenteDeCobro != null) ? "agenteDeCobro": ""}  
                />
            </div>

            <div className='flex flex-col gap-2'>
                <ContactsComponent 
                Nombre={(value.servicioAlCliente != null) ? value.servicioAlCliente.name : ""}
                Contacto={(value.servicioAlCliente != null) ? value.servicioAlCliente.number : ""}  
                departamento={(value.servicioAlCliente != null) ? "agenteDeCobro": ""}  
                />
            </div>

            <div className='flex flex-col gap-2'>
                <ContactsComponent 
                Nombre={(value.vendedor != null) ? value.vendedor.name : ""}
                Contacto={(value.vendedor != null) ? value.vendedor.number : ""}  
                departamento={(value.vendedor != null) ? "agenteDeCobro": ""}  
                />
            </div>
    </div>
    </Grid>
</div>
    )
}


export default Contacts
