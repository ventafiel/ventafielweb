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

// Servicios - Configuración
export const getServiciosByEmpresaId = async (empresaId) => {
  try {
    const response = await fetch(`/Empresas/${empresaId}/Servicios`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      }
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();

    return data;
  } catch (error) {
    console.error('Error al obtener los servicios:', error);
    throw error;
  }
};

export const getCategoriasServicios = async () => {
  try {
    const response = await fetch('/CategoriasServicios', {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      }
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();

    return data;
  } catch (error) {
    console.error('Error al obtener las categorías de servicios:', error);
    throw error;
  }
};

// Doctores - Configuración
export const getDoctoresByEmpresaId = async (empresaId) => {
  try {
    const response = await fetch(`/Empresas/${empresaId}/Doctores`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      }
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();

    return data;
  } catch (error) {
    console.error('Error al obtener los doctores:', error);
    throw error;
  }
};

export const getCategoriasDoctores = async () => {
  try {
    const response = await fetch('/CategoriasDoctores', {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      }
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();

    return data;
  } catch (error) {
    console.error('Error al obtener las categorías de doctores:', error);
    throw error;
  }
};

export const createServicio = async (servicioData) => {
  try {
    const response = await fetch('/Servicios', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(servicioData)
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();

    return data;
  } catch (error) {
    console.error('Error al crear el servicio:', error);
    throw error;
  }
};

export const createCategoriaServicio = async (categoriaData) => {
  try {
    const response = await fetch('/CategoriasServicios', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(categoriaData)
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();

    return data;
  } catch (error) {
    console.error('Error al crear la categoría:', error);
    throw error;
  }
};

export const createDoctor = async (doctorData) => {
  try {
    const response = await fetch('/Doctores', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(doctorData)
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();

    return data;
  } catch (error) {
    console.error('Error al crear el doctor:', error);
    throw error;
  }
};

export const createCategoriaDoctor = async (categoriaData) => {
  try {
    const response = await fetch('/CategoriasDoctores', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(categoriaData)
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    
    return data;
  } catch (error) {
    console.error('Error al crear la categoría de doctor:', error);
    throw error;
  }
};
