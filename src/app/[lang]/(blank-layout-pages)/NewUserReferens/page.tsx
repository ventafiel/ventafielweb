// Next Imports
import type { Metadata } from 'next'

// Component Imports
import User from '@views/NewUsers'


export const metadata: Metadata = {
  title: 'Register New User',
  description: 'Create to your account'
}

const LoginPage = () => {
  // Vars

  return <User />
}

export default LoginPage
