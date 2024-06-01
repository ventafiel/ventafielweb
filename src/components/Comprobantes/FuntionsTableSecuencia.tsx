import CardContent from '@mui/material/CardContent'
import Button from '@mui/material/Button'
import { useState } from 'react'
import DialogCreateNCF from './DialogCreateNCF'

const FunctionSecuencias = () => {
  const [openCreate, setOpenCreate] = useState<boolean>(false)

  const handleClickOpen = () => {
    setOpenCreate(true)
  }

  const handleClose = () => {
    setOpenCreate(false)
  }

  return (
    <>
      <DialogCreateNCF open={openCreate} onClose={handleClose} />

      <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row space-x-10'>
        <Button variant='contained' className='is-full sm:is-auto' onClick={handleClickOpen}>
          Crear NCF
        </Button>
        <Button variant='contained' className='is-full sm:is-auto'>
          Modificar NCF
        </Button>
        <Button variant='contained' className='is-full sm:is-auto'>
          Activar Nuevo Generacion
        </Button>
        <Button variant='contained' className='is-full sm:is-auto'>
          Activar NCF Electronico
        </Button>
        <Button variant='contained' className='is-full sm:is-auto'>
          Subir Certificado Digital
        </Button>
      </CardContent>
    </>
  )
}

export default FunctionSecuencias
