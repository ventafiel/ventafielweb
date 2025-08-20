/* eslint-disable */
"use client"

// React Imports
import { useEffect, useState } from 'react'

// Next Imports
import type { SystemMode } from '@core/types'
import LoginForm from '@/components/auth/LoginForm'

// import { Alert, SvgIcon } from '@mui/material'

const LoginCliente = ({ mode }: { mode: SystemMode }) => {
  return <LoginForm mode={mode} initialType={'c'} options={[{ value: 'c', label: 'Cliente' }]} />
}

export default LoginCliente
