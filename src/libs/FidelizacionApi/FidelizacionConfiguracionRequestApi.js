'use client'

import { FidelizacionAPI } from '../ApiConfi'

export const GetConfiguracionEmpresa = async empresaid => {
  try {
    const token = localStorage.getItem('Token')

    const response = await fetch(`${FidelizacionAPI}/Fidelizacion/GetConfiguracionEmpresa?EmpresaId=${empresaid}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        authorization: `Bearer ${token.slice(1, -1)}`
      }
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const UpdateEmpresaConfiguracion = async params => {
  try {
    const token = localStorage.getItem('Token')
    const puntosSinVencimiento = String(params.Fid_periodo_vencimiento ?? '') === '0'

    const response = await fetch(
      `${FidelizacionAPI}/Fidelizacion/UpdateEmpresaConfiguracion?EmpresaId=${params.empresaid}`,
      {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          authorization: `Bearer ${token.slice(1, -1)}`

        },
        body: JSON.stringify({
          usuarioid: params.usuarioid,
          boletos_cantidad: params.boletos_cantidad,
          boletos_monto: params.boletos_monto,
          puntos_genera_valor: params.puntos_genera_valor,
          puntos_genera_cantidad: params.puntos_genera_cantidad,
          cantidad_punto_regalar: params.puntos_genera_cantidad,
          dias_vencer_puntos: puntosSinVencimiento ? 0 : params.dias_vencer_puntos,
          fecha_limpiar_puntos: puntosSinVencimiento ? null : params.fecha_limpiar_puntos,
          generar_boletos_puntos: params.generar_boletos_puntos,
          imprime_boletos: params.imprime_boletos,
          imprimir_Total_puntos: params.imprimir_Total_puntos,
          monto_calcular_puntos: params.puntos_genera_valor,
          puntos_referimiento: params.puntos_referimiento,
          puntos_valor: params.puntos_valor,
          redimir_boletos: params.redimir_boletos,
          Fid_periodo_vencimiento:
            params.Fid_periodo_vencimiento == 'T' || puntosSinVencimiento
              ? null
              : Number(params.Fid_periodo_vencimiento),
          Fid_Bonificar_con_puntos: params.Fid_bonificar_con_puntos,
          Fid_al_acumular_puntos: params.Fid_al_acumular_puntos
        })
      }
    )

    
    return response.json()
  } catch (error) {
    
    console.log(error)
  }
}
