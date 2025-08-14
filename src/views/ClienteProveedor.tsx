/* eslint-disable */
"use client"

// React Imports
import { useEffect, useState } from 'react'

// Next Imports
import type { SystemMode } from '@core/types'
import { styled, useTheme } from '@mui/material/styles'
import LoginForm from '@/components/auth/LoginForm'

// import { Alert, SvgIcon } from '@mui/material'

// Styled Custom Components
const LoginIllustration = styled('img')(({ theme }) => ({
  zIndex: 2,
  width: '100%',
  height: '70%',
  objectFit: 'cover',
  margin: theme.spacing(-5)
}))

const MaskImg = styled('img')({
  blockSize: 'auto',
  maxBlockSize: 355,
  inlineSize: '100%',
  position: 'absolute',
  insetBlockEnd: 0,
  zIndex: -1
})

const LoginProveedor = ({ mode }: { mode: SystemMode }) => {
  return <LoginForm mode={mode} initialType={'p'} options={[{ value: 'p', label: 'Proveedor' }]} />
}

export default LoginProveedor
