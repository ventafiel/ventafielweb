'use client'

import OperadoresComponent from "@/components/Reservaciones/Configuracion/Operadores/OperadoresComponent"

const AddOperario = () => {

    return (
        <div>
        <OperadoresComponent data={[] as any} Horarios={[] as any} disponibilidad={[] as any}/>
        </div>
    )
}

export default AddOperario
