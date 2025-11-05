import { EmpresaApI } from '../ApiConfi'


export const GetPacientesAutorizaciones = async (empresaId) => {
  try {
    const response = await fetch(`${EmpresaApI}/Empresas/Pacientes?empresaId=${empresaId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json'
        }
      } 
    )

    if (!response.ok) {
      throw new Error('Error fetching pacientes autorizaciones')
    }

    return await response.json()
    } catch (error) {
        throw new Error(error)
    }
}

export const GetSolicitudesMedicasByPacienteId = async (pacienteId) => {
  try {

    const response = await fetch(`${EmpresaApI}/Empresas/Pacientes/${pacienteId}/SolicitudesMedicas`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json'
      }
    })

    if (!response.ok) {
      throw new Error('Error al obtener solicitudes médicas')
    }

    return await response.json()
  } catch (error) {
    throw new Error(error.message || 'Error al obtener solicitudes médicas')
  }
}

export const GetSolicitudesCompletadasByPacienteId = async (pacienteId) => {
  try {

    const response = await fetch(`${EmpresaApI}/Empresas/Pacientes/${pacienteId}/SolicitudesMedicas/Completadas`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json'
      }
    })

    if (!response.ok) {
      throw new Error('Error al obtener solicitudes completadas')
    }

    return await response.json()
  } catch (error) {
    throw new Error(error.message || 'Error al obtener solicitudes completadas')
  }
}
