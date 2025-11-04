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