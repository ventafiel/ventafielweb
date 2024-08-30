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

export const GetOperadoresFiltro = async (params) => {
    try {
        const response = await fetch(`${ReservacionesApi}/Reservas/GetOperadoresFiltro?empresaid=${params}`, 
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


export const GetOperador = async (params) => {
    try {
        const response = await fetch(`${ReservacionesApi}/Reservas/GetOperador?empresaid=${params.empresaId}&id=${params.id}`, 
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
                     nombre :  params.Nombre ,
                     cedula :  params.Cedula ,
                     correo :  params.Correo ,
                     telefono :params.Telefono ,
                     titulo :  params.Titulo ,
                     empresaId : params.empresaId,
                     isEnable : params.isEnable,
                     fechaCreacion :  new Date() ,
                     image_Url: params.Image_Url,
                     horario : {
                       empresaID : params.empresaId,
                       horaInicio_Lunes :  horario.HoraInicio_Lunes ,
                       horaFin_Lunes :  horario.HoraFin_Lunes ,
                       horaInicio_Martes :  horario.HoraInicio_Martes ,
                       horaFin_Martes:   horario.HoraFin_Martes,
                       horaInicio_Miercoles:   horario.HoraInicio_Miercoles,
                       horaFin_Miercoles:   horario.HoraFin_Miercoles,
                       horaInicio_Jueves:   horario.HoraInicio_Jueves,
                       horaFin_Jueves:   horario.HoraFin_Jueves,
                       horaInicio_Viernes:   horario.HoraInicio_Viernes,
                       horaFin_Viernes:   horario.HoraFin_Viernes,
                       horaInicio_Sabado:   horario.HoraInicio_Sabado,
                       horaFin_Sabado:   horario.HoraFin_Sabado,
                       horaInicio_Domingo:   horario.HoraInicio_Domingo,
                       horaFin_Domingo:   horario.HoraFin_Domingo
                    },
                     disponibilidad : {
                        empresaID:  params.empresaId,
                        lunes:    disponibilidad.Lunes,
                        martes:    disponibilidad.Martes,
                        miercoles:    disponibilidad.Miercoles,
                        jueves:    disponibilidad.Jueves,
                        viernes:    disponibilidad.Viernes,
                        sabado:    disponibilidad.Sabado,
                        domingo:    disponibilidad.Domingo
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

export const UpdateOperador = async (params, horario, disponibilidad) => {
    try {

     await fetch(`${ReservacionesApi}/Reservas/UpdateOperador`, 
            {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                  },
                body: JSON.stringify({
                     id :  params.Id,
                     nombre :  params.Nombre ,
                     cedula :  params.Cedula ,
                     correo :  params.Correo ,
                     telefono :params.Telefono ,
                     titulo :  params.Titulo ,
                     empresaId : params.empresaId,
                     isEnable : params.isEnable,
                     fechaCreacion :  new Date() ,
                     image_Url: params.Image_Url,
                     horario : {
                       operadorID : params.Id,
                       empresaID : params.empresaId,
                       horaInicio_Lunes :  horario.HoraInicio_Lunes ,
                       horaFin_Lunes :  horario.HoraFin_Lunes ,
                       horaInicio_Martes :  horario.HoraInicio_Martes ,
                       horaFin_Martes:   horario.HoraFin_Martes,
                       horaInicio_Miercoles:   horario.HoraInicio_Miercoles,
                       horaFin_Miercoles:   horario.HoraFin_Miercoles,
                       horaInicio_Jueves:   horario.HoraInicio_Jueves,
                       horaFin_Jueves:   horario.HoraFin_Jueves,
                       horaInicio_Viernes:   horario.HoraInicio_Viernes,
                       horaFin_Viernes:   horario.HoraFin_Viernes,
                       horaInicio_Sabado:   horario.HoraInicio_Sabado,
                       horaFin_Sabado:   horario.HoraFin_Sabado,
                       horaInicio_Domingo:   horario.HoraInicio_Domingo,
                       horaFin_Domingo:   horario.HoraFin_Domingo
                    },
                     disponibilidad : {
                        operadorID: params.Id,
                        empresaID:  params.empresaId,
                        lunes:    disponibilidad.Lunes,
                        martes:    disponibilidad.Martes,
                        miercoles:    disponibilidad.Miercoles,
                        jueves:    disponibilidad.Jueves,
                        viernes:    disponibilidad.Viernes,
                        sabado:    disponibilidad.Sabado,
                        domingo:    disponibilidad.Domingo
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

