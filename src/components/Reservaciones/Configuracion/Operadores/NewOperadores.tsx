'use client'

import OperadoresComponent from "./OperadoresComponent"

const newOperadores = () => {
  return (
    <OperadoresComponent data={[] as any} Horarios={[] as any} disponibilidad={[] as any}/>
  )
}

export default newOperadores
