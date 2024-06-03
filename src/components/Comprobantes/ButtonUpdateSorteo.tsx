'use client'

// import React, { useEffect, useState } from 'react'

import classNames from 'classnames'
import { Button } from '@mui/material'

import { UpdateParametroSorteos } from '@/libs/Sorteo/ParametrosRequest'


// Define el tipo para la estructura de cada objeto

const UpdateParametros = async (params: any) => {
  await UpdateParametroSorteos(params)
  location.reload();
}

const ButtonUpdateSorteo = ({ data }: any) => {
  return (
    <Button
      size='large'
      variant='contained'
      style={{backgroundColor: 'orangered'}}
      className={classNames('min-is-[850px]')}
      onClick={() => UpdateParametros(data)}
    >
      Grabar
    </Button>
  )
}

export default ButtonUpdateSorteo
