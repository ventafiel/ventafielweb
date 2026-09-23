'use client'

// import React, { useEffect, useState } from 'react'

import classNames from 'classnames'
import { Button } from '@mui/material'

import { UpdateEmpresaConfiguracion } from '@/libs/FidelizacionApi/FidelizacionConfiguracionRequestApi'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'

// Define el tipo para la estructura de cada objeto
type AddGeneralsData = {
  nombre?: string
  monto_calcular_puntos?: number
  puntos_genera_valor?: number
  puntos_genera_cantidad?: number
  puntos_referimiento?: number
  puntos_valor?: number
  boletos_monto?: number
  imprimir_Total_puntos?: boolean
  boletos_cantidad?: number
  fecha_limpiar_puntos?: string
  redimir_boletos?: boolean
  dias_vencer_puntos?: number
  Generar_boletos_puntos?: number
  Imprime_boletos?: boolean
  empresaid: number
  Fid_periodo_vencimiento: string | null
  Fid_bonificar_con_puntos: number
  Fid_al_acumular_puntos: number
}

// Define el tipo Props que contiene un arreglo de objetos de ConfiguracionEmpresa
type Props = {
  data: AddGeneralsData
  responseMessage: () => void // Cambiar esto si `datacompany.data` es un solo objeto
}

const UpdateEmpresa = async (params: any, responseMessage: any) => {
  const { empresaId } = JSON.parse(localStorage.getItem('Values')!)
  const { usuarioid } = JSON.parse(localStorage.getItem('Values')!)

  params.empresaid = empresaId

  // Obtener datos actuales de la empresa
  let currentData = {}
  
  try {

    const stored = localStorage.getItem('ConfiguracionEmpresa')

    if (stored) {

      currentData = JSON.parse(stored)
    }

  } catch (e) {

    currentData = {}
  }

  // Fusionar datos actuales con los nuevos
  const mergedPayload = { ...currentData, ...params, usuarioid }

  await UpdateEmpresaConfiguracion(mergedPayload)

  responseMessage()
}

const ButtonUpdateEmpresa = ({ data, responseMessage }: Props) => {
  return (
    <Button
      size='large'
      variant='contained'
      className={classNames('min-is-[250px]')}
      onClick={() => UpdateEmpresa(data, responseMessage)}
    >
      {TraduccionPages(useParams()).FidelizacionSubmenu.ClientesMenu.Funciones.Grabar}
    </Button>
  )
}

export default ButtonUpdateEmpresa
