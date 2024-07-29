import {ReservacionesApi} from '../ApiConfi'

export const GetLocalidades = async (params) => {
    try {
        const response = await fetch(`${ReservacionesApi}/Localidades/GetLocalidades?empresaid=${params}`, 
            {
                method: 'GET'
            }
        )

        return response.json()
        
    }
    catch(error){
        console.log('Error: ', error)
        throw new Error(error)
    }
}


export const GetLocalida = async (params) => {
    try {
        const response = await fetch(`${ReservacionesApi}/Localidades/GetLocalida?empresaid=${params}`, 
            {
                method: 'GET'
            }
        )

        return response.json()
        
    }
    catch(error){
        console.log('Error: ', error)
        throw new Error(error)
    }
}

export const CreateLocalidad = async (params) => {
    try {
        console.log(JSON.stringify({
            id: params.Id,
            empresaId: params.empresaId,
            nombre:  params.nombre,
            price: params.price,
            imG_url : params.imG_url || null,
        }))
     await fetch(`${ReservacionesApi}/Localidades/CreateLocalidad`, 
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                  },
                body: JSON.stringify({
                    empresaId: params.empresaId,
                    nombre:  params.nombre,
                    price: params.price,
                    imG_url : params.imG_url || null,
                })
            }
        )
    }
    catch(error){
        console.log('Error: ', error)
        throw new Error(error)
    }
}

export const UpdateLocalidad = async (params) => {
    try {

     await fetch(`${ReservacionesApi}/Localidades/UpdateLocalidad`, 
            {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                  },
                body: JSON.stringify({
                    id: params.id,
                    empresaId: params.empresaId,
                    nombre:  params.nombre,
                    price: params.price,
                    imG_url : params.imG_url || null,
                })
            }
        )
    }
    catch(error){
        console.log('Error: ', error)
        throw new Error(error)
    }
}
