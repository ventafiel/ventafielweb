import {ReservacionesApi} from '../ApiConfi'

export const GetReservaciones = async (params) => {
    try {


        const response = await fetch(`${ReservacionesApi}/Reservas/GetReservas?empresaid=${params.empresaId}&tipoNegocio=${params.TipoNegocio}`, 
            {
                method: 'GET'
            }
        )

        return await response.json()
        
    }
    catch(error){
        console.log('Error: ', error)
    }
}

export const GetTipoNegocio = async (params) => {
    try {
        const response = await fetch(`${ReservacionesApi}/Reservas/GetTipoNegocio?empresaid=${params}`, 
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

export const GetReservaciones_Disponibles = async (params) => {
    try {
        const response = await fetch(`${ReservacionesApi}/Reservas/GetReservacionDisponibles?empresaid=${params}`, 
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

export const GetReservaciones_Disponible = async (params) => {
    try {
        const response = await fetch(`${ReservacionesApi}/Reservas/GetReservacionDisponible?empresaid=${params}`, 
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

        console.log(params)

     await fetch(`${ReservacionesApi}/Reservas/CreateReserva`, 
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                  },
                body: JSON.stringify({
                     title : params.title,
                     empresaid : params.empresaid,
                     tipoNegocio : params.tipoNegocio,
                     Articulo :  params.Articulo,
                     description :  params.description ,
                     startDate : params.startDate,
                     endDate : params.endDate ,
                     allDay : params.allDay,
                     EventTypeBool :  params.EventType ,
                     executed : params.executed,
                     isEnable : params.isEnable,
                     reservacion_Espacio : {
                       empresaID : params.empresaid,
                       title : params.title ,
                       qty : params.QTY,
                       price : params.price,
                       total : params.total
                    },
                    UsuarioId: params.usuarioId
                })
            }
        )
    }
    catch(error){
        console.log('Error: ', error)
        throw new Error(error)
    }
}

export const CreateReservaciones_Disponibles = async (params) => {
    try {
     await fetch(`${ReservacionesApi}/Reservas/CreateReservaDisponible`, 
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                  },
                body: JSON.stringify({
                    empresaId: params.empresaid,
                    nombre:  params.Nombre,
                    cantidad: params.Cantidad,
                    precio: params.Price,
                    descripcion :  params.Descripcion,
                    enable : true,
                    cantidad_Persona : params.CantidadPersona,
                    imgUrl : params.imgUrl || null,
                    localizacion :  params.Localidad
                })
            }
        )
    }
    catch(error){
        console.log('Error: ', error)
        throw new Error(error)
    }
}

export const InsertTipoNegocio = async (params) => {
    try {
     await fetch(`${ReservacionesApi}/Reservas/InsertTipoNegocio?empresaid=${params.empresaid}&TipoNegocio=${params.negocio}`, 
            {
                method: 'POST'
            }
        )
    }
    catch(error){
        console.log('Error: ', error)
        throw new Error(error)
    }
}



export const CreateReservacion_Personal = async (params) => {
    try {


     await fetch(`${ReservacionesApi}/Reservas/CreateReserva`, 
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                  },
                body: JSON.stringify({
                     title : params.title,
                     empresaid : params.empresaid,
                     tipoNegocio : params.tipoNegocio,
                     Articulo :  params.Articulo,
                     description :  params.description ,
                     startDate : params.startDate,
                     endDate : params.endDate ,
                     allDay : params.allDay,
                     EventTypeBool :  params.EventType ,
                     executed : params.executed,
                     isEnable : params.isEnable,
                     reservacion_Personal : {
                       empresaID : params.empresaid,
                       title : params.title,
                       descripcion : params.description ,
                       operador :{
                        id: params.Articulo,
                       }
                    },
                    UsuarioId: params.usuarioId
                })
            }
        )
    }

    catch(error){
        console.log('Error: ', error)
        throw new Error(error)
    }
}

export const UpdateReservacionDisponible = async (params) => {
    try {
        console.log(params)
     await fetch(`${ReservacionesApi}/Reservas/UpdateReservacionDisponible`, 
            {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                  },
                body: JSON.stringify({
                    Id: params.Id,
                    empresaId: params.empresaid,
                    nombre:  params.Nombre,
                    cantidad: params.Cantidad,
                    precio: params.Price,
                    descripcion :  params.Descripcion,
                    enable : true,
                    cantidad_Persona : params.CantidadPersona,
                    imgUrl : params.imgUrl || null,
                    localizacion :  params.Localidad
                })
            }
        )
    }
    catch(error){
        console.log('Error: ', error)
        throw new Error(error)
    }
}

export const UpdateReservacionDisponibleStatus = async (params) => {
    try {
        await fetch(`${ReservacionesApi}/Reservas/UpdateReservacionDisponibleStatus?empresaId=${params.empresaid}&status=${params.status}&Reservacion=${params.Reservacion}`, 
            {
                method: 'PUT'
            }
        )        
    }
    catch(error){
        console.log('Error: ', error)
        throw new Error(error)
    }
}

export const ValidReservacion = async (params) => {
    try {

        const response = await fetch(`${ReservacionesApi}/Reservas/ValidReservacion`, 
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                  },
                body: JSON.stringify({
                    empresaid : params.empresaid,
                    Articulo :  params.Articulo,
                    startDate : params.startDate,
                    endDate : params.endDate ,
                })
            }

        )
        
        return response.json()
    }
    catch(error){
        console.log('Error: ', error)
        throw new Error(error)
    }
}

