'use client'

import { Button, Dialog, DialogActions, DialogContent, DialogTitle, Grid, TextField} from '@mui/material'
import { useState } from 'react'
import type {ReferidoFormData}  from '@/types/apps/MisReferidosType/MisReferidosType'
import { CreateReferido } from '@/libs/MisReferidosApi/ReferidosRequest'


interface Props {
  open: boolean;
  onClose: () => void;
  Refrescardata: () => void;
  usuarioId: number;
  empresaid: number;
}

export const DialogCrearReferido: React.FC<Props> = ({ open, onClose, Refrescardata, usuarioId, empresaid }) => {



  const [formData, setFormData] = useState<ReferidoFormData>({
    nombre: '',
    telefono: '',
    correo: '',
    completado: false,
    usuarioId,
    empresaid,
    codigo: ''
  })

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target

    setFormData(prev => ({ ...prev, [name]: value }))
  }

  
 const handleSave = async () => {
    try {
      await CreateReferido(formData); 
      Refrescardata();              
    } catch (error) {
      console.error('Error al guardar:', error);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>Crear Activo</DialogTitle>
      <DialogContent>
        <Grid container spacing={2} mt={1}>
          {/* Cliente ID y Activo ID */}
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Cliente ID"
              name="clienteId"
              type="number"
              value={formData.nombre}
              onChange={handleChange}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Activo ID"
              name="activoId"
              type="number"
              value={formData.telefono}
              onChange={handleChange}
            />
          </Grid>

          {/* Monto y Descuento */}
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Monto"
              name="monto"
              type="number"
              value={formData.correo}
              onChange={handleChange}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Descuento"
              name="descuento"
              type="number"
              value={formData.completado}
              onChange={handleChange}
            />
          </Grid>

          {/* Factura y Estatus */}
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Factura"
              name="factura"
              value={formData.usuarioId}
              onChange={handleChange}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Empresa ID"
              name="factura"
              value={formData.empresaid}
              onChange={handleChange}
            />
          </Grid>
          {/* <Grid item xs={12} sm={6}>
            <TextField
              select
              fullWidth
              label="Estatus"
              name="status"
              value={formData.empresaid}
              onChange={handleChange}
            >
              <MenuItem value="PENDIENTE">PENDIENTE</MenuItem>
              <MenuItem value="RESERVADA">RESERVADA</MenuItem>
            </TextField>
          </Grid> */}

          {/* Notas */}

          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Notas"
              name="notes"
              multiline
              rows={4}
              value={formData.codigo}
              onChange={handleChange}
            />
          </Grid>
        </Grid>
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose}>Cancelar</Button>
        <Button onClick={handleSave} variant="contained" color="primary">
          Guardar
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default DialogCrearReferido