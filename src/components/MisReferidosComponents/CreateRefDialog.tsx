'use client'

import { Button, Dialog, DialogActions, DialogContent, DialogTitle, Grid, MenuItem, TextField} from '@mui/material'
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
    completado: 0,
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
              name="Nombre"
              type="string"
              placeholder="Nombre del Cliente"
              value={formData.nombre}
              onChange={handleChange}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Telefono"
              name="telefono"
              type="string"
              placeholder="Telefono del Cliente"
              value={formData.telefono}
              onChange={handleChange}
            />
          </Grid>

          {/* Monto y Descuento */}
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Correo"
              name="correo"
              type="string"
              value={formData.correo}
              onChange={handleChange}
            />
          </Grid>

          {/* Factura y Estatus */}
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="usuarioId"
              name="usuarioId"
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
          <Grid item xs={12} sm={6}>
            <TextField
                select
                fullWidth
                label="Completado"
                name="completado"
                value={formData.completado}
                onChange={handleChange}
                >
                <MenuItem value={1}>
                    {1 === formData.completado ? 'Sí' : 'Sí'}
                </MenuItem>
                <MenuItem value={0}>
                    {0 === formData.completado ? 'No' : 'No'}
                </MenuItem>
                </TextField>
          </Grid>

          {/* Notas */}

          <Grid item xs={12}>
            <TextField
              fullWidth
              label="codigo"
              name="codigo"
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