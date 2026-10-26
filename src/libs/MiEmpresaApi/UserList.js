'use client'

import { EmpresaApI } from '../ApiConfi'

export const GetUserList = async params => {
  try {
    // const token = localStorage.getItem('Token');
    
    const response = await fetch(`${EmpresaApI}/Users/GetUsers?EmpresaID=${params}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',

        // Authorization: `Bearer ${token.slice(1, -1)}`
      }
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const GetUserListByCliente = async params => {
  try {
    // const token = localStorage.getItem('token');

    const response = await fetch(`${EmpresaApI}/Users/GetUsuariosByCliente?clienteid=${params}`, {
      method: 'GET',
       headers: {
                'Content-Type': 'application/json',

            // Authorization: `Bearer ${token.slice(1, -1)}`
            }
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const GetUser = async params => {
  try {
    // const token = localStorage.getItem('token');

    const response = await fetch(`${EmpresaApI}/Users/GetUser?usuarioid=${params}`, {
      method: 'GET',
       headers: {
                'Content-Type': 'application/json',

            // Authorization: `Bearer ${token.slice(1, -1)}`
            }
    })

    if (!response.ok) {
      throw new Error(`Error HTTP: ${response.status}`)
    }

    const text = await response.text()

    if (!text) {
      return null
    }

    return JSON.parse(text)
  } catch (error) {
    throw new Error(`GetUser error: ${error.message}`)
  }
}

export const GetRolesList = async params => {
  try {
    

    const response = await fetch(`${EmpresaApI}/Roles/GetRoles?EmpresaID=${params}`, {
      method: 'GET',
       headers: {
        'Content-Type': 'application/json'
        
            }
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const GetRolesByCliente = async params => {
  try {
    // const token = localStorage.getItem('token');

    const response = await fetch(`${EmpresaApI}/Roles/GetRolesbyCliente?clienteid=${params}`, {
      method: 'GET',
       headers: {
        'Content-Type': 'application/json',

         // Authorization: `Bearer ${token.slice(1, -1)}`
      }
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const GetRol = async params => {
  try {
    // const token = localStorage.getItem('token');

    const response = await fetch(`${EmpresaApI}/Roles/GetRol?EmpresaID=${params.empresaId}&RolID=${params.RolId}`, {
      method: 'GET',
       headers: {
        'Content-Type': 'application/json',

        // Authorization: `Bearer ${token.slice(1, -1)}`
      }
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const createNewRol = async params => {
  try {
    // const token = localStorage.getItem('token');

    const response = await fetch(`${EmpresaApI}/Roles/CreateNewRol`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json',
        // Authorization: `Bearer ${token.slice(1, -1)}`
       },
      body: JSON.stringify({
        nombre: params.nombre,
        usuarioid: params.usuarioid,
        clienteid: params.clienteid,
        empresaid: params.empresaid,
        rol: params.rol,
        isEdit: params.isEdit,
        permisos: params.permisos,
        delPermisos: params.delPermisos,
        selectAllDel: params.selectAllDel,
        selectAllAdd: params.selectAllAdd
      })
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const GetRolPermiso = async params => {
  try {
    // const token = localStorage.getItem('token');

    const response = await fetch(
      `${EmpresaApI}/Roles/GetRolAccesos?rolid=${params.rolid}&empresaid=${params.empresaid}&clienteid=${params.clienteid}`,
      {
        method: 'GET',
         headers: {
        'Content-Type': 'application/json',

         // Authorization: `Bearer ${token.slice(1, -1)}`
       }
      }
    )

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const GetRolByCliente = async params => {
  try {
  //  const token = localStorage.getItem('token');

    const response = await fetch(
      `${EmpresaApI}/Roles/GetRolByCliente?clienteid=${params.clienteid}&RolID=${params.RolId}`,
      {
        method: 'GET',
         headers: {
       'Content-Type': 'application/json'

    //    Authorization: `Bearer ${token.slice(1, -1)}`
        }
      }
    )

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const GetProducts = async params => {
  try {
   // const token = localStorage.getItem('token');

    const response = await fetch(
      `${EmpresaApI}/Roles/GetProductos?tipo=${params.tipo}&RolID=${params.RolId}&EmpresaID=${params.EmpresaID}`,
      {
        method: 'GET',
         headers: {
       'Content-Type': 'application/json'

    //    Authorization: `Bearer ${token.slice(1, -1)}`
      }
    }
  )

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const GetProductosCliente = async params => {
  try {
    // const token = localStorage.getItem('token');

    const response = await fetch(
      `${EmpresaApI}/Roles/GetProductosCliente?tipo=p&RolID=${params.RolId}&EmpresaID=${params.EmpresaID}`,
      {
         method: 'GET',
          headers: {
         'Content-Type': 'application/json',

          // Authorization: `Bearer ${token.slice(1, -1)}`
         }
      }
    )

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const GetModulos = async params => {
  try {
   // const token = localStorage.getItem('token');

    const response = await fetch(
      `${EmpresaApI}/Roles/GetModulos?tipo=${params.tipo}&ProductoID=${params.ProductoId}&Rolid=${params.Rolid}&EmpresaID=${params.EmpresaID}`,
      {
        method: 'GET',
         headers: {
       'Content-Type': 'application/json'

     //   Authorization: `Bearer ${token.slice(1, -1)}`
         }
      }
    )

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const GetAcciones = async params => {
  try {
    // const token = localStorage.getItem('token');

    const response = await fetch(
      `${EmpresaApI}/Roles/GetPermisos?moduloid=${params.moduloid}&submoduloid=${params.submoduloid}`,
      {
        method: 'GET',
         headers: {
       'Content-Type': 'application/json',

        // Authorization: `Bearer ${token.slice(1, -1)}`
         }
      }
    )

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

export const UpdateProducts = async params => {
  try {
    // const token = localStorage.getItem('token');

    await fetch(
      `${EmpresaApI}/Roles/UpdateProductos?empresaid=${params.empresaId}&moduloid=${params.ModuloId}
        &RolID=${params.RolId}&ProductoID=${params.productoId}&PermisoID=${params.PermisoID}&Value=${params.Value}`,
      {
          method: 'PUT',
          headers: {
          'Content-Type': 'application/json',

          // Authorization: `Bearer ${token.slice(1, -1)}`
         }
      }
    )
  } catch (error) {
    throw new Error(error)
  }
}

export const NewRol = async params => {
  try {
    // const token = localStorage.getItem('token');

    await fetch(
      `${EmpresaApI}/Roles/CreateNewRol?nombre=${params.nombre}&empresaid=${params.empresaid}
        &clienteid=${params.clienteid}`,
      {
        method: 'POST',
         headers: {
        'Content-Type': 'application/json',

        // Authorization: `Bearer ${token.slice(1, -1)}`
         }
      }
    )
  } catch (error) {
    throw new Error(error)
  }
}

export const UpdateRol = async params => {
  try {
    // const token = localStorage.getItem('token');

    await fetch(
      `${EmpresaApI}/Roles/UpdateRol?nombre=${params.nombre}&empresaid=${params.empresaid}
        &clienteid=${params.clienteid}&rolid=${params.rolid}`,
      {
        method: 'PUT',
         headers: {
       'Content-Type': 'application/json',

        // Authorization: `Bearer ${token.slice(1, -1)}`
         }
      }
    )
  } catch (error) {
    throw new Error(error)
  }
}

export const DeleteRol = async params => {
  try {
    // const token = localStorage.getItem('token');

    await fetch(
      `${EmpresaApI}/Roles/DeleteRol?empresaid=${params.empresaId}&clienteid=${params.clienteid}&rolid=${params.rolid}&usuarioid=${params.usuarioid}`,
      {
        method: 'DELETE',
         headers: {
       'Content-Type': 'application/json',

        // Authorization: `Bearer ${token.slice(1, -1)}`
         }
      }
    )
  } catch (error) {
    throw new Error(error)
  }
}

export const DeleteRolByClienteId = async params => {
  try {
    await fetch(`${EmpresaApI}/Roles/DeleteRol?empresaid=0&clienteid=${params.clienteid}&rolid=${params.rolid}`, {
      method: 'DELETE'
    })
  } catch (error) {
    throw new Error(error)
  }
}

export const AsignarRolUsuario = async params => {
  try {
    // const token = localStorage.getItem('token');

    await fetch(
      `${EmpresaApI}/Users/AsignarRol?usuarioid=${params.usuarioid}&empresaid=${params.empresaid}&clienteid=${params.clienteid}&rolid=${params.rolid}&currentUser=${params.currentUsuarioid}`,
      {
        method: 'PUT',
         headers: {
       'Content-Type': 'application/json',

        // Authorization: `Bearer ${token.slice(1, -1)}`
         }
      }
    )
  } catch (error) {
    throw new Error(error)
  }
}

export const CreateUsuario = async params => {
  try {
    // const token = localStorage.getItem('token');
    const query = new URLSearchParams({
      usuarioid: String(params.usuarioid),
      empresaid: String(params.empresaid),
      nombre: String(params.nombre),
      correo: String(params.correo),
      password: String(params.password),
      rol: String(params.rol),
      tipo: String(params.tipo),
      hereda: String(params.hereda),
      admin: String(params.admin),
      foto: String(params.foto || ''),
      sucursalId: String(params.sucursalId)
    })

    const response = await fetch(
      `${EmpresaApI}/Users/CreateUser?${query.toString()}`,
      {
        method: 'POST',
         headers: {
       'Content-Type': 'application/json',

        // Authorization: `Bearer ${token.slice(1, -1)}`
         }
      }
    )

    if (!response.ok) {
      const errorText = await response.text()

      throw new Error(`Error ${response.status}: ${errorText || response.statusText}`)
    }

    const contentType = response.headers.get('content-type')

    if (!contentType || !contentType.includes('application/json')) {
      const text = await response.text()

      throw new Error(`Invalid response format: Expected JSON, received ${contentType || 'unknown'}. Response: ${text}`)
    }

    return await response.json() // Parse as JSON instead of text
  } catch (error) {
    throw new Error(`Error al crear el usuario: ${error.message}`)
  }
}

export const CreateUserByCliente = async params => {
  try {
    // const token = localStorage.getItem('token');
    const query = new URLSearchParams({
      usuarioid: String(params.usuarioid),
      clienteid: String(params.clienteid),
      nombre: String(params.nombre),
      correo: String(params.correo),
      password: String(params.password),
      rol: String(params.rol),
      tipo: String(params.tipo),
      hereda: String(params.hereda),
      admin: String(params.admin),
      foto: String(params.foto || '')
    })

    const response = await fetch(
      `${EmpresaApI}/Users/CreateUserByCliente?${query.toString()}`,
      {
        method: 'POST',
         headers: {
       'Content-Type': 'application/json',

        // Authorization: `Bearer ${token.slice(1, -1)}`
         }
      }
    )

    if (!response.ok) {
      const errorText = await response.text()

      throw new Error(`Error ${response.status}: ${errorText || response.statusText}`)
    }

    const contentType = response.headers.get('content-type')

    if (!contentType || !contentType.includes('application/json')) {
      const text = await response.text()

      throw new Error(`Invalid response format: Expected JSON, received ${contentType || 'unknown'}. Response: ${text}`)
    }

    return await response.json() // Parse as JSON
  } catch (error) {
    throw new Error(`Error al crear el usuario: ${error.message}`)
  }
}

export const DeleteUsuario = async params => {
  try {
    // const token = localStorage.getItem('token');

    await fetch(`${EmpresaApI}/Users/DeleteUser?usuarioid=${params.usuarioid}&empresaid=${params.empresaid}&currentUser=${params.currentUser}`, {
      method: 'DELETE',
       headers: {
       'Content-Type': 'application/json',

        // Authorization: `Bearer ${token.slice(1, -1)}`
       }
    })
  } catch (error) {
    throw new Error(error)
  }
}

export const UpdateUsuario = async params => {
  try {
    const query = new URLSearchParams({
      nombre: String(params.nombre),
      correo: String(params.correo),
      usuarioid: String(params.usuarioid),
      admin: String(params.admin),
      foto: String(params.foto || ''),
      empresaid: String(params.empresaid),
      currentUser: String(params.currentUser),
      sucursalId: String(params.sucursalId)
    })

    await fetch(
      `${EmpresaApI}/Users/UpdateUser?${query.toString()}`,
      {
        method: 'PUT'
      }
    )
  } catch (error) {
    throw new Error(error)
  }
}

export const UpdateEmpresasContacsInfo = async (params, empresaid) => {
  console.log(params.colorWeb, 'colores')

  try {
    // const token = localStorage.getItem('token');

    const response = await fetch(`${EmpresaApI}/Empresas/UpdateEmpresasContacsInfo?empresaid=${empresaid}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',

        // Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify({
        empresa: {
          empresaid: params.infoEmpresa[0].empresaid,
          correo: params.infoEmpresa[0].email,
          direccion: params.infoEmpresa[0].direccion1,
          ciudad: params.infoEmpresa[0].ciudad,
          estado: params.infoEmpresa[0].estado,
          pais: params.infoEmpresa[0].pais,
          telefono: params.infoEmpresa[0].telefono,
          ImagUrl: params.infoEmpresa[0].ImagUrl,
          colorWeb: params.infoEmpresa[0].colorWeb,
          instagram: params.infoEmpresa[0].instagram,
          twitter: params.infoEmpresa[0].twitter,
          facebook: params.infoEmpresa[0].facebook,
          WhatsappLink: params.infoEmpresa[0].whatsappLink,
          direccionSoporte: params.infoEmpresa[0].direccionSoporte,
          telefono_soporte: params.infoEmpresa[0].telefono_soporte,
          email_soporte: params.infoEmpresa[0].email_soporte,
          pagina_soporte: params.infoEmpresa[0].pagina_soporte
        },

        principal: params.contactoprincipal[0],
        finanzas: params.contactopagos[0],
        administrador_sistema: params.contactoSistema[0]
      })
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

///Cambiar el logo de la web de la empresa

export const UpdateEmpresasLogo = async (params, empresaid) => {
  console.log(params.colorWeb, 'colores')

  try {
    // const token = localStorage.getItem('token');

    const response = await fetch(`${EmpresaApI}/Empresas/UpdateEmpresasContacsInfo?empresaid=${empresaid}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',

        // Authorization: `Bearer ${token.slice(1, -1)}`
      },
      body: JSON.stringify({
        empresa: {
          empresaid: params.infoEmpresa[0].empresaid,
          ImagUrl: params.infoEmpresa[0].ImagUrl,
          colorWeb: params.infoEmpresa[0].colorWeb
        },

        principal: params.contactoprincipal[0],
        finanzas: params.contactopagos[0],
        administrador_sistema: params.contactoSistema[0]
      })
    })

    return response.json()
  } catch (error) {
    throw new Error(error)
  }
}

// export const UpdateEmpresasEmpresaInfo = async params => {
//   console.log(params.colorWeb, 'colores')

//   try {
//     const response = await fetch(`${EmpresaApI}/Empresas/UpdateEmpresasContacsInfo`, {
//       method: 'POST',
//       headers: {
//         'Content-Type': 'application/json'
//       },
//       body: JSON.stringify({
//         empresa: {
//           empresaid: params.empresaid,
//           correo: params.email,
//           direccion: params.direccion1,
//           ciudad: params.ciudad,
//           estado: params.estado,
//           pais: params.pais,
//           telefono: params.direccion3,
//           colorWeb: params.colorWeb
//         },
//         principal: {}
//       })
//     })

//     return response.json()
//   } catch (error) {
//     throw new Error(error)
//   }
// }

// export const UpdateEmpresasContacsInfo = async params => {
//   console.log(params.colorWeb, 'colores')

//   try {
//     const response = await fetch(`${EmpresaApI}/Empresas/UpdateEmpresasContacsInfo`, {
//       method: 'POST',
//       headers: {
//         'Content-Type': 'application/json'
//       },
//       body: JSON.stringify({

//         principal: params.contactoprincipal[0],
//         finanzas: params.contactopagos[0],
//         administrador_sistema: params.contactoSistema[0]
//       })
//     })

//     return response.json()
//   } catch (error) {
//     throw new Error(error)
//   }
// }

// Update Banner URL
export const UpdateBannerUrl = async (empresaId, bannerUrl) => {
  try {
    // const token = localStorage.getItem('token');

    const response = await fetch(`${EmpresaApI}/Empresas/UpdateBannerUrl?empresaId=${empresaId}&bannerUrl=${encodeURIComponent(bannerUrl)}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',

        // Authorization: `Bearer ${token.slice(1, -1)}`
      }
    })

    if (!response.ok) {
      throw new Error(`Error HTTP: ${response.status}`)
    }

    const text = await response.text()
    
    return text || 'Banner URL actualizado correctamente.'
  } catch (error) {
    throw new Error(`Error al actualizar el banner URL: ${error.message}`)
  }
}

// Update Logo URL
export const UpdateLogoUrl = async (empresaId, logoUrl) => {
  try {
    // const token = localStorage.getItem('token');

    const response = await fetch(`${EmpresaApI}/Empresas/UpdateLogo?empresaId=${empresaId}&logoUrl=${encodeURIComponent(logoUrl)}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',

        // Authorization: `Bearer ${token.slice(1, -1)}`
      }
    })

    if (!response.ok) {
      throw new Error(`Error HTTP: ${response.status}`)
    }

    const text = await response.text()
    
    return text || 'Logo actualizado correctamente.'
  } catch (error) {
    throw new Error(`Error al actualizar el logo: ${error.message}`)
  }
}
