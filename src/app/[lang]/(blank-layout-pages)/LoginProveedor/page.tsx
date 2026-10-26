// Next Imports
import type { Metadata } from 'next'
import { redirect } from 'next/navigation'

// Server Action Imports
import { getServerMode } from '@core/utils/serverHelpers'
import LoginProveedor from '@/views/ClienteProveedor'

export const metadata: Metadata = {
  title: 'Login',
  description: 'Login to your account'
}

const LoginPage = () => {
  redirect('/login')

  // Vars
  const mode = getServerMode()

  return <LoginProveedor mode={mode} />
}

export default LoginPage
