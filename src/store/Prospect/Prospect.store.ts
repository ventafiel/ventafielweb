import { create } from 'zustand'

interface ProspectState {
  flag: boolean
  VerifyEmail: (email: string) => Promise<string>
}
export const UseProspect = create<ProspectState>(set => ({
  flag: false,
  VerifyEmail: async (email: string) => {
    // Implement your email verification logic here
    const response = await fetch(
      `https://crm-vendedores.api.tennosbusiness.com/api/CRM/GetProspectByEmail?email=${email}`,
      {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json'
        }
      }
    )

    set({ flag: true })

    if (!response.ok) {
      throw await response.json()
    }

    console.log(await response.json())

    return 'Email verified'
  }
}))
