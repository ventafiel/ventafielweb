import { EmpresaApI, AuthApI } from '../ApiConfi'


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

const GetSolicitudesMedicasCalendarioEndpointEmpresa = async (empresaId, filters = {}) => {
  try {
    const params = new URLSearchParams()

    if (filters.doctorId) params.append('doctorId', filters.doctorId)
    if (filters.categoriaServicioId) params.append('categoriaServicioId', filters.categoriaServicioId)
    if (filters.categoriaDoctorId) params.append('categoriaDoctorId', filters.categoriaDoctorId)
    if (filters.busqueda) params.append('busqueda', filters.busqueda)

    const query = params.toString() ? `?${params}` : ''

    const response = await fetch(`${EmpresaApI}/Empresas/Empresas/${empresaId}/SolicitudesMedicasCalendario${query}`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' }
    })

    if (!response.ok) throw new Error('Error al obtener solicitudes médicas del calendario')

    return await response.json()
  } catch (error) {
    throw new Error(error.message || 'Error al obtener solicitudes médicas del calendario')
  }
}

const GetSolicitudesMedicasCalendarioPorPaciente = async (empresaId, filters = {}) => {
  try {
    if (filters.usarEndpointEmpresa) {
      return await GetSolicitudesMedicasCalendarioEndpointEmpresa(empresaId, filters)
    }

    const pacientes = await GetPacientesAutorizaciones(empresaId)

    if (!pacientes || pacientes.length === 0) return []

    const solicitudesPorPaciente = await Promise.all(
      pacientes.map(async paciente => {
        const pacienteId = paciente.pacienteId || paciente.Id || paciente.id

        if (!pacienteId) return []

        try {
          const solicitudes = await GetSolicitudesMedicasByPacienteId(pacienteId)

          return (solicitudes || []).map(solicitud => ({
            ...solicitud,
            pacienteId: solicitud.pacienteId || pacienteId,
            nombrePaciente: solicitud.nombrePaciente || paciente.nombres || paciente.nombre || '',
            cedulaPaciente: solicitud.cedulaPaciente || paciente.cedula || '',
            nombreDoctor: solicitud.nombreDoctor || solicitud.doctorNombre || '',
            nombreServicio: solicitud.nombreServicio || solicitud.nombreSolicitud || '',
            precioServicio: solicitud.precioServicio || solicitud.precio || 0
          }))
        } catch {
          return []
        }
      })
    )

    const busqueda = filters.busqueda?.trim().toLowerCase()

    return solicitudesPorPaciente.flat().filter(solicitud => {
      const doctorId = solicitud.doctorId || solicitud.doctorID || solicitud.medicoId
      const categoriaServicioId = solicitud.categoriaServicioId || solicitud.categoriaServicioID
      const categoriaDoctorId = solicitud.categoriaDoctorId || solicitud.categoriaDoctorID

      const matchesDoctor = !filters.doctorId || !doctorId || String(doctorId) === String(filters.doctorId)

      const matchesCategoriaServicio = !filters.categoriaServicioId ||
        !categoriaServicioId ||
        String(categoriaServicioId) === String(filters.categoriaServicioId)

      const matchesCategoriaDoctor = !filters.categoriaDoctorId ||
        !categoriaDoctorId ||
        String(categoriaDoctorId) === String(filters.categoriaDoctorId)

      const searchText = [
        solicitud.nombreSolicitud,
        solicitud.nombrePaciente,
        solicitud.cedulaPaciente,
        solicitud.nombreDoctor,
        solicitud.nombreServicio,
        solicitud.estado
      ].filter(Boolean).join(' ').toLowerCase()

      return matchesDoctor && matchesCategoriaServicio && matchesCategoriaDoctor && (!busqueda || searchText.includes(busqueda))
    })
  } catch (error) {
    throw new Error(error.message || 'Error al obtener solicitudes mÃ©dicas del calendario')
  }
}

export const GetSolicitudesMedicasCalendario = async (empresaId, filters = {}) => {
  if (filters.usarFallbackPorPaciente) {
    return await GetSolicitudesMedicasCalendarioPorPaciente(empresaId, filters)
  }

  return await GetSolicitudesMedicasCalendarioEndpointEmpresa(empresaId, filters)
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

// Archivos Médicos (Indicaciones y Resultados)
export const GetArchivosMedicosByPacienteId = async (pacienteId) => {
  try {
    const response = await fetch(`${EmpresaApI}/Empresas/Pacientes/${pacienteId}/ArchivosMedicos`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json'
      }
    })

    if (!response.ok) {
      throw new Error('Error al obtener archivos médicos')
    }

    return await response.json()
  } catch (error) {
    throw new Error(error.message || 'Error al obtener archivos médicos')
  }
}

// Resumen de Solicitudes Médicas
export const GetResumenSolicitudesMedicas = async (pacienteId) => {
  try {
    const response = await fetch(`${EmpresaApI}/Empresas/Pacientes/${pacienteId}/SolicitudesMedicas/Resumen`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json'
      }
    })

    if (!response.ok) {
      throw new Error('Error al obtener resumen de solicitudes médicas')
    }

    return await response.json()
  } catch (error) {
    throw new Error(error.message || 'Error al obtener resumen de solicitudes médicas')
  }
}

// Aprobar todas las solicitudes médicas
export const AprobarTodasSolicitudesMedicas = async (pacienteId) => {
  try {
    const response = await fetch(`${EmpresaApI}/Empresas/Pacientes/${pacienteId}/SolicitudesMedicas/AprobarTodas`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      }
    })

    if (!response.ok) {
      return false
    }

    return true
  } catch (error) {
    return false
  }
}

// Rechazar todas las solicitudes médicas
export const RechazarTodasSolicitudesMedicas = async (pacienteId) => {
  try {
    const response = await fetch(`${EmpresaApI}/Empresas/Pacientes/${pacienteId}/SolicitudesMedicas/RechazarTodas`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      }
    })

    if (!response.ok) {
      return false
    }

    return true
  } catch (error) {
    return false
  }
}

export const createArchivoMedico = async (archivoData) => {
  try {
    const requestData = {
      pacienteId: archivoData.pacienteId || 0,
      titulo: archivoData.titulo || '',
      urlArchivo: archivoData.urlArchivo || '',
      tipo: archivoData.tipo || 1,
      medicoId: archivoData.medicoId || 0
    }

    const response = await fetch(`${EmpresaApI}/Empresas/ArchivosMedicos`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestData)
    })

    if (!response.ok) {
      return false
    }

    return true
  } catch (error) {
    return false
  }
}

export const updateArchivoMedico = async (id, archivoData) => {
  try {
    const requestData = {
      pacienteId: archivoData.pacienteId || 0,
      titulo: archivoData.titulo || '',
      urlArchivo: archivoData.urlArchivo || '',
      tipo: archivoData.tipo || 1,
      medicoId: archivoData.medicoId || 0
    }

    const response = await fetch(`${EmpresaApI}/Empresas/ArchivosMedicos/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestData)
    })

    if (!response.ok) {
      return false
    }

    return true
  } catch (error) {
    return false
  }
}

export const deleteArchivoMedico = async (id) => {
  try {
    const response = await fetch(`${EmpresaApI}/Empresas/ArchivosMedicos/${id}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
      }
    })

    if (!response.ok) {
      return false
    }

    return true
  } catch (error) {
    return false
  }
}

// Servicios - Configuración
export const getServiciosByEmpresaId = async (empresaId) => {
  try {
    const response = await fetch(`${EmpresaApI}/Empresas/Empresas/${empresaId}/Servicios`, {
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
    throw error;
  }
};

export const getCategoriasServicios = async () => {
  try {
    const response = await fetch(`${EmpresaApI}/Empresas/CategoriasServicios`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      }
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();

    // Mapear los datos del API al formato esperado por los componentes
    return data.map(item => ({
      id: item.categoriaServicioId,
      nombre: item.nombreCategoria,
      descripcion: item.descripcionCategoria,
      estatus: item.estatus,
      categoriaServicioId: item.categoriaServicioId,
      nombreCategoria: item.nombreCategoria,
      descripcionCategoria: item.descripcionCategoria
    }));
  } catch (error) {
    throw error;
  }
};

// Doctores - Configuración
export const getDoctoresByEmpresaId = async (empresaId) => {
  try {
    const response = await fetch(`${EmpresaApI}/Empresas/Empresas/${empresaId}/Doctores`, {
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
    throw error;
  }
};

export const getCategoriasDoctores = async () => {
  try {
    const response = await fetch(`${EmpresaApI}/Empresas/CategoriasDoctores`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      }
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();

    // Mapear los datos del API al formato esperado por los componentes
    return data.map(item => ({
      id: item.categoriaDoctorID,
      nombre: item.nombreCategoria,
      descripcion: item.descripcionCategoria,
      estatus: item.estatus,
      categoriaDoctorID: item.categoriaDoctorID,
      nombreCategoria: item.nombreCategoria,
      descripcionCategoria: item.descripcionCategoria
    }));
  } catch (error) {
    throw error;
  }
};

export const createServicio = async (servicioData) => {
  try {
    const requestData = {
      empresaId: servicioData.empresaId,
      nombreServicio: servicioData.nombreServicio,
      descripcionServicio: servicioData.descripcionServicio || '',
      categoriaServicioId: servicioData.categoriaServicioId,
      tiempoDisponible: servicioData.tiempoDisponible || 0,
      precio: servicioData.precio || 0,
      imagesUrl: servicioData.imagesUrl || '',
      estatus: servicioData.estatus || 'INA'
    };

    const response = await fetch(`${EmpresaApI}/Empresas/Servicios`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestData)
    });

    if (!response.ok) {
      return false;
    }

    return true;
  } catch (error) {
    return false;
  }
};

export const updateServicio = async (id, servicioData) => {
  try {
    const requestData = {
      empresaId: servicioData.empresaId,
      nombreServicio: servicioData.nombreServicio,
      descripcionServicio: servicioData.descripcionServicio || '',
      categoriaServicioId: servicioData.categoriaServicioId,
      tiempoDisponible: servicioData.tiempoDisponible || 0,
      precio: servicioData.precio || 0,
      imagesUrl: servicioData.imagesUrl || '',
      estatus: servicioData.estatus || 'INA'
    };

    const response = await fetch(`${EmpresaApI}/Empresas/Servicios/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestData)
    });

    if (!response.ok) {
      return false;
    }

    return true;
  } catch (error) {
    return false;
  }
};

export const deleteServicio = async (id) => {
  try {
    const response = await fetch(`${EmpresaApI}/Empresas/Servicios/${id}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
      }
    });

    if (!response.ok) {
      return false;
    }

    return true;
  } catch (error) {
    return false;
  }
};

export const createCategoriaServicio = async (categoriaData) => {
  try {
    // Mapear los datos del componente al formato esperado por el API
    // El API solo acepta 'ACT' o 'INA'
    const activoValue = categoriaData.activo === 'ACT' || categoriaData.activo === 'INA'
      ? categoriaData.activo
      : (categoriaData.activo === true || categoriaData.activo === 'true' || categoriaData.activoString === 'ACT' ? 'ACT' : 'INA')

    const requestData = {
      nombreCategoria: categoriaData.nombre || categoriaData.nombreCategoria,
      descripcionCategoria: categoriaData.descripcion || categoriaData.descripcionCategoria,
      estatus: activoValue
    };


    const response = await fetch(`${EmpresaApI}/Empresas/CategoriasServicios`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestData)
    });

    if (!response.ok) {
      return false;
    }

    return true;
  } catch (error) {
    return false;
  }
};

export const updateCategoriaServicio = async (id, categoriaData) => {
  try {
    // Mapear los datos del componente al formato esperado por el API
    // El API solo acepta 'ACT' o 'INA'
    const activoValue = categoriaData.activo === 'ACT' || categoriaData.activo === 'INA'
      ? categoriaData.activo
      : (categoriaData.activo === true || categoriaData.activo === 'true' || categoriaData.activoString === 'ACT' ? 'ACT' : 'INA')

    const requestData = {
      nombreCategoria: categoriaData.nombre || categoriaData.nombreCategoria,
      descripcionCategoria: categoriaData.descripcion || categoriaData.descripcionCategoria,
      estatus: activoValue
    };


    const response = await fetch(`${EmpresaApI}/Empresas/CategoriasServicios/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestData)
    });

    if (!response.ok) {
      return false;
    }

    return true;
  } catch (error) {
    return false;
  }
};

export const deleteCategoriaServicio = async (id) => {
  try {
    const response = await fetch(`${EmpresaApI}/Empresas/CategoriasServicios/${id}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
      }
    });

    if (!response.ok) {
      return false;
    }

    return true;
  } catch (error) {
    return false;
  }
};

export const createDoctor = async (doctorData) => {
  try {
    const requestData = {
      empresaId: doctorData.empresaId,
      nombreDoctor: doctorData.nombreDoctor,
      especialidad: doctorData.especialidad || '',
      categoriaDoctorId: doctorData.categoriaDoctorId,
      estado: doctorData.estado || 'INA',
      email: doctorData.email || '',
      telefono: doctorData.telefono || '',
      imagesUrl: doctorData.imagesUrl || '',
      cedula: doctorData.cedula || '',
      disponibilidad: doctorData.disponibilidad || undefined
    };

    const response = await fetch(`${EmpresaApI}/Empresas/Doctores`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestData)
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();

    return data;
  } catch (error) {
    throw error;
  }
};

export const updateDoctor = async (id, doctorData) => {
  try {
    const requestData = {
      empresaId: doctorData.empresaId,
      nombreDoctor: doctorData.nombreDoctor,
      especialidad: doctorData.especialidad || '',
      categoriaDoctorId: doctorData.categoriaDoctorId,
      estado: doctorData.estado || 'INA',
      email: doctorData.email || '',
      telefono: doctorData.telefono || '',
      imagesUrl: doctorData.imagesUrl || '',
      cedula: doctorData.cedula || '',
      disponibilidad: doctorData.disponibilidad || undefined
    };

    const response = await fetch(`${EmpresaApI}/Empresas/Doctores/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestData)
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return true;
  } catch (error) {
    throw error;
  }
};

export const deleteDoctor = async (id) => {
  try {
    const response = await fetch(`${EmpresaApI}/Empresas/Doctores/${id}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
      }
    });

    if (!response.ok) {
      return false;
    }

    return true;
  } catch (error) {
    return false;
  }
};

export const createCategoriaDoctor = async (categoriaData) => {
  try {
    // Mapear los datos del componente al formato esperado por el API
    // El API solo acepta 'ACT' o 'INA'
    const activoValue = categoriaData.activo === 'ACT' || categoriaData.activo === 'INA'
      ? categoriaData.activo
      : (categoriaData.activo === true || categoriaData.activo === 'true' || categoriaData.activoString === 'ACT' ? 'ACT' : 'INA')

    const requestData = {
      nombreCategoria: categoriaData.nombre || categoriaData.nombreCategoria,
      descripcionCategoria: categoriaData.descripcion || categoriaData.descripcionCategoria,
      estatus: activoValue
    };


    const response = await fetch(`${EmpresaApI}/Empresas/CategoriasDoctores`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestData)
    });

    if (!response.ok) {
      return false;
    }

    return true;
  } catch (error) {
    return false;
  }
};

export const updateCategoriaDoctor = async (id, categoriaData) => {
  try {
    // Mapear los datos del componente al formato esperado por el API
    // El API solo acepta 'ACT' o 'INA'
    const activoValue = categoriaData.activo === 'ACT' || categoriaData.activo === 'INA'
      ? categoriaData.activo
      : (categoriaData.activo === true || categoriaData.activo === 'true' || categoriaData.activoString === 'ACT' ? 'ACT' : 'INA')

    const requestData = {
      nombreCategoria: categoriaData.nombre || categoriaData.nombreCategoria,
      descripcionCategoria: categoriaData.descripcion || categoriaData.descripcionCategoria,
      estatus: activoValue
    };


    const response = await fetch(`${EmpresaApI}/Empresas/CategoriasDoctores/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestData)
    });

    if (!response.ok) {
      return false;
    }

    return true;
  } catch (error) {
    return false;
  }
};

export const deleteCategoriaDoctor = async (id) => {
  try {
    const response = await fetch(`${EmpresaApI}/Empresas/CategoriasDoctores/${id}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
      }
    });

    if (!response.ok) {
      return false;
    }

    return true;
  } catch (error) {
    return false;
  }
};

// Aseguradoras - Configuración
export const getAseguradorasByEmpresaId = async (empresaId) => {
  try {
    const response = await fetch(`${EmpresaApI}/Empresas/Empresas/${empresaId}/Aseguradoras`, {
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
    throw error;
  }
};

export const createAseguradora = async (aseguradoraData) => {
  try {
    const requestData = {
      nombreComercial: aseguradoraData.nombreComercial,
      razonSocial: aseguradoraData.razonSocial,
      rnc: aseguradoraData.rnc || '',
      correoElectronicoSoporte: aseguradoraData.correoElectronicoSoporte || '',
      sitioWebPortal: aseguradoraData.sitioWebPortal || '',
      telefonoGeneral: aseguradoraData.telefonoGeneral || '',
      telefonoAutorizaciones: aseguradoraData.telefonoAutorizaciones || '',
      empresaID: aseguradoraData.empresaID,
      estatus: aseguradoraData.estatus || 'ACT'
    };

    const response = await fetch(`${EmpresaApI}/Empresas/Aseguradoras`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestData)
    });

    if (!response.ok) {
      return false;
    }

    return true;
  } catch (error) {
    return false;
  }
};

export const updateAseguradora = async (id, aseguradoraData) => {
  try {
    const requestData = {
      nombreComercial: aseguradoraData.nombreComercial,
      razonSocial: aseguradoraData.razonSocial,
      rnc: aseguradoraData.rnc || '',
      correoElectronicoSoporte: aseguradoraData.correoElectronicoSoporte || '',
      sitioWebPortal: aseguradoraData.sitioWebPortal || '',
      telefonoGeneral: aseguradoraData.telefonoGeneral || '',
      telefonoAutorizaciones: aseguradoraData.telefonoAutorizaciones || '',
      empresaID: aseguradoraData.empresaID,
      estatus: aseguradoraData.estatus || 'ACT'
    };

    const response = await fetch(`${EmpresaApI}/Empresas/Aseguradoras/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestData)
    });

    if (!response.ok) {
      return false;
    }

    return true;
  } catch (error) {
    return false;
  }
};

export const deleteAseguradora = async (id) => {
  try {
    const response = await fetch(`${EmpresaApI}/Empresas/Aseguradoras/${id}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
      }
    });

    if (!response.ok) {
      return false;
    }

    return true;
  } catch (error) {
    return false;
  }
};

// Actualizar aseguradora del paciente
export const updateAseguradoraPaciente = async (pacienteId, aseguradoraId) => {
  try {
    const response = await fetch(`${EmpresaApI}/Empresas/Pacientes/${pacienteId}/Aseguradora`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        aseguradora: aseguradoraId
      })
    });

    if (!response.ok) {
      throw new Error('Error al actualizar la aseguradora del paciente');
    }

    return true;
  } catch (error) {
    throw new Error(error.message || 'Error al actualizar la aseguradora del paciente');
  }
};

// Actualizar monto del seguro de una solicitud médica
export const updateMontoSeguroSolicitud = async (solicitudId, montoSeguro) => {
  try {
    const response = await fetch(`${EmpresaApI}/Empresas/SolicitudesMedicas/${solicitudId}/MontoSeguro`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        montoSeguro: montoSeguro
      })
    });

    if (!response.ok) {
      throw new Error('Error al actualizar el monto del seguro');
    }

    return true;
  } catch (error) {
    throw new Error(error.message || 'Error al actualizar el monto del seguro');
  }
};

// Aprobar una solicitud médica individual
export const aprobarSolicitudMedica = async (solicitudId) => {
  try {
    const response = await fetch(`${EmpresaApI}/Empresas/SolicitudesMedicas/${solicitudId}/Aprobar`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      }
    });

    if (!response.ok) {
      throw new Error('Error al aprobar la solicitud médica');
    }

    return true;
  } catch (error) {
    throw new Error(error.message || 'Error al aprobar la solicitud médica');
  }
};

// Rechazar una solicitud médica individual
export const rechazarSolicitudMedica = async (solicitudId) => {
  try {
    const response = await fetch(`${EmpresaApI}/Empresas/SolicitudesMedicas/${solicitudId}/Rechazar`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      }
    });

    if (!response.ok) {
      throw new Error('Error al rechazar la solicitud médica');
    }

    return true;
  } catch (error) {
    throw new Error(error.message || 'Error al rechazar la solicitud médica');
  }
};

// Completar una solicitud médica individual
export const completarSolicitudMedica = async (solicitudId) => {
  try {
    const response = await fetch(`${EmpresaApI}/Empresas/SolicitudesMedicas/${solicitudId}/Completar`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      }
    });

    if (!response.ok) {
      throw new Error('Error al completar la solicitud médica');
    }

    return true;
  } catch (error) {
    throw new Error(error.message || 'Error al completar la solicitud médica');
  }
};


export const GetDocumentosPerfilMedico = async (idPerfil) => {
  try {
    const response = await fetch(`${AuthApI}/Ncfmovil/auth/UploadDocumentoPerfilMedico?idPerfil=${idPerfil}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      }
    });

    if (!response.ok) {
      throw new Error('Error al obtener documentos del perfil médico');
    }

    return await response.json();
  } catch (error) {
    throw new Error(error.message || 'Error al obtener documentos del perfil médico');
  }
};
