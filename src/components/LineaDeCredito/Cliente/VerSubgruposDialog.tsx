'use client'

import React, { useEffect, useState } from 'react'
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import Grid from '@mui/material/Grid'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import CustomTextField from '@core/components/mui/TextField'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import Paper from '@mui/material/Paper'
import CircularProgress from '@mui/material/CircularProgress'
import Box from '@mui/material/Box'
import { VerSubgrupos } from '@/libs/CreditcLine/Cliente/Tarjeta'

interface SubgrupoData {
  clienteid: number
  areaid: number
  subareaid: number
  nombre: string
}

interface VerSubgruposDialogProps {
  open: boolean
  onClose: () => void
  grupoId: number | null
  grupoNombre: string
}

const VerSubgruposDialog: React.FC<VerSubgruposDialogProps> = ({
  open,
  onClose,
  grupoId,
  grupoNombre
}) => {
  const [subgrupos, setSubgrupos] = useState<SubgrupoData[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (open && grupoId) {
      fetchSubgrupos()
    }
  }, [open, grupoId])

  const fetchSubgrupos = async () => {
    if (!grupoId) return

    setLoading(true)
    setError(null)

    try {
      const valor = JSON.parse(localStorage.getItem('Values') || '{}')

      const response = await VerSubgrupos({
        clienteid: valor.clienteId,
        areaid: grupoId,
        subareaid: 0
      })

      if (Array.isArray(response)) {
        setSubgrupos(response)
      } else if (response.subgrupos && Array.isArray(response.subgrupos)) {
        setSubgrupos(response.subgrupos)
      } else {
        console.warn('La respuesta no contiene un array de subgrupos:', response)
        setSubgrupos([])
      }
    } catch (error) {
      console.error('Error al cargar subgrupos:', error)
      setError('Error al cargar los subgrupos')
      setSubgrupos([])
    } finally {
      setLoading(false)
    }
  }

  const handleClose = () => {
    setSubgrupos([])
    setError(null)
    onClose()
  }

  return (
    <Dialog open={open} onClose={handleClose} maxWidth='md' fullWidth>
      <DialogTitle>
        Sub-Grupo
        <IconButton
          onClick={handleClose}
          sx={{ position: 'absolute', right: 8, top: 8 }}
        >
          <i className='tabler-x' />
        </IconButton>
      </DialogTitle>
      <DialogContent>
        <Grid container spacing={3} sx={{ mt: 1 }}>
          <Grid item xs={12} sm={6}>
            <CustomTextField
              fullWidth
              disabled
              label='Código de grupo'
              value={grupoId?.toString() || ''}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <CustomTextField
              fullWidth
              disabled
              label='Nombre del grupo'
              value={grupoNombre}
            />
          </Grid>
          <Grid item xs={12}>
            <TableContainer component={Paper} variant='outlined'>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 'bold' }}>CÓDIGO</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>SUB-GRUPO</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={2} align='center'>
                        <Box py={3}>
                          <CircularProgress size={28} />
                        </Box>
                      </TableCell>
                    </TableRow>
                  ) : error ? (
                    <TableRow>
                      <TableCell colSpan={2} align='center'>
                        <Box py={3} color='error.main'>
                          {error}
                        </Box>
                      </TableCell>
                    </TableRow>
                  ) : subgrupos.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={2} align='center'>
                        No hay subgrupos disponibles
                      </TableCell>
                    </TableRow>
                  ) : (
                    subgrupos.map((subgrupo) => (
                      <TableRow key={subgrupo.subareaid}>
                        <TableCell>{subgrupo.subareaid}</TableCell>
                        <TableCell>{subgrupo.nombre}</TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 3 }}>
        <Button
          onClick={handleClose}
          variant='outlined'
          color='secondary'
          fullWidth
        >
          Salir
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default VerSubgruposDialog
