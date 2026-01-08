'use client'

// React Imports
import { useState, useEffect } from 'react'

// MUI Imports
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import Button from '@mui/material/Button'
import FormControl from '@mui/material/FormControl'
import InputLabel from '@mui/material/InputLabel'
import Select from '@mui/material/Select'
import MenuItem from '@mui/material/MenuItem'
import IconButton from '@mui/material/IconButton'
import Typography from '@mui/material/Typography'
import CircularProgress from '@mui/material/CircularProgress'

// API Imports
import { GetRenglonesTiendas, InsertRenglonesEmpresaTienda } from '@/libs/CRMApi/AppsRequests'

// Third-party Imports
import Swal from 'sweetalert2'

type RenglonType = {
  renglonId: number
  empresaid: number
  nombreRenglon: string
}

type DialogAgregarRenglonProps = {
  open: boolean
  onClose: () => void
  tiendaData: {
    id?: number
    cliente_tiendaID?: number
    nombre?: string
    empresaid?: number
  } | null
  onSuccess?: () => void
}

const DialogAgregarRenglon = ({ open, onClose, tiendaData, onSuccess }: DialogAgregarRenglonProps) => {
  const [renglones, setRenglones] = useState<RenglonType[]>([])
  const [selectedRenglon, setSelectedRenglon] = useState<number | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [isLoadingRenglones, setIsLoadingRenglones] = useState(false)

  // Cargar renglones cuando se abre el dialog
  useEffect(() => {
    if (open) {
      loadRenglones()
      setSelectedRenglon(null)
    }
  }, [open])

  const loadRenglones = async () => {
    setIsLoadingRenglones(true)

    try {
      // Obtener empresaid del localStorage (del marketplace principal)
      const valuesString = localStorage.getItem('Values')
      
      if (valuesString) {
        const valores = JSON.parse(valuesString)
        const empresaid = valores.empresaId

        if (empresaid) {
          const result = await GetRenglonesTiendas(empresaid)
          
          setRenglones(result || [])
        }
      }
    } catch (error) {
      console.error('Error al cargar renglones:', error)
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'No se pudieron cargar los renglones disponibles'
      })
    } finally {
      setIsLoadingRenglones(false)
    }
  }

  const handleSubmit = async () => {
    if (!selectedRenglon) {
      Swal.fire({
        icon: 'warning',
        title: 'Atención',
        text: 'Por favor selecciona un renglón'
      })
      
      return
    }

    const clienteTiendaId = tiendaData?.cliente_tiendaID || tiendaData?.id

    if (!clienteTiendaId) {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'No se encontró el ID de la tienda'
      })
      
      return
    }

    setIsLoading(true)

    try {
      await InsertRenglonesEmpresaTienda({
        renglonId: selectedRenglon,
        cliente_tiendaID: clienteTiendaId
      })

      Swal.fire({
        icon: 'success',
        title: 'Éxito',
        text: 'Renglón agregado exitosamente a la tienda'
      })

      if (onSuccess) {
        onSuccess()
      }

      handleClose()
    } catch (error: any) {
      console.error('Error al agregar renglón:', error)
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: error.message || 'No se pudo agregar el renglón a la tienda'
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleClose = () => {
    if (!isLoading) {
      setSelectedRenglon(null)
      onClose()
    }
  }

  return (
    <Dialog 
      open={open} 
      onClose={handleClose}
      maxWidth="sm"
      fullWidth
    >
      <DialogTitle>
        <div className='flex items-center justify-between'>
          <Typography variant='h5'>
            Agregar Renglón a {tiendaData?.nombre || 'Tienda'}
          </Typography>
          <IconButton onClick={handleClose} disabled={isLoading}>
            <i className='tabler-x' />
          </IconButton>
        </div>
      </DialogTitle>
      
      <DialogContent>
        <div className='flex flex-col gap-5 mt-4'>
          <FormControl fullWidth>
            <InputLabel>Seleccionar Renglón</InputLabel>
            <Select
              value={selectedRenglon}
              label='Seleccionar Renglón'
              onChange={(e) => setSelectedRenglon(e.target.value as number | null)}
              disabled={isLoadingRenglones || isLoading}
            >
              {isLoadingRenglones ? (
                <MenuItem disabled>
                  <CircularProgress size={20} sx={{ mr: 2 }} />
                  Cargando renglones...
                </MenuItem>
              ) : renglones.length === 0 ? (
                <MenuItem disabled>
                  No hay renglones disponibles
                </MenuItem>
              ) : (
                renglones.map((renglon) => (
                  <MenuItem key={renglon.renglonId} value={renglon.renglonId}>
                    {renglon.nombreRenglon}
                  </MenuItem>
                ))
              )}
            </Select>
          </FormControl>

          {tiendaData && (
            <div className='bg-gray-100 p-4 rounded'>
              <Typography variant='body2' color='text.secondary'>
                <strong>Tienda seleccionada:</strong> {tiendaData.nombre}
              </Typography>
              <Typography variant='body2' color='text.secondary'>
                <strong>ID:</strong> {tiendaData.cliente_tiendaID || tiendaData.id}
              </Typography>
            </div>
          )}
        </div>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 3 }}>
        <Button 
          onClick={handleClose} 
          variant='outlined' 
          color='secondary'
          disabled={isLoading}
        >
          Cancelar
        </Button>
        <Button 
          onClick={handleSubmit} 
          variant='contained' 
          color='primary'
          disabled={isLoading || isLoadingRenglones || !selectedRenglon}
          startIcon={isLoading ? <CircularProgress size={20} /> : <i className='tabler-check' />}
        >
          {isLoading ? 'Agregando...' : 'Agregar Renglón'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default DialogAgregarRenglon
