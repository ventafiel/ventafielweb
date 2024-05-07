'use client'

import { EmpresaApI } from '../ApiConfi'

export const GetUsuariosTerminales = async (params) => {
    try{
        const response = await fetch(`${EmpresaApI}/Empresas/GetUsuariosTermianl?rncEmpresa=${params}`, {
            method: 'GET'
        })
        return response.json();
    }
    catch(error){
        throw new Error(error);
    }

}
