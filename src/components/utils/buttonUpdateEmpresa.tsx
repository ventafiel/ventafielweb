'use client'

// import React, { useEffect, useState } from 'react'

import classNames from 'classnames'
import { Button } from '@mui/material'

import { UpdateEmpresaConfiguracion } from '@/libs/FidelizacionApi/FidelizacionConfiguracionRequestApi'

type Props = {
  data: object[]
}

const UpdateEmpresa = async (params: any) => {
  console.log(params)
  params.empresaid = 8

  const response = await UpdateEmpresaConfiguracion(params)

  console.log(response)
}

const ButtonUpdateEmpresa = ({ data }: Props) => {
  return (
    <Button
      size='large'
      variant='contained'
      className={classNames('min-is-[850px]')}
      onClick={() => UpdateEmpresa(data)}
    >
      Grabar
    </Button>
  )
}

export default ButtonUpdateEmpresa
