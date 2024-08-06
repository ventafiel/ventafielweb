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

export const CreateOperador = async (params, horario, disponibilidad) => {
    try {

     await fetch(`${ReservacionesApi}/Reservas/CreateOperador`, 
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                  },
                body: JSON.stringify({
                     nombre :  params.nombre ,
                     cedula :  params.cedula ,
                     correo :  params.correo ,
                     telefono :params.telefono ,
                     titulo :  params.titulo ,
                     empresaId : params.empresaId,
                     isEnable : params.isEnable,
                     fechaCreacion :  new Date() ,
                     horario : {
                       empresaID : params.empresaId,
                       horaInicio_Lunes :  horario.horaInicio_Lunes ,
                       horaFin_Lunes :  horario.horaFin_Lunes ,
                       horaInicio_Martes :  horario.horaInicio_Martes ,
                       horaFin_Martes:   horario.horaFin_Martes,
                       horaInicio_Miercoles:   horario.horaInicio_Miercoles,
                       horaFin_Miercoles:   horario.horaFin_Miercoles,
                       horaInicio_Jueves:   horario.horaInicio_Jueves,
                       horaFin_Jueves:   horario.horaFin_Jueves,
                       horaInicio_Viernes:   horario.horaInicio_Viernes,
                       horaFin_Viernes:   horario.horaFin_Viernes,
                       horaInicio_Sabado:   horario.horaInicio_Sabado,
                       horaFin_Sabado:   horario.horaFin_Sabado,
                       horaInicio_Domingo:   horario.horaInicio_Domingo,
                       horaFin_Domingo:   horario.horaFin_Domingo
                    },
                     disponibilidad : {
                        empresaID:  params.empresaId,
                        lunes:    disponibilidad.lunes,
                        martes:    disponibilidad.martes,
                        miercoles:    disponibilidad.miercoles,
                        jueves:    disponibilidad.jueves,
                        viernes:    disponibilidad.viernes,
                        sabado:    disponibilidad.sabado,
                        domingo:    disponibilidad.domingo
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

