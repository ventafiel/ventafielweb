import { create } from 'zustand'

interface LoginState {
  user: {} | null
  error: string | null
  loading: boolean
  isVendor: boolean
  setUser: (user: {}) => void
  setMessage: (message: string) => void
  ValidateStatus: (email: string) => Promise<string>
  CheckVendorRole: (email: string) => void
  VerifyEmial: (email: string) => Promise<string>
}

export const UseLogin = create<LoginState>(set => ({
  user: null,
  error: null,
  loading: false,
  isVendor: false,
  setUser: user => set({ user }),
  setMessage: message => set({ error: message }),
  VerifyEmial: async email => {
    const response = await fetch(
      `https://crm-vendedores.api.tennosbusiness.com/api/CRM/Vendedores/IsVendor?email=${email}`,
      {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json' // Specify JSON content type
        }
      }
    )

    if (response.ok) {
      const responseData = await response.json()

      return responseData
    }

    return ''
  },
  ValidateStatus: async email => {
    if (email === '') {
      set({ error: 'Email is required' })

      return 'NA'
    } else {
      set({ error: null })

      const response = await fetch(
        `https://crm-vendedores.api.tennosbusiness.com/api/CRM/Vendedores/IsActive?email=${email}`,
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json' // Specify JSON content type
          }
        }
      )

      if (response.ok) {
        const responseData = await response.json()

        if (responseData !== 'Activo') {
          set({ error: 'Usuario Inactivo, por favor contacte a su supervisor' })
        }

        return responseData
      } else {
        return 'NA'
      }
    }
  },
  CheckVendorRole: async email => {
    if (email === '') {
      //set({ error: 'Email is required' })
      return
    } else {
      set({ error: null })

      const response = await fetch(
        `https://crm-vendedores.api.tennosbusiness.com/api/CRM/Vendedores/IsVendor?email=${email}`,
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json' // Specify JSON content type
          }
        }
      )

      if (response.ok) {
        const responseData = await response.json()

        set({ isVendor: responseData === 'Vendor' })
      }
    }
  }
}))
