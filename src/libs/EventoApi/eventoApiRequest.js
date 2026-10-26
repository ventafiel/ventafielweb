'use client'

import { evento } from '../ApiConfi'

export const GetEventos = async params => {
  try {
    const token = localStorage.getItem('Token');

    if (!token) {
      throw new Error('Token no encontrado en localStorage');
    }

    const response = await fetch(`${evento}/Eventos/GetEventos?empresaId=${params}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      }
    })

    if (!response.ok) {
      const errorText = await response.text();

      throw new Error(`Error ${response.status}: ${errorText}`);
    }

    return response.json()
  } catch (error) {
    throw error;
  }
}

export const GetEventosbyId = async params => {
  try {
    const token = localStorage.getItem('Token');

    if (!token) {
      throw new Error('Token no encontrado en localStorage');
    }

    const response = await fetch(`${evento}/Eventos/GetEventos?empresaId=${params}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      }
    })

    if (!response.ok) {
      const errorText = await response.text();

      throw new Error(`Error ${response.status}: ${errorText}`);
    }

    return response.json()
  } catch (error) {
    throw error;
  }
}

export const CreateEvento = async (params) => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${evento}/Eventos/EventoCreate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify(params)
    })

    if (!response.ok) {
      const errorText = await response.text();

      throw new Error(`Error ${response.status}: ${errorText}`);
    }

    const result = await response.json();

    return result;
  } catch (error) {
    throw error;
  }
}

export const UpdateEvento = async (params) => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${evento}/Eventos/EventoUpdate`, {

      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify(params)
    })

    if (!response.ok) {
      const errorText = await response.text();

      throw new Error(`Error ${response.status}: ${errorText}`);
    }

    const result = await response.json();

    return result;
  } catch (error) {
    throw error;
  }
}


export const GetCategorias = async (params) => {
  try {
    const token = localStorage.getItem('Token');

    if (!token) {
      throw new Error('Token no encontrado en localStorage');
    }

    const response = await fetch(`${evento}/Categorias/GetCategorias?empresaId=${params}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      }
    })

    if (!response.ok) {
      const errorText = await response.text();

      throw new Error(`Error ${response.status}: ${errorText}`);
    }

    return response.json()
  } catch (error) {
    throw error;
  }
}

export const CreateCategoria = async (params) => {
  try {
    const token = localStorage.getItem('Token');

    if (!token) {
      throw new Error('Token no encontrado en localStorage');
    }

    const response = await fetch(`${evento}/Categorias/CreateCategoria`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify(params)
    })

    if (!response.ok) {
      const errorText = await response.text();

      throw new Error(`Error ${response.status}: ${errorText}`);
    }

    return response.json()
  } catch (error) {
    throw error;
  }
}

export const DeleteCategoria = async (id) => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${evento}/Categorias/CategoriaDelete?id=${id}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      }
    });

    if (!response.ok) {
      if (response.status === 422) {
        throw new Error('La categoria no puede ser eliminada porque ya tiene eventos asociados.');
      } else {
        throw new Error('No se pudo eliminar la categoria en ese momento.');
      }
    }

    return response.json();
  } catch (error) {
    throw error;
  }
}

export const GetBoletos = async (params) => {
  try {
    const token = localStorage.getItem('Token');

    if (!token) {
      throw new Error('Token no encontrado en localStorage');
    }

    const response = await fetch(`${evento}/Eventos/GetBoletos?empresaId=${params}`, {
      method: 'GET',

      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`,
      }
    })

    if (!response.ok) {
      const errorText = await response.text();

      throw new Error(`Error ${response.status}: ${errorText}`);
    }

    return response.json()
  } catch (error) {
    throw error;
  }
}

export const GetHistorialComprasEmpresa = async (empresaId, pageNumber, pageSize) => {
  try {
    const token = localStorage.getItem('Token');

    if (!token) {
      throw new Error('Token no encontrado en localStorage');
    }

    const response = await fetch(`${evento}/orders/GetHistorialComprasEmpresa?empresaId=${empresaId}&pageNumber=${pageNumber}&pageSize=${pageSize}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`,
      }
    })

    if (!response.ok) {
      const errorText = await response.text();

      throw new Error(`Error ${response.status}: ${errorText}`);
    }

    return response.json()
  } catch (error) {
    throw error;
  }
}

export const UpdateEstado = async (id, estado) => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${evento}/Eventos/EventoUpdateEstado?id=${id}&estado=${estado}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      }
    })

    if (!response.ok) {
      const errorText = await response.text();

      throw new Error(`Error ${response.status}: ${errorText}`);
    }

    const result = await response.json();

    return result;
  } catch (error) {
    throw error;
  }
}

export const DeleteEvento = async (id) => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${evento}/Eventos/EventoDelete?id=${id}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      }
    });

    if (!response.ok) {
      if (response.status === 422) {
        throw new Error('El evento no puede ser eliminado porque ya tiene ventas asociadas.');
      } else {
        throw new Error('No se pudo eliminar el evento en ese momento.');
      }
    }

    return response.json();
  } catch (error) {
    throw error;
  }
}

export const GuardarTiposBoleta = async (eventoId, tickets) => {
  try {
    const token = localStorage.getItem('Token');

    const payload = {
      eventoId: eventoId,
      tickets: tickets
    };

    const response = await fetch(`${evento}/Eventos/TiposBoleta/GuardarTiposBoleta`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const errorText = await response.text();

      throw new Error(`Error ${response.status}: ${errorText}`);
    }

    return response.json();
  } catch (error) {
    throw error;
  }
}

export const GetTiposBoleta = async (eventoId) => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${evento}/Eventos/TiposBoleta/GetTiposBoleta?eventoId=${eventoId}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      }
    });

    if (!response.ok) {
      const errorText = await response.text();

      throw new Error(`Error ${response.status}: ${errorText}`);
    }

    return response.json();
  } catch (error) {
    throw error;
  }
}

export const ActualizarTiposBoleta = async (eventoId, tickets) => {
  try {
    const token = localStorage.getItem('Token');

    const payload = {
      eventoId: eventoId,
      tickets: tickets
    };

    const response = await fetch(`${evento}/Eventos/TiposBoleta/ActualizarTiposBoleta`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const errorText = await response.text();

      throw new Error(`Error ${response.status}: ${errorText}`);
    }

    return response.json();
  } catch (error) {
    throw error;
  }
}

export const EnStock = async (eventoId, empresaid, status) => {
  try {
    const token = localStorage.getItem('Token');

    const payload = {
      eventoId: eventoId,
      Empresaid: empresaid,
      Status: status
    };

    const response = await fetch(`${evento}/Eventos/EnStock`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const errorText = await response.text();

      throw new Error(`Error ${response.status}: ${errorText}`);
    }

    return response.json();
  } catch (error) {
    throw error;
  }
}

export const CategoriaUpdateEstado = async (id, estado) => {
  try {
    const token = localStorage.getItem('Token');

    const response = await fetch(`${evento}/Categorias/CategoriaUpdateEstado?id=${id}&estado=${estado}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      }
    })

    if (!response.ok) {
      const errorText = await response.text();

      throw new Error(`Error ${response.status}: ${errorText}`);
    }

    const result = await response.json();

    return result;
  } catch (error) {
    throw error;
  }
}

export const GetEventosNombres = async params => {
  try {
    const token = localStorage.getItem('Token');

    if (!token) {
      throw new Error('Token no encontrado en localStorage');
    }

    const response = await fetch(`${evento}/Orders/GetEventosNombres?empresaId=${params.empresaId}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token.slice(1, -1)}`
      }
    })

    if (!response.ok) {
      const errorText = await response.text();
      
      throw new Error(`Error ${response.status}: ${errorText}`);
    }

    return response.json()
  } catch (error) {
    throw error;
  }
}