/* eslint-disable */
'use client'

import { SoporteApI } from '../ApiConfi'

export  const GetContacts = async (params) => {
    try{
        const response = await fetch(`${SoporteApI}/Soporte/getsupportcontacts?clientcode=${params.ClienteCode}&companycode=${params.companycode}`, {
            method: 'GET'
        })

        return response.json();
        
    }
    catch(error){
        throw new Error(error);
    }
    
}

export const GetRequest = async (params) => {
    try{
        const response = await fetch(`${SoporteApI}/Soporte/getsupportrequest?clientcode=${params}`, {
            method: 'GET'
        })

        return response.json();
        
    }
    catch(error){
        throw new Error(error);
    }
    
}

export const GetRequestCard = async (params) => {
    try{
        const response = await fetch(`${SoporteApI}/Soporte/getsupportrequestcards?clientcode=${params}`, {
            method: 'GET'
        })

        return response.json();
    }
    catch(error) {
        throw new Error(error)
    }
}
