'use client'

import { useState, useEffect } from 'react'

// MUI Imports
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import Button from '@mui/material/Button'
import TextField from '@mui/material/TextField'
import CircularProgress from '@mui/material/CircularProgress'

// API Imports
import { CreateRenglonTienda, UpdateRenglonTienda } from '@/libs/CRMApi/AppsRequests'

// Third-party Imports
import Swal from 'sweetalert2'

type RenglonType = {
  renglonId: number
  empresaid: number
  nombreRenglon: string
}

type DialogCrearRenglonProps = {
  open: boolean
  onClose: () => void
  empresaid: number
  renglonEditando?: RenglonType | null
  onSuccess?: () => void
}

const DialogCrearRenglon = ({ open, onClose, empresaid, renglonEditando, onSuccess }: DialogCrearRenglonProps) => {
  const [nombreRenglon, setNombreRenglon] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    if (open) {
      if (renglonEditando) {
        setNombreRenglon(renglonEditando.nombreRenglon)
      } else {
        setNombreRenglon('')
      }
    }
  }, [open, renglonEditando])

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
      if (renglonEditando) {
        // Actualizar renglón existente
        await UpdateRenglonTienda({
          renglonId: renglonEditando.renglonId,
          empresaid: empresaid,
          nombreRenglon: nombreRenglon.trim()
        })
      } else {
        // Crear nuevo renglón
        await CreateRenglonTienda({
          empresaid: empresaid,
          NombreRenglon: nombreRenglon.trim()
        })
      }

      Swal.fire({
        icon: 'success',
        title: renglonEditando ? 'Renglón actualizado' : 'Renglón creado',
        text: renglonEditando ? 'El renglón se actualizó exitosamente' : 'El renglón se creó exitosamente',
        timer: 2000,
        showConfirmButton: false
      })

      setNombreRenglon('')
      onClose()

      if (onSuccess) {
        onSuccess()
      }
    } catch (error: any) {
      console.error('Error al procesar renglón:', error)
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: error.message || (renglonEditando ? 'Ocurrió un error al actualizar el renglón' : 'Ocurrió un error al crear el renglón')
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
      <DialogTitle>{renglonEditando ? 'Editar Renglón' : 'Crear Nuevo Renglón'}</DialogTitle>
      <DialogContent>
        <div className='flex flex-col gap-4 pt-2'>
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
          {isLoading ? <CircularProgress size={20} /> : (renglonEditando ? 'Actualizar Renglón' : 'Crear Renglón')}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default DialogCrearRenglon
