'use client'

import { EmpresaApI } from '../ApiConfi'

export const GetUserList = async params => {
    try {
      const response = await fetch(`${EmpresaApI}/Users/GetUsers?EmpresaID=${params}`, {
        method: 'GET'
      })
  
      return response.json()
    } catch (error) {
      throw new Error(error)
    }
  }

  export const GetUser = async params => {
    try {
      const response = await fetch(`${EmpresaApI}/Users/GetUser?usuarioid=${params}`, {
        method: 'GET'
      })
  
      return response.json()
    } catch (error) {
      throw new Error(error)
    }
  }


  export const GetRolesList = async params => {
    try {
      const response = await fetch(`${EmpresaApI}/Roles/GetRoles?EmpresaID=${params}`, {
        method: 'GET'
      })
  
      return response.json()
    } catch (error) {
      throw new Error(error)
    }
  }

  export const GetRol = async params => {
    try {
      const response = await fetch(`${EmpresaApI}/Roles/GetRol?EmpresaID=${params.empresaId}&RolID=${params.RolId}`, {
        method: 'GET'
      })
  
      return response.json()
    } catch (error) {
      throw new Error(error)
    }
  }


  export const GetProducts = async params => {
    try {
      const response = await fetch(`${EmpresaApI}/Roles/GetProductos?tipo=p&RolID=${params.RolId}&EmpresaID=${params.empresaId}`, {
        method: 'GET'
      })
  
      return response.json()
    } catch (error) {
      throw new Error(error)
    }
  }

  export const GetModulos = async params => {
    try {
      const response = await fetch(`${EmpresaApI}/Roles/GetModulos?tipo=p&ProductoID=${params.productoId}&Rolid=${params.RolId}&EmpresaID=${params.empresaId}`, {
        method: 'GET'
      })
  
      return response.json()
    } catch (error) {
      throw new Error(error)
    }
  }
  
  export const GetAcciones = async params => {
    try {
      const response = await fetch(`${EmpresaApI}/Roles/GetPermisos?tipo=p&ProductoID=${params.productoId}&Modulo=${params.ModuloId}&Rolid=${params.RolId}&EmpresaID=${params.empresaId}`, {
        method: 'GET'
      })
  
      return response.json()
    } catch (error) {
      throw new Error(error)
    }
  }

  export const UpdateProducts = async params => {
    try {
      await fetch(`${EmpresaApI}/Roles/UpdateProductos?empresaid=${params.empresaId}&moduloid=${params.ModuloId}
        &RolID=${params.RolId}&ProductoID=${params.productoId}&PermisoID=${params.PermisoID}&Value=${params.Value}`, {
        method: 'PUT'
      })
  
    } catch (error) {
      throw new Error(error)
    }
  }

  export const NewRol = async params => {
    try {
      await fetch(`${EmpresaApI}/Roles/CreateNewRol?nombre=${params.nombre}&empresaid=${params.empresaid}
        &clienteid=${params.clienteid}`, {
        method: 'POST'
      })
  
    } catch (error) {
      throw new Error(error)
    }
  }

  export const UpdateRol = async params => {
    try {
      await fetch(`${EmpresaApI}/Roles/UpdateRol?nombre=${params.nombre}&empresaid=${params.empresaid}
        &clienteid=${params.clienteid}&rolid=${params.rolid}`, {
        method: 'PUT'
      })
  
    } catch (error) {
      throw new Error(error)
    }
  }

  export const DeleteRol = async params => {
    try {
      await fetch(`${EmpresaApI}/Roles/DeleteRol?empresaid=${params.empresaId}&clienteid=0&rolid=${params.rolid}`, {
        method: 'DELETE'
      })
  
    } catch (error) {
      throw new Error(error)
    }
  }

  export const AsignarRolUsuario = async params => {
    try {
      await fetch(`${EmpresaApI}/Users/AsignarRol?usuarioid=${params.usuarioid}&empresaid=${params.empresaid}&clienteid=${params.clienteid}&rolid=${params.rolid}`, {
        method: 'PUT'
      })
  
    } catch (error) {
      throw new Error(error)
    }
  }

  export const CreateUsuario = async params => {
    try {
      await fetch(`${EmpresaApI}/Users/CreateUser?usuarioid=${params.usuarioid}&empresaid=${params.empresaid}
        &nombre=${params.nombre}&correo=${params.correo}&password=${params.password}&rol=${params.rol}
        &tipo=${params.tipo}&hereda=${params.hereda}&admin=${params.admin}`, {
        method: 'POST'
      })
  
    } catch (error) {
      throw new Error(error)
    }
  }

  export const DeleteUsuario = async params => {
    try {
      await fetch(`${EmpresaApI}/Users/DeleteUser?usuarioid=${params.usuarioid}&empresaid=${params.empresaid}`, {
        method: 'DELETE'
      })
  
    } catch (error) {
      throw new Error(error)
    }
  }

  export const UpdateUsuario = async params => {
    try {
      await fetch(`${EmpresaApI}/Users/UpdateUser?nombre=${params.nombre}&correo=${params.correo}&usuarioid=${params.usuarioid}`, {
        method: 'PUT'
      })
  
    } catch (error) {
      throw new Error(error)
    }
  }
  
  
