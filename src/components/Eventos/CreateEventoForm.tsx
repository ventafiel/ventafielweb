import React, { useState, useEffect } from 'react';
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
  CircularProgress
} from '@mui/material';
import CustomTextField from '@/@core/components/mui/TextField';
import { useRouter } from 'next/navigation';
import UploadIcon from '@mui/icons-material/CloudUpload';
import CloseIcon from '@mui/icons-material/Close';
import { CreateEvento, GetCategorias, UpdateEvento } from '@/libs/EventoApi/eventoApiRequest';
import { NotificationFirebaseApps } from '@/libs/Notifications/NotificationMain';
import AppReactDatepicker from '@/libs/styles/AppReactDatepicker';
import { imageUploadRoutes } from '@/libs/imageUploadRoutes'

interface CreateReferidoFormProps {
  onSubmit?: (data: any) => void;
  onBack?: () => void;
  initialData?: any;
  readOnly?: boolean;
}

interface TicketType {
  nombre: string;
  precio: number | string;
  cantidad: number | string;
  cantidadInicial?: number;
  cantidadDisponibleOriginal?: number;
}

interface IncomingTicketType {
  Titulo?: string;
  titulo?: string;
  nombre?: string;
  precio?: number | string;
  cantidadInicial?: number | string;
  CantidadInicial?: number | string;
  cantidadinicial?: number | string;
  Cantidadinicial?: number | string;
  cantidadDisponible?: number | string;
  CantidadDisponible?: number | string;
  cantidaddisponible?: number | string;
  Cantidaddisponible?: number | string;
  cantidad?: number | string;
}

const toNumber = (value: unknown, fallback = 0) => {
  const numberValue = Number(value)

  return Number.isFinite(numberValue) ? numberValue : fallback
}

const parseLocalDate = (dateString: string | null | undefined) => {
  if (!dateString) return null;

  // Eliminamos la 'Z' al final si existe para que JavaScript lo interprete como hora local y no UTC
  const cleanDateString = dateString.endsWith('Z') ? dateString.slice(0, -1) : dateString;

  return new Date(cleanDateString);
};

const toLocalISOString = (date: Date) => {
  const pad = (n: number) => n.toString().padStart(2, '0');
  
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
};

const mapIncomingTickets = (tipos?: IncomingTicketType[] | null): TicketType[] => {
  if (!Array.isArray(tipos) || tipos.length === 0) {
    return [{ nombre: '', precio: 0, cantidad: 1 }]
  }

  return tipos.map((ticket) => {
    const cantidadDisponible = toNumber(
      ticket.cantidadDisponible ?? ticket.CantidadDisponible ?? ticket.cantidaddisponible ?? ticket.Cantidaddisponible ?? ticket.cantidad,
      0
    )

    const cantidadInicial = toNumber(
      ticket.cantidadInicial ?? ticket.CantidadInicial ?? ticket.cantidadinicial ?? ticket.Cantidadinicial ?? ticket.cantidad,
      cantidadDisponible
    )

    return {
      nombre: ticket.Titulo || ticket.titulo || ticket.nombre || '',
      precio: Number(ticket.precio ?? 0),
      cantidad: cantidadDisponible,
      cantidadInicial,
      cantidadDisponibleOriginal: cantidadDisponible
    }
  })
}

const ticketTieneVentas = (ticket: TicketType) => {
  return toNumber(ticket.cantidadInicial) > toNumber(ticket.cantidadDisponibleOriginal)
}

const initialState = {
  Titulo: '',
  codigoDeBarra: '',
  descripcion: '',
  categoria: '',
  estado: 'ACTIVO',
  cobrarImpuestos: true,
  enStock: true,
  direccion: '',
  fechaInicio: null as Date | null,
  fechaFin: null as Date | null,
  imagen: null as File | null,
  tickets: [
    { nombre: '', precio: '', cantidad: '' },

  ] as TicketType[]
};

const estados = [
  { value: 'ACTIVO', label: 'ACTIVO' },
  { value: 'INACTIVO', label: 'INACTIVO' },
];

export const CreateEventForm: React.FC<CreateReferidoFormProps> = ({ onSubmit, onBack, initialData, readOnly = false }) => {
  const [form, setForm] = useState(initialState);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [isDraggingImage, setIsDraggingImage] = useState(false);
  const [categorias, setCategorias] = useState<Array<{ value: string; label: string }>>([]);
  const [loadingCategorias, setLoadingCategorias] = useState(false);
  const router = useRouter();
  const handleOnSubmit = onSubmit ?? (() => { });

  useEffect(() => {
    if (initialData) {
      const tipos = mapIncomingTickets(initialData.tipos)

      setForm({
        Titulo: initialData.titulo || '',
        codigoDeBarra: initialData.codigo_Barras || '',
        descripcion: initialData.descripcion || '',
        categoria: initialData.categoria || '',
        estado: initialData.estado || 'ACTIVO',
        cobrarImpuestos: initialData.cobrarImpuestos ?? initialData.cobrar_Impuesto ?? initialData.Cobrar_Impuesto ?? true,
        enStock: initialData.enStock ?? initialData.en_Stock ?? initialData.En_Stock ?? true,
        direccion: initialData.direccion || '',
        fechaInicio: parseLocalDate(initialData.fecha_Inicio),
        fechaFin: parseLocalDate(initialData.fecha_FiN),
        imagen: null,
        tickets: tipos.length > 0 ? tipos : [
          {
            nombre: initialData.nombre_Boleta || '',
            precio: initialData.precio || 0,
            cantidad: initialData.cantidad || 1
          }
        ]
      });

      if (initialData.imagen) {
        setImagePreview(initialData.imagen);
      }
    } else {
      setForm(initialState);
      setImagePreview(null);
    }
  }, [initialData]);

  // Cargar categorías al montar el componente
  useEffect(() => {
    const loadCategorias = async () => {
      try {
        setLoadingCategorias(true);
        const userInfo = localStorage.getItem('Userinfo');
        const parsedUserInfo = userInfo ? JSON.parse(userInfo) : {};
        const empresaId = parsedUserInfo.empresaId;

        if (!empresaId) {
          setCategorias([]);

          return;
        }

        const response = await GetCategorias(empresaId);

        // Mapear las categorías al formato esperado
        const categoriasMapeadas = (Array.isArray(response) ? response : []).map((cat: any) => ({
          value: cat.titulo || cat.nombre || cat.categoria || '',
          label: cat.titulo || cat.nombre || cat.categoria || ''
        }));

        setCategorias(categoriasMapeadas);
      } catch (error) {
        setCategorias([]);
      } finally {
        setLoadingCategorias(false);
      }
    };

    loadCategorias();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;

    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handleSwitch = (name: string) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm(prev => ({ ...prev, [name]: e.target.checked }));
  };

  const handleImageFile = (file: File) => {
    setForm(prev => ({ ...prev, imagen: file }));

    const reader = new FileReader();

    reader.onload = () => setImagePreview(reader.result as string);

    reader.readAsDataURL(file);
  };

  const handleImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];

    if (file) {
      handleImageFile(file);
    }
  };

  const handleDropImage = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDraggingImage(false);

    if (readOnly) {
      return;
    }

    const file = e.dataTransfer.files?.[0];

    if (file && file.type.startsWith('image/')) {
      handleImageFile(file);
    }
  };

  const removeImage = () => {
    setForm(prev => ({ ...prev, imagen: null }));
    setImagePreview(null);

    const input = document.getElementById('referido-image-input') as HTMLInputElement | null;

    if (input) {
      input.value = '';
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
      tickets: [...prev.tickets, { nombre: '', precio: '', cantidad: '' }]
    }));
  };

  const removeTicketType = (index: number) => {
    setForm(prev => ({
      ...prev,
      tickets: prev.tickets.filter((_, i) => i !== index)
    }));
  };

  // Función para subir imagen y obtener URL
  const uploadFile = async (file: File): Promise<string> => {
    const formData = new FormData()

    formData.append('file', file)

    try {
      const response = await fetch(imageUploadRoutes.Empresa, {
        method: 'POST',
        body: formData
      })

      if (!response.ok) {
        throw new Error('Error uploading file')
      }

      const result = await response.json()

      return result?.url || result
    } catch (error) {
      throw error
    }
  }

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) {
      e.preventDefault();
    }

    setLoading(true);

    try {
      const invalidTicketIndex = form.tickets.findIndex(ticket => {
        const cantidad = Number(ticket.cantidad)
        const tieneVentas = ticketTieneVentas(ticket)
        const minQty = tieneVentas ? toNumber(ticket.cantidadDisponibleOriginal, 1) : 1

        return cantidad < minQty
      })

      if (invalidTicketIndex !== -1) {
        alert('La cantidad de cada tipo de ticket debe ser mayor a 0 y no puede reducirse si la boleta ya tiene ventas.')

        return
      }

      const userInfo = localStorage.getItem('Userinfo');

      const parsedUserInfo = userInfo ? JSON.parse(userInfo) : {};

      // Subir imagen si hay un archivo nuevo
      let imagenUrl = initialData?.imagen || null;

      if (form.imagen) {
        imagenUrl = await uploadFile(form.imagen);
      }

      const eventoData = {
        Empresa_Id: parsedUserInfo.empresaId,
        Cliente_Id: parsedUserInfo.clienteId,
        Titulo: form.Titulo,
        Categoria: form.categoria,
        Cantidad: form.tickets.reduce((total, ticket) => total + Number(ticket.cantidad || 0), 0),
        Cantidad_Faltantes: form.tickets.reduce((total, ticket) => total + Number(ticket.cantidad || 0), 0),
        Fecha_Inicio: form.fechaInicio ? toLocalISOString(form.fechaInicio) : toLocalISOString(new Date()),
        Fecha_Fin: form.fechaFin ? toLocalISOString(form.fechaFin) : toLocalISOString(new Date()),
        Estado: form.estado,
        Codigo_Barras: form.codigoDeBarra,
        Descripcion: form.descripcion,
        Imagen: imagenUrl,
        Nombre_Boleta: form.tickets[0]?.nombre || '',
        Precio: form.tickets[0]?.precio || 0,
        Cobrar_Impuesto: form.cobrarImpuestos,
        En_Stock: form.enStock,
        Direccion: form.direccion || '',
        Tickets: form.tickets.map(t => ({
          Titulo: t.nombre,
          Precio: Number(t.precio),
          CantidadDisponible: Number(t.cantidad)
        }))
      };

      if (initialData && initialData.id) {
        (eventoData as any).Id = initialData.id;
      }

      const response = initialData ? await UpdateEvento(eventoData) : await CreateEvento(eventoData);

      if (response) {
        const userInfo = localStorage.getItem('Userinfo');
        const parsedUserInfo = userInfo ? JSON.parse(userInfo) : {};

        const notificationData = {
          empresaId: parsedUserInfo.empresaId,
          title: `Nuevo Evento o Curso ${form.Titulo}`,
          body: `Se ha creado un nuevo evento o curso: ${form.Titulo}. ¡No te lo pierdas!`,
          imageUrl: imagenUrl || ''
        };

        try {
          await NotificationFirebaseApps(notificationData);
        } catch (notificationError) {
          // Error silencioso en notificación
        }

        handleOnSubmit(form);
        router.push('/es/eventos');
      } else {
        alert('Error: No se recibió respuesta del servidor');
      }
    } catch (error: any) {
      alert(`Error al crear el evento: ${error.message || 'Error desconocido. Por favor intente nuevamente.'}`);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    if (onBack) {
      onBack();
    }
  };

  return (
    <Container maxWidth="lg" sx={{ mt: 4 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Typography variant="h4">
          {readOnly ? 'Ver Evento o Curso' : initialData ? 'Editar Evento o Curso' : 'Añadir Nuevo Evento o Curso'}
        </Typography>
        <Button
          variant="contained"
          onClick={handleCancel}
          className="mr-2 bg-[#F2F2F2] text-[#9E9E9E] px-4 py-2 rounded hover:bg-[#E0E0E0]"
        >
          Descartar
        </Button>
      </Box>
      <form onSubmit={handleSubmit}>
        <fieldset disabled={readOnly} style={{ border: 'none', padding: 0, margin: 0 }}>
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
                        disabled={readOnly}
                        required
                        placeholder="Título del evento"
                      />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <InputLabel>Código de Barra (Opcional)</InputLabel>
                      <CustomTextField
                        name="codigoDeBarra"
                        value={form.codigoDeBarra}
                        onChange={handleChange}
                        fullWidth
                        disabled={readOnly}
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
                        disabled={readOnly}
                        required
                        multiline
                        rows={4}
                        placeholder="Descripción del evento"
                      />
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} md={5}>
              <Card>
                <CardHeader title="Categoria" />
                <CardContent>
                  <InputLabel>Categoría</InputLabel>
                  {loadingCategorias ? (
                    <Box sx={{ display: 'flex', justifyContent: 'center', py: 2 }}>
                      <CircularProgress size={24} />
                    </Box>
                  ) : (
                    <CustomTextField
                      select
                      name="categoria"
                      value={form.categoria}
                      onChange={handleChange}
                      fullWidth
                      disabled={readOnly}
                      required
                    >
                      <MenuItem value="">Seleccionar Categoría</MenuItem>
                      {categorias.length === 0 ? (
                        <MenuItem disabled>No hay categorías disponibles</MenuItem>
                      ) : (
                        categorias.map((option, index) => (
                          <MenuItem key={option.value || index} value={option.value}>{option.label}</MenuItem>
                        ))
                      )}
                    </CustomTextField>
                  )}
                  <Box mt={2} />
                  <InputLabel>Estado</InputLabel>
                  <CustomTextField
                    select
                    name="estado"
                    value={form.estado}
                    onChange={handleChange}
                    fullWidth
                    disabled={readOnly}
                  >
                    {estados.map(option => (
                      <MenuItem key={option.value} value={option.value}>{option.label}</MenuItem>
                    ))}
                  </CustomTextField>
                  <Box mt={2} />
                  {/* <Box display="flex" alignItems="center" gap={1}>
                    <Checkbox
                      checked={form.cobrarImpuestos}
                      onChange={handleSwitch('cobrarImpuestos')}
                      color="primary"
                      disabled={readOnly}
                    />
                    <Typography variant="body2">Cobrar impuestos sobre este producto</Typography>
                  </Box> */}
                  <Box display="flex" alignItems="center" gap={1}>
                    <Switch
                  checked={Boolean(form.enStock)}
                      onChange={handleSwitch('enStock')}
                      color="primary"
                      disabled={readOnly}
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
                      border: '2px dashed',
                      borderColor: isDraggingImage ? 'primary.main' : '#ccc',
                      borderRadius: '8px',
                      textAlign: 'center',
                      p: { xs: 2, sm: 3 },
                      cursor: 'pointer',
                      position: 'relative',
                      minHeight: { xs: '280px', sm: '240px', md: '200px' },
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'center',
                      alignItems: 'center'
                    }}
                    onClick={() => !readOnly && document.getElementById('referido-image-input')?.click()}
                    onDragOver={e => {
                      e.preventDefault();

                      if (!readOnly) {
                        setIsDraggingImage(true);
                      }
                    }}
                    onDragEnter={e => {
                      e.preventDefault();

                      if (!readOnly) {
                        setIsDraggingImage(true);
                      }
                    }}
                    onDragLeave={() => setIsDraggingImage(false)}
                    onDrop={handleDropImage}
                  >
                    <input
                      id="referido-image-input"
                      type="file"
                      accept="image/*"
                      hidden
                      onChange={handleImage}
                    />
                    {imagePreview ? (
                      <Box sx={{ position: 'relative', width: '100%', height: '100%' }} onClick={e => e.stopPropagation()}>
                        <img
                          src={imagePreview}
                          alt="preview"
                          style={{
                            width: '100%',
                            maxWidth: '100%',
                            maxHeight: '220px',
                            objectFit: 'contain',
                            margin: '0 auto'
                          }}
                        />
                        {!readOnly && (
                          <IconButton
                            onClick={e => {
                              e.stopPropagation();
                              removeImage();
                            }}
                            sx={{
                              position: 'absolute',
                              top: 8,
                              right: 8,
                              backgroundColor: '#fff',
                              boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
                              color: '#ff4d4f',
                              '&:hover': {
                                backgroundColor: '#fff1f0'
                              }
                            }}
                            size="small"
                          >
                            <CloseIcon fontSize="small" sx={{ color: '#ff4d4f' }} />
                          </IconButton>
                        )}
                      </Box>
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

                        <Typography variant="body2" color="textSecondary" sx={{ px: 1 }}>
                          Arrastre y suelte su imagen aquí
                        </Typography>
                        <Typography variant="body2" color="textSecondary">
                          o
                        </Typography>
                      </>
                    )}
                    <Box sx={{ mt: 2 }}>
                      <Button
                        variant="outlined"
                        size="small"
                        disabled={readOnly}
                        onClick={e => {
                          e.stopPropagation();

                          if (!readOnly) {
                            document.getElementById('referido-image-input')?.click();
                          }
                        }}
                      >
                        Subir imagen
                      </Button>
                    </Box>
                  </Box>
                </CardContent>

                <Card>
                  <CardHeader
                    title="Tickets"
                    subheader="Debe crearse al menos un tipo de ticket para crear un evento o curso"
                  />
                  <CardContent>
                    <Grid container spacing={2}>
                      <Grid item xs={12} container spacing={2}>
                        <Grid item xs={12} sm={3} sx={{ display: { xs: 'none', sm: 'block' } }}>
                          <Typography variant="subtitle2">Nombre de boleta</Typography>
                        </Grid>
                        <Grid item xs={12} sm={3} sx={{ display: { xs: 'none', sm: 'block' } }}>
                          <Typography variant="subtitle2">Precio de boleta</Typography>
                        </Grid>
                        <Grid item xs={12} sm={3} sx={{ display: { xs: 'none', sm: 'block' } }}>
                          <Typography variant="subtitle2">Cantidad</Typography>
                        </Grid>
                      </Grid>

                      {form.tickets.map((ticket, index) => {
                        const tieneVentas = ticketTieneVentas(ticket)
                        const cantidadMinima = tieneVentas ? toNumber(ticket.cantidadDisponibleOriginal, 1) : 1

                        return (
                        <Grid item xs={12} container spacing={2} key={index} alignItems="center">
                          <Grid item xs={12} sm={3}>
                            <CustomTextField
                              value={ticket.nombre}
                              onChange={(e) => handleTicketChange(index, 'nombre', e.target.value)}
                              fullWidth
                              disabled={readOnly || tieneVentas}
                              placeholder="Estándar"
                            />
                          </Grid>
                          <Grid item xs={12} sm={3}>
                            <CustomTextField
                              value={ticket.precio}
                              onChange={(e) => {
                                const val = e.target.value;

                                handleTicketChange(index, 'precio', val === '' ? '' : Number(val));
                              }}
                              fullWidth
                              disabled={readOnly || tieneVentas}
                              type="number"
                              inputProps={{ min: 0 }}
                              placeholder="0"
                            />
                          </Grid>
                          <Grid item xs={12} sm={3}>
                            <CustomTextField
                              value={ticket.cantidad}
                              onChange={(e) => {
                                const val = e.target.value;

                                handleTicketChange(index, 'cantidad', val === '' ? '' : Number(val));
                              }}
                              onBlur={(e) => {
                                const val = e.target.value === '' ? 0 : Number(e.target.value);

                                if (val < cantidadMinima) {
                                  handleTicketChange(index, 'cantidad', cantidadMinima);
                                }
                              }}
                              fullWidth
                              disabled={readOnly}
                              type="number"
                              inputProps={{ min: cantidadMinima }}
                              placeholder="0"
                            />
                          </Grid>
                          {!readOnly && (
                            <Grid item xs={12} sm={3} sx={{ display: 'flex', justifyContent: { xs: 'flex-start', sm: 'center' } }}>
                              <IconButton
                                onClick={() => removeTicketType(index)}
                                disabled={tieneVentas}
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
                          )}
                        </Grid>
                        )
                      })}

                      <Grid item xs={12}>
                        <Button
                          variant="contained"
                          color="primary"
                          onClick={addTicketType}
                          disabled={readOnly}
                          fullWidth
                          sx={{ maxWidth: { sm: 'fit-content' } }}
                        >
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
                    Ingresa la dirección del evento
                  </Typography>
                  <InputLabel>Dirección</InputLabel>
                  <CustomTextField
                    name="direccion"
                    value={form.direccion}
                    onChange={handleChange}
                    fullWidth
                    disabled={readOnly}
                  />
                  <Box mt={2} />
                </CardContent>
              </Card>
              <Box mt={3} />
              <Card>
                <CardHeader title="Fecha de Venta" />
                <CardContent>
                  <InputLabel>Fecha y hora de inicio</InputLabel>
                  <AppReactDatepicker
                    selected={form.fechaInicio}
                    onChange={(date: Date) => setForm(prev => ({ ...prev, fechaInicio: date }))}
                    disabled={readOnly}
                    showTimeSelect
                    timeIntervals={15}
                    dateFormat="yyyy-MM-dd HH:mm"
                    customInput={<CustomTextField fullWidth />}
                    placeholderText="Seleccionar fecha y hora de inicio"
                  />
                  <Box mt={2} />
                  <InputLabel>Fecha y hora de fin</InputLabel>
                  <AppReactDatepicker
                    selected={form.fechaFin}
                    onChange={(date: Date) => setForm(prev => ({ ...prev, fechaFin: date }))}
                    disabled={readOnly}
                    showTimeSelect
                    timeIntervals={15}
                    dateFormat="yyyy-MM-dd HH:mm"
                    minDate={form.fechaInicio || undefined}
                    customInput={<CustomTextField fullWidth />}
                    placeholderText="Seleccionar fecha y hora de fin"
                  />
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </fieldset>
        {!readOnly && (
          <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 4, mb: 4 }}>
            <Button
              type="submit"
              variant="contained"
              color="primary"
              disabled={loading}
              sx={{
                bgcolor: '#4666FF',
                color: 'white',
                px: 4,
                py: 1.5,
                '&:hover': {
                  bgcolor: '#3d5ae8'
                },
                '&:disabled': {
                  bgcolor: '#ccc'
                }
              }}
            >
              {loading ? 'Procesando...' : initialData ? 'Actualizar Evento O Curso' : 'Publicar Evento O Curso'}
            </Button>
          </Box>
        )}
      </form>
    </Container>
  );
};

export default CreateEventForm;
