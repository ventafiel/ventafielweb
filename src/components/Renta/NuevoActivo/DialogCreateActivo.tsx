import React, { useState, useEffect } from 'react';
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
import { CreateOrder, UpdateOrder } from '@/libs/Renta/ordenes';

const Values = JSON.parse(localStorage.getItem('Values') || '{}');

interface Props {
  open: boolean;
  onClose: () => void;
  Refrescardata: () => void;
  onSuccess?: (message: string) => void;
  onError?: (message: string) => void;
  editData?: ActivoCreateRequest | null;
  isEditing?: boolean;
}

type ActivoCreateRequest = {
  id?: number;
  activoId: number;
  clienteId: number;
  empresaId: number;
  fecha: string;
  monto: number;
  descuento: number;
  desde: string;
  hasta: string;
  factura: string;
  status: number;
  notes: string;
};

const DialogCreateActivo: React.FC<Props> = ({
  open,
  onClose,
  Refrescardata,
  onSuccess,
  onError,
  editData = null,
  isEditing = false
}) => {
  const getInitialFormData = () => {
    if (editData) {
      return {
        ...editData,
        desde: editData.desde ? editData.desde.split('T')[0] : new Date().toISOString().split('T')[0],
        hasta: editData.hasta ? editData.hasta.split('T')[0] : new Date().toISOString().split('T')[0],
      };
    }

    return {
      activoId: 146,
      clienteId: Values.clienteId,
      empresaId: Values.empresaId,
      fecha: new Date().toISOString(),
      monto: 0,
      descuento: 0,
      desde: new Date().toISOString().split('T')[0],
      hasta: new Date().toISOString().split('T')[0],
      factura: '',
      status: 1,
      notes: '',
    };
  };

  const [formData, setFormData] = useState<ActivoCreateRequest>(getInitialFormData());

  const valor = JSON.parse(localStorage.getItem('Values')!)

  // Actualizar formData cuando editData cambie
  useEffect(() => {
    if (editData) {
      setFormData({
        ...editData,
        desde: editData.desde ? editData.desde.split('T')[0] : new Date().toISOString().split('T')[0],
        hasta: editData.hasta ? editData.hasta.split('T')[0] : new Date().toISOString().split('T')[0],
      });
    } else {
      setFormData({
        activoId: 146,  // numero de prueba
        clienteId: Values.clienteId,
        empresaId: Values.empresaId,
        fecha: new Date().toISOString(),
        monto: 0,
        descuento: 0,
        desde: new Date().toISOString().split('T')[0],
        hasta: new Date().toISOString().split('T')[0],
        factura: '',
        status: 1,
        notes: '',
      });
    }
  }, [editData, isEditing]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    const numericFields = new Set(['activoId', 'clienteId', 'empresaId', 'monto', 'descuento', 'status']);

    setFormData(prev => ({
      ...prev,
      [name]: numericFields.has(name) ? (value === '' ? 0 : Number(value)) : value
    }));
  };

  const handleSave = async () => {
    try {
      if (isEditing && formData.id) {

        const { id, ...dataToUpdate } = formData;

        await UpdateOrder(id, { ...dataToUpdate, usuarioid: valor.usuarioid });
        onSuccess?.('Orden actualizada exitosamente');
      } else {

        await CreateOrder(formData);
        onSuccess?.('Orden creada exitosamente');
      }

      Refrescardata();
      onClose();
    } catch (error) {
      console.error('Error al guardar:', error);
      onError?.(isEditing ? 'Error al actualizar la orden' : 'Error al crear la orden');
    }
  };

  const handleClose = () => {

    if (!isEditing) {
      setFormData(getInitialFormData());
    }

    onClose();
  };

  return (
    <Dialog open={open} onClose={handleClose} fullWidth maxWidth="sm">
      <DialogTitle>{isEditing ? 'Editar Activo' : 'Crear Activo'}</DialogTitle>
      <DialogContent>
        <Grid container spacing={2} mt={1}>

          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Activo ID"
              name="activoId"
              type="number"
              value={formData.activoId}
              onChange={handleChange}
                disabled={isEditing}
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
              <MenuItem value={1}>RESERVADA</MenuItem>
              <MenuItem value={2}>PENDIENTE</MenuItem>
              <MenuItem value={3}>PROCESO</MenuItem>
              <MenuItem value={4}>CANCELADA</MenuItem>
              <MenuItem value={5}>TERMINADA</MenuItem>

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
        <Button onClick={handleClose}>Cancelar</Button>
        <Button onClick={handleSave} variant="contained" color="primary">
          {isEditing ? 'Actualizar' : 'Guardar'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default DialogCreateActivo;
