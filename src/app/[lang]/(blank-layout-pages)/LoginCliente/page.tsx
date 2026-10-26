// Next Imports
import type { Metadata } from 'next'
import { redirect } from 'next/navigation'

// Server Action Imports
import { getServerMode } from '@core/utils/serverHelpers'
import LoginCliente from '@/views/ClienteLogin'

export const metadata: Metadata = {
  title: 'Login',
  description: 'Login to your account'
}

const LoginPage = () => {
  redirect('/login')

  // Vars
  const mode = getServerMode()

  return <LoginCliente mode={mode} />
}

export default LoginPage
