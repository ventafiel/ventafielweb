'use client'

import React from 'react'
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

interface SubgrupoData {
  subgrupoid: number
  nombre: string
}

interface VerSubgruposDialogProps {
  open: boolean
  onClose: () => void
  grupoId: number | null
  grupoNombre: string
  subgrupos: SubgrupoData[]
}

const VerSubgruposDialog: React.FC<VerSubgruposDialogProps> = ({
  open,
  onClose,
  grupoId,
  grupoNombre,
  subgrupos
}) => {
  return (
    <Dialog open={open} onClose={onClose} maxWidth='md' fullWidth>
      <DialogTitle>
        Sub-Grupo
        <IconButton
          onClick={onClose}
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
                  {subgrupos.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={2} align='center'>
                        No hay subgrupos disponibles
                      </TableCell>
                    </TableRow>
                  ) : (
                    subgrupos.map((subgrupo) => (
                      <TableRow key={subgrupo.subgrupoid}>
                        <TableCell>{subgrupo.subgrupoid}</TableCell>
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
          onClick={onClose}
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
