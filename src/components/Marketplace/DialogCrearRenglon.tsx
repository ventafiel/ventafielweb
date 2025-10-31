'use client'

import { useState } from 'react'

// MUI Imports
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import Button from '@mui/material/Button'
import TextField from '@mui/material/TextField'
import CircularProgress from '@mui/material/CircularProgress'

// API Imports
import { CreateRenglonTienda } from '@/libs/CRMApi/AppsRequests'

// Third-party Imports
import Swal from 'sweetalert2'

type DialogCrearRenglonProps = {
  open: boolean
  onClose: () => void
  empresaid: number
  onSuccess?: () => void
}

const DialogCrearRenglon = ({ open, onClose, empresaid, onSuccess }: DialogCrearRenglonProps) => {
  const [nombreRenglon, setNombreRenglon] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async () => {
    if (!nombreRenglon || nombreRenglon.trim() === '') {
      Swal.fire({
        icon: 'warning',
        title: 'Campo requerido',
        text: 'Por favor ingrese el nombre del renglón'
      })
      
      return
    }

    if (empresaid <= 0) {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'No se pudo obtener el ID de la empresa'
      })
      
      return
    }

    setIsLoading(true)

    try {
      const result = await CreateRenglonTienda({
        empresaid: empresaid,
        NombreRenglon: nombreRenglon.trim()
      })

      if (result.success) {
        Swal.fire({
          icon: 'success',
          title: 'Renglón creado',
          text: result.message || 'El renglón se creó exitosamente',
          timer: 2000,
          showConfirmButton: false
        })

        setNombreRenglon('')
        onClose()
        
        if (onSuccess) {
          onSuccess()
        }
      } else {
        throw new Error(result.message || 'Error al crear el renglón')
      }
    } catch (error: any) {
      console.error('Error al crear renglón:', error)
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: error.message || 'Ocurrió un error al crear el renglón'
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleClose = () => {
    if (!isLoading) {
      setNombreRenglon('')
      onClose()
    }
  }

  return (
    <Dialog open={open} onClose={handleClose} maxWidth='sm' fullWidth>
      <DialogTitle>Crear Nuevo Renglón</DialogTitle>
      <DialogContent>
        <div className='flex flex-col gap-4 pt-4'>
          <TextField
            fullWidth
            label='Nombre del Renglón'
            placeholder='Ingrese el nombre del renglón'
            value={nombreRenglon}
            onChange={e => setNombreRenglon(e.target.value)}
            disabled={isLoading}
            autoFocus
            onKeyPress={e => {
              if (e.key === 'Enter' && !isLoading) {
                handleSubmit()
              }
            }}
          />
        </div>
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose} disabled={isLoading} color='secondary'>
          Cancelar
        </Button>
        <Button onClick={handleSubmit} disabled={isLoading} variant='contained' color='primary'>
          {isLoading ? <CircularProgress size={20} /> : 'Crear Renglón'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default DialogCrearRenglon
