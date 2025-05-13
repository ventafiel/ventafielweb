import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Grid,
  MenuItem
} from '@mui/material';
import { CreateOrder } from '@/libs/Renta/ordenes';

const Values = JSON.parse(localStorage.getItem('Values') || '{}');

interface Props {
  open: boolean;
  onClose: () => void;
  Refrescardata: () => void;
}

type ActivoCreateRequest = {
  activoId: number;
  clienteId: number;
  empresaId: number;
  fecha: string; // formato ISO
  monto: number;
  descuento: number;
  desde: string;
  hasta: string;
  factura: string;
  status: string;
  notes: string;
};

const DialogCreateActivo: React.FC<Props> = ({ open, onClose, Refrescardata }) => {
  const [formData, setFormData] = useState<ActivoCreateRequest>({
    activoId: 146,  // numero de prueba
    clienteId: 43, // numero de prueba
    empresaId: Values.empresaId,
    fecha: new Date().toISOString(),
    monto: 0,
    descuento: 0,
    desde: new Date().toISOString().split('T')[0],
    hasta: new Date().toISOString().split('T')[0],
    factura: '',
    status: '',
    notes: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;

    setFormData(prev => ({
      ...prev,
      [name]: name === 'monto' || name === 'descuento' ? Number(value) : value
    }));
  };

  const handleSave = async () => {
    try {
      await CreateOrder(formData); 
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
              value={formData.clienteId}
              onChange={handleChange}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Activo ID"
              name="activoId"
              type="number"
              value={formData.activoId}
              onChange={handleChange}
            />
          </Grid>

          {/* Desde y Hasta */}
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Desde"
              name="desde"
              type="date"
              value={formData.desde}
              onChange={handleChange}
              InputLabelProps={{ shrink: true }}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Hasta"
              name="hasta"
              type="date"
              value={formData.hasta}
              onChange={handleChange}
              InputLabelProps={{ shrink: true }}
            />
          </Grid>

          {/* Monto y Descuento */}
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Monto"
              name="monto"
              type="number"
              value={formData.monto}
              onChange={handleChange}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Descuento"
              name="descuento"
              type="number"
              value={formData.descuento}
              onChange={handleChange}
            />
          </Grid>

          {/* Factura y Estatus */}
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Factura"
              name="factura"
              value={formData.factura}
              onChange={handleChange}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              select
              fullWidth
              label="Estatus"
              name="status"
              value={formData.status}
              onChange={handleChange}
            >
              <MenuItem value="PENDIENTE">PENDIENTE</MenuItem>
              <MenuItem value="RESERVADA">RESERVADA</MenuItem>
            </TextField>
          </Grid>

          {/* Notas */}
          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Notas"
              name="notes"
              multiline
              rows={4}
              value={formData.notes}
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
  );
};

export default DialogCreateActivo;
