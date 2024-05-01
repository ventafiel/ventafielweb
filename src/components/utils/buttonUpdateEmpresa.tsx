'use client'
import classNames from 'classnames';
import { Alert, AlertTitle, Button, AlertTitle } from '@mui/material'
import { UpdateEmpresaConfiguracion, GetConfiguracionEmpresa } from '@/libs/FidelizacionApi/FidelizacionConfiguracionRequestApi'
import React, { useEffect, useState } from 'react';

type Props = {
    data: object[]
  }

  const UpdateEmpresa = async (params) => {
    console.log(params)
    params.empresaid = 8
    const response = await UpdateEmpresaConfiguracion(params);
    if(response){
      console.log(response)
      document.getElementById("ma").innerHTML="<Alert severity='success'><AlertTitle></AlertTitle></Alert>";
    }
  }

const ButtonUpdateEmpresa = ({ data }: Props) => {


    return (
      <div id='ma'>

      </div>

// {isAlertVisible && (
//   <Alert icon={false} className='bg-[var(--mui-palette-primary-lightOpacity)]'>
//     <Typography variant='body2' color='primary'>
//       Email: <span className='font-medium'>admin@vuexy.com</span> / Pass:{' '}
//       <span className='font-medium'>admin</span>
//     </Typography>
//   </Alert>
// )}

      <div>
        <Button
          size='large'
          variant='contained'
          className={classNames('min-is-[850px]')}
          onClick={()=> UpdateEmpresa(data)}
          >
          Grabar
        </Button>
      </div>
       
    )
  }
  
export default ButtonUpdateEmpresa
  
