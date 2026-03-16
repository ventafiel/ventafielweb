'use client'

import { FidelizacionAPI } from '../ApiConfi'

export const GetConfiguracionEmpresa = async empresaid => {
  try {
    const response = await fetch(`${FidelizacionAPI}/Fidelizacion/GetConfiguracionEmpresa?EmpresaId=${empresaid}`, {
      method: 'GET'
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const UpdateEmpresaConfiguracion = async params => {
  try {
    const response = await fetch(
      `${FidelizacionAPI}/Fidelizacion/UpdateEmpresaConfiguracion?EmpresaId=${params.empresaid}`,
      {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          usuarioid: params.usuarioid,
          boletos_cantidad: params.boletos_cantidad,
          boletos_monto: params.boletos_monto,
          cantidad_punto_regalar: params.cantidad_punto_regalar,
          dias_vencer_puntos: params.dias_vencer_puntos,
          fecha_limpiar_puntos: params.fecha_limpiar_puntos,
          generar_boletos_puntos: params.generar_boletos_puntos,
          imprime_boletos: params.imprime_boletos,
          imprimir_Total_puntos: params.imprimir_Total_puntos,
          monto_calcular_puntos: params.monto_calcular_puntos,
          puntos_referimiento: params.puntos_referimiento,
          puntos_valor: params.puntos_valor,
          redimir_boletos: params.redimir_boletos,
          fid_periodo_vencimiento: params.fid_periodo_vencimiento == 'T' ? null : Number(params.fid_periodo_vencimiento),
          bonificar_puntos : params.bonificar_puntos,
          acumular_puntos: params.acumular_puntos
        })
      }
    )

    return response.json()
  } catch (error) {
    console.log(error)
  }
}
