import React, { useState } from 'react';
import {
  Button,
  Grid,
  Card,
  CardHeader,
  CardContent,
  InputLabel,
  Switch,
  TextField,
  MenuItem,
  Typography,
  Box,
  IconButton,
  Container,
  Checkbox
} from '@mui/material';
import CustomTextField from '@/@core/components/mui/TextField';
import { useRouter } from 'next/navigation';
import UploadIcon from '@mui/icons-material/CloudUpload';
import CloseIcon from '@mui/icons-material/Close';

interface CreateReferidoFormProps {
  onSubmit?: (data: any) => void;
  onBack?: () => void;
}

interface TicketType {
  nombre: string;
  precio: number;
  cantidad: number;
}

const initialState = {
  Titulo: '',
  codigoDeBarra: '',
  descripcion: '',
  categoria: '',
  estado: 'Activo',
  cobrarImpuestos: true,
  enStock: true,
  latitud: '',
  longitud: '',
  fechaInicio: '',
  fechaFin: '',
  imagen: null as File | null,
  tickets: [
    { nombre: '', precio: 0, cantidad: 0 },
    
  ] as TicketType[]
};

const categorias = [
  { value: 'Categoria 1', label: 'Categoria 1' },
  { value: 'Categoria 2', label: 'Categoria 2' },
];

const estados = [
  { value: 'Activo', label: 'Activo' },
  { value: 'Inactivo', label: 'Inactivo' },
];

export const CreateEventForm: React.FC<CreateReferidoFormProps> = ({ onSubmit, onBack }) => {
  const [form, setForm] = useState(initialState);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const router = useRouter();
  const handleOnSubmit = onSubmit ?? (() => {});

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;

    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handleSwitch = (name: string) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm(prev => ({ ...prev, [name]: e.target.checked }));
  };

  const handleImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];

    if (file) {
      setForm(prev => ({ ...prev, imagen: file }));

      const reader = new FileReader();

      reader.onload = () => setImagePreview(reader.result as string);

      reader.readAsDataURL(file);
    }
  };

  const handleTicketChange = (index: number, field: keyof TicketType, value: string | number) => {
    const updatedTickets = [...form.tickets];

    updatedTickets[index] = { ...updatedTickets[index], [field]: value };

    setForm(prev => ({ ...prev, tickets: updatedTickets }));
  };

  const addTicketType = () => {
    setForm(prev => ({
      ...prev,
      tickets: [...prev.tickets, { nombre: '', precio: 0, cantidad: 0 }]
    }));
  };

  const removeTicketType = (index: number) => {
    setForm(prev => ({
      ...prev,
      tickets: prev.tickets.filter((_, i) => i !== index)
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleOnSubmit(form);

    //Logica submit
    // Usar la ruta correcta
    router.push('/es/(dashboard)/eventos');
  };

  const handleCancel = () => {
    if (onBack) {
      onBack();
    }
  };

  return (
    <Container maxWidth="lg" sx={{ mt: 4 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Typography variant="h4">Añadir Nuevo Evento o Curso</Typography>
        <Box>
          <Button
            variant="contained"
                onClick={handleCancel}
                className="mr-2 bg-[#F2F2F2] text-[#9E9E9E] px-4 py-2 rounded hover:bg-[#E0E0E0]"
                >
                Descartar
            </Button>

            <Button
                variant="contained"
                onClick={handleSubmit}
                className="mr-2 bg-[#E3E8FF] text-[#4666FF] px-4 py-2 rounded hover:bg-[#D5DCFF]"
                >
                Guardar Evento O Curso
            </Button>
          <Button onClick={handleSubmit} variant="contained" color="primary">
            Publicar Evento O Curso
          </Button>
        </Box>
      </Box>
      <form onSubmit={handleSubmit}>
        <Grid container spacing={3}>
          <Grid item xs={12} md={7}>
            <Card>
              <CardHeader title="Información del Producto" />
              <CardContent>
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6}>
                    <InputLabel>Título</InputLabel>
                    <CustomTextField
                      name="Titulo"
                      value={form.Titulo}
                      onChange={handleChange}
                      fullWidth
                      required
                      placeholder="Product Title"
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <InputLabel>Código de Barra</InputLabel>
                    <CustomTextField
                      name="codigoDeBarra"
                      value={form.codigoDeBarra}
                      onChange={handleChange}
                      fullWidth
                      required
                      placeholder="0123-4567"
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <InputLabel>Descripción</InputLabel>
                    <TextField
                      name="descripcion"
                      value={form.descripcion}
                      onChange={handleChange}
                      fullWidth
                      required
                      multiline
                      rows={4}
                      placeholder="Descripción del producto"
                    />
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} md={5}>
            <Card>
              <CardHeader title="Precios" />
              <CardContent>
                <InputLabel>Categoría</InputLabel>
                <CustomTextField
                  select
                  name="categoria"
                  value={form.categoria}
                  onChange={handleChange}
                  fullWidth
                >
                  <MenuItem value="">Seleccionar Categoría</MenuItem>
                  {categorias.map(option => (
                    <MenuItem key={option.value} value={option.value}>{option.label}</MenuItem>
                  ))}
                </CustomTextField>
                <Box mt={2} />
                <InputLabel>Estado</InputLabel>
                <CustomTextField
                  select
                  name="estado"
                  value={form.estado}
                  onChange={handleChange}
                  fullWidth
                >
                  {estados.map(option => (
                    <MenuItem key={option.value} value={option.value}>{option.label}</MenuItem>
                  ))}
                </CustomTextField>
                <Box mt={2} />
                <Box display="flex" alignItems="center" gap={1}>
                  <Checkbox
                    checked={form.cobrarImpuestos}
                    onChange={handleSwitch('cobrarImpuestos')}
                    color="primary"
                  />
                  <Typography variant="body2">Cobrar impuestos sobre este producto</Typography>
                </Box>
                <Box display="flex" alignItems="center" gap={1}>
                  <Switch
                    checked={form.enStock}
                    onChange={handleSwitch('enStock')}
                    color="primary"
                  />
                  <Typography variant="body2">En stock</Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} md={7}>
            <Card>
              <CardHeader title="Imagen de Producto" />
              <CardContent>
                <Box
                  sx={{
                    border: '2px dashed #ccc',
                    borderRadius: '8px',
                    textAlign: 'center',
                    p: 3,
                    cursor: 'pointer',
                    position: 'relative',
                    height: '200px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center',
                    alignItems: 'center'
                  }}
                  onClick={() => document.getElementById('referido-image-input')?.click()}
                >
                  <input
                    id="referido-image-input"
                    type="file"
                    accept="image/*"
                    hidden
                    onChange={handleImage}
                  />
                  {imagePreview ? (
                    <img src={imagePreview} alt="preview" style={{ maxWidth: '100%', maxHeight: '180px', margin: '0 auto' }} />
                  ) : (
                    <>
                      
                    <Box sx={{ mb: 2 }}>
                    <IconButton
                        sx={{
                        border: '1px solid #ccc',
                        borderRadius: '50%',
                        backgroundColor: '#f5f5f5',
                        p: 2,
                        color: '#999'
                        }}
                    >
                        <UploadIcon fontSize="medium" />
                    </IconButton>
                    </Box>

                    <Typography variant="body2" color="textSecondary">
                    Arrastre y suelte su imagen aquí
                    </Typography>
                      <Typography variant="body2" color="textSecondary">
                        o
                      </Typography>
                    </>
                  )}
                  <Box sx={{ mt: 2 }}>
                    <Button variant="outlined" size="small">
                      Subir imagen
                    </Button>
                  </Box>
                </Box>
              </CardContent>
              
              <Card>
              <CardHeader 
                title="Fecha" 
                subheader="Debe crearse al menos un tipo de ticket para crear un evento o curso"
              />
              <CardContent>
                <Grid container spacing={2}>
                  <Grid item xs={12} container spacing={2}>
                    <Grid item xs={3}>
                      <Typography variant="subtitle2">Nombre de boleta</Typography>
                    </Grid>
                    <Grid item xs={3}>
                      <Typography variant="subtitle2">Precio de boleta</Typography>
                    </Grid>
                    <Grid item xs={3}>
                      <Typography variant="subtitle2">Cantidad</Typography>
                    </Grid>
                  </Grid>
                  
                  {form.tickets.map((ticket, index) => (
                    <Grid item xs={12} container spacing={2} key={index} alignItems="center">
                      <Grid item xs={3}>
                        <CustomTextField
                          value={ticket.nombre}
                          onChange={(e) => handleTicketChange(index, 'nombre', e.target.value)}
                          fullWidth
                          placeholder="Estándar"
                        />
                      </Grid>
                      <Grid item xs={3}>
                        <CustomTextField
                          value={ticket.precio}
                          onChange={(e) => handleTicketChange(index, 'precio', Number(e.target.value))}
                          fullWidth
                          placeholder="0"
                        />
                      </Grid>
                      <Grid item xs={3}>
                        <CustomTextField
                          value={ticket.cantidad}
                          onChange={(e) => handleTicketChange(index, 'cantidad', Number(e.target.value))}
                          fullWidth
                          placeholder="0"
                        />
                      </Grid>
                      <Grid item xs={3}>
                        <IconButton
                            onClick={() => removeTicketType(index)}
                            sx={{
                                backgroundColor: '#ffecec',
                                color: '#ff4d4f',
                                borderRadius: '8px',
                                padding: '4px',
                                '&:hover': {
                                backgroundColor: '#ffdcdc',
                                },
                            }}
                            >
                            <CloseIcon fontSize="small" />
                            </IconButton>
                      </Grid>
                    </Grid>
                  ))}
                  
                  <Grid item xs={12}>
                    <Button 
                      variant="contained" color="primary" onClick={addTicketType}>
                      + Añadir Nuevos Tipos De Boleta
                    </Button>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
            </Card>
          </Grid>
          <Grid item xs={12} md={5}>
            <Card>
              <CardHeader title="Ubicación" />
              <CardContent>
                <Typography variant="body2" color="textSecondary" sx={{ mb: 2 }}>
                  Ingresa las coordenadas para que se muestre la ubicación en el mapa del evento
                </Typography>
                <InputLabel>Latitud</InputLabel>
                <CustomTextField
                  name="latitud"
                  value={form.latitud}
                  onChange={handleChange}
                  fullWidth
                />
                <Box mt={2} />
                <InputLabel>Longitud</InputLabel>
                <CustomTextField
                  name="longitud"
                  value={form.longitud}
                  onChange={handleChange}
                  fullWidth
                />
              </CardContent>
            </Card>
            <Box mt={3} />
            <Card>
              <CardHeader title="Fecha de Venta" />
              <CardContent>
                <InputLabel>Fecha y hora de inicio</InputLabel>
                <CustomTextField
                  name="fechaInicio"
                  type="datetime-local"
                  value={form.fechaInicio}
                  onChange={handleChange}
                  fullWidth
                  InputLabelProps={{ shrink: true }}
                />
                <Box mt={2} />
                <InputLabel>Fecha y hora de fin</InputLabel>
                <CustomTextField
                  name="fechaFin"
                  type="datetime-local"
                  value={form.fechaFin}
                  onChange={handleChange}
                  fullWidth
                  InputLabelProps={{ shrink: true }}
                />
              </CardContent>
            </Card>
          </Grid>
         
        </Grid>
      </form>
    </Container>
  );
};

export default CreateEventForm;
