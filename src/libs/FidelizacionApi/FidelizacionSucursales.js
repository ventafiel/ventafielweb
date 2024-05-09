'use client'

import { EmpresaApI } from '../ApiConfi'

export const GetSucursales = async (params) => {
    try{
        const response = await fetch(`${EmpresaApI}/Empresas/GetSucursal?rncReal=${params}`, {
            method: 'GET'
        })
        return response.json();
    }
    catch(error){
        throw new Error(error);
    }
}
