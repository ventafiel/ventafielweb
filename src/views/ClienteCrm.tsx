/* eslint-disable */
"use client"

// React Imports
import { useEffect, useState } from 'react'

// Next Imports
import type { SystemMode } from '@core/types'
import LoginForm from '@/components/auth/LoginForm'

// import { Alert, SvgIcon } from '@mui/material'

const LoginCrm = ({ mode }: { mode: SystemMode }) => {
  return <LoginForm mode={mode} initialType={'v'} options={[{ value: 'v', label: 'Vendedor' }]} />
}

export default LoginCrm
