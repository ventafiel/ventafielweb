import {ReservacionesApi} from '../ApiConfi'

export const GetOperadores = async (params) => {
    try {
        const response = await fetch(`${ReservacionesApi}/Reservas/GetOperadores?empresaid=${params}`, 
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
