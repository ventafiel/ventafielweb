import {ReservacionesApi} from '../ApiConfi'

export const GetReservaciones = async (params) => {
    try {
        const response = await fetch(`${ReservacionesApi}/Reservas/GetReservas?empresaid=${params}`, 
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

export const CreateReservaciones_Espacio = async (params) => {
    try {
     await fetch(`${ReservacionesApi}/Reservas/CreateReserva`, 
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                  },
                body: JSON.stringify({
                     empresaid : params.empresaid,
                     tipoNegocio : params.tipoNegocio,
                     title :  params.title ,
                     description :  params.description ,
                     startDate : params.startDate,
                     endDate : params.endDate ,
                     allDay : params.allDay,
                     EventTypeBool :  params.EventType ,
                     executed : params.executed,
                     isEnable : params.isEnable,
                     reservacion_Espacio : {
                       empresaID : params.empresaid,
                       title :  params.title ,
                       qty : params.qty,
                       price : params.price,
                       total : params.total
                    }
                })
            }
        )
    }
    catch(error){
        console.log('Error: ', error)
        throw new Error(error)
    }
}

