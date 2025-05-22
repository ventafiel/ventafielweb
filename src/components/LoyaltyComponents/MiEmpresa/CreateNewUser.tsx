'use client'
 
import { useEffect, useState } from 'react';
import {
  Button,
  CardContent,
  Dialog,
  DialogContent,
  DialogTitle,
  Grid,
  MenuItem,
  TextField,
  Typography,
  IconButton,
  Avatar,
} from '@mui/material';
import classnames from 'classnames';
import { useDropzone } from 'react-dropzone';
import { makeStyles } from '@mui/styles';
import DialogCloseButton from '@/components/utils/DialogCloseButton';
import { CreateUserByCliente, CreateUsuario, UpdateUsuario, AsignarRolUsuario, GetUser } from '@/libs/MiEmpresaApi/UserList';
import { TraduccionPages } from '@/utils/TraduccionPages';
import Alert from '@mui/material/Alert';
import { useTour } from '@reactour/tour';

// Prop types
type Prop = {
  open: boolean;
  onClose: () => void;
  Filtros: any;
  params: any;
  Refrescardata: () => Promise<void> | void;
  isCliente?: boolean;
};

// User data type
type User = {
  Photo?: string;
  nombre?: string;
  clave?: string;
  correo?: string;
  foto?: string;
  Rol?: number;
  rolid?: number 
  siteadmin?: boolean;
  Acceso?: boolean;
};

// Filter data type
type Filtro = {
  Roles?: { rolid?: number; nombre?: string }[];
  User?: { nombre?: string; correo?: string; usuarioid?: number; foto?: string; siteadmin?: string }[];
};

export default function CreateUser({ open, onClose, Filtros, params, Refrescardata, isCliente = false }: Prop) {
  const { setCurrentStep, currentStep } = useTour();
  const valueslocal = JSON.parse(localStorage.getItem('Values')!);

  // State declarations
  const [dataFiltro, setDataFiltro] = useState<Filtro>({ Roles: [], User: [] });
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [alert, setAlert] = useState<{ message: string; severity: 'success' | 'error' | 'info' | 'warning' } | null>(null);
  const [selectedRolId, setSelectedRolId] = useState<number | undefined>(undefined);

  const [Data, SetData] = useState<User>({
    Photo: '',
    nombre: '',
    clave: '',
    correo: '',
    Rol: 0,
    siteadmin: false,
    Acceso: false,
  });

  const [image, setImage] = useState<string | null>(null);
  const [foto, setFoto] = useState<string | undefined>(undefined);
  const [files, setFiles] = useState<File[]>([]);
  const [confirmPassword, setConfirmPassword] = useState('');

  // Styles for avatar
  const useStyles = makeStyles({
    avatar: {
      width: 150,
      height: 150,
    },
    image: {
      width: '100%',
      height: '100%',
      borderRadius: '50%',
    },
  });
  
  const classes = useStyles();

  // Dropzone for image upload
  const { getRootProps, getInputProps } = useDropzone({
    maxFiles: 1,
    maxSize: 2000000,
    accept: {
      'image/*': ['.png', '.jpg', '.jpeg', '.gif'],
    },
    onDrop: (acceptedFiles: File[]) => {
      setFiles(acceptedFiles.map((file: File) => Object.assign(file)));
      const file = acceptedFiles[0];
      const reader = new FileReader();

      reader.onload = () => {
        setImage(reader.result as string);
      };
      
      reader.readAsDataURL(file);
    },
  });

  // Handle tour step
  useEffect(() => {
    if (open && currentStep < 22) {
      setCurrentStep(22);
    }
  }, [open, currentStep, setCurrentStep]);

  // Initialize form data when dialog opens
  useEffect(() => {
    if (open) {
      setDataFiltro({ ...Filtros, Roles: Filtros?.Roles || [] });
      
      setFoto(Filtros?.User?.[0]?.foto || undefined);

      if (Filtros.User && Filtros.User.length > 0) {
        const user = Filtros.User[0];
        const isAdmin = user.siteadmin === 'Si';

        SetData({
          nombre: user.nombre || '',
          correo: user.correo || '',
          siteadmin: isAdmin,
          Photo: '',
          clave: '',
          Rol:user.rolid || 0,
          Acceso: false,
        });
    
        setImage(null);
        setFiles([]);
      } else {
        SetData({
          Photo: '',
          nombre: '',
          clave: '',
          correo: '',
          Rol:0,
          siteadmin: false,
          Acceso: false,
        });

        setImage(null);
        setFiles([]);
        setFoto(undefined);
        setConfirmPassword('');
        setSelectedRolId(undefined);
      }
    }
  }, [open, Filtros]);

  // Close dialog and reset state
  const handleClose = () => {
    onClose();
    setCurrentStep(24);
    SetData({
      Photo: '',
      nombre: '',
      clave: '',
      correo: '',
      Rol: 0,
      siteadmin: false,
      Acceso: false,
    });
    setImage(null);
    setFiles([]);
    setErrors({});
    setAlert(null);
    setSelectedRolId(undefined);
    setDataFiltro({ Roles: [], User: [] });
    setConfirmPassword('');
  };

  // Form validation
  const validate = () => {
    const newErrors: { [key: string]: string } = {};

    if (!Data.nombre) newErrors.nombre = 'El nombre es requerido';
    if (!Data.correo) newErrors.correo = 'El correo es requerido';
    if (!dataFiltro.User && !Data.clave) newErrors.clave = 'La contraseña es requerida';
    if (!selectedRolId) newErrors.Rol = 'El rol es requerido';
    setErrors(newErrors);
    
return Object.keys(newErrors).length === 0;
  };

  // Password confirmation validation
  const validatePasswords = () => {
    if (Data.clave !== confirmPassword) {
      setErrors((prevErrors) => ({
        ...prevErrors,
        confirmPassword: 'Las contraseñas no coinciden.',
      }));
      
      return false;
    } else {
      setErrors((prevErrors) => ({
        ...prevErrors,
        confirmPassword: '',
      }));

      return true;
    }
  };

  // Upload profile image
  const UploadFile = async () => {
    if (files.length !== 1) {
      setAlert({ message: 'No se seleccionó ningún archivo o se seleccionaron varios archivos.', severity: 'error' }); 
          
      return null;
    }

    const file = files[0];
    const formulario = new FormData();

    formulario.append('file', file);

    try {
      const resp = await fetch('/api/Empresa', {
        body: formulario,
        method: 'POST',
      });

      if (!resp.ok) {
        const errorText = await resp.text();

        throw new Error(`HTTP error! Status: ${resp.status}, Response: ${errorText}`);
      }

      const contentType = resp.headers.get('content-type');

      if (!contentType || !contentType.includes('application/json')) {
        const errorText = await resp.text();

        throw new Error(`Invalid response format: Expected JSON, received ${contentType || 'unknown'}. Response: ${errorText}`);
      }

      const res = await resp.json();
      const { url } = res;

      if (url) {
        setFoto(url);

        return url;
      } else {
   
        throw new Error('URL not found in the response');

        return null;
      }
    } catch (error) {
      if (error instanceof Error) {
       
        setAlert({ message: `Error al subir la imagen: ${error.message}`, severity: 'error' });
      } else {
       
        setAlert({ message: 'Error al subir la imagen', severity: 'error' });
      }
      
      return null;
    }
  };

  // Create or update user
  const handleCreate = async () => {
    if (!validate()) return;
    if (!dataFiltro.User && !validatePasswords()) return;

    const uploadedFoto = await UploadFile();
    let userCreated = false;
    let usuarioid = dataFiltro.User?.[0]?.usuarioid || 0;

    try {
      const baseUserParams = {
        usuarioid: 0,
        nombre: String(Data.nombre),
        correo: String(Data.correo),
        password: String(Data.clave),
        rol: Number(selectedRolId),
        tipo: 'p',
        hereda: 'N',
        foto: uploadedFoto || foto || '',
        admin: Data.siteadmin ? 'S' : 'N',
      };

      if (dataFiltro.User && dataFiltro.User.length > 0) {
        // Update user
        const updateParams = {
          ...baseUserParams,
          empresaid: valueslocal.empresaId,
          usuarioid: Number(dataFiltro.User[0].usuarioid),
        };

        await UpdateUsuario(updateParams);

        setAlert({ message: 'Usuario Actualizado Correctamente', severity: 'success' });
        userCreated = true;
      } else {
        // Create user
        if (isCliente) {
          const clienteParams = {
            ...baseUserParams,
            clienteid: valueslocal.clienteId,
          };
          
          const message = await CreateUserByCliente(clienteParams);

          if (String(message).includes('correctamente')) {
            setAlert({ message: 'Usuario Creado Correctamente', severity: 'success' });
            userCreated = true;
          } else {
            setAlert({ message: message, severity: 'error' });
            setTimeout(() => setAlert(null), 5000);

            return;
          }
        } else {
          const empresaParams = {
            ...baseUserParams,
            empresaid: valueslocal.empresaId,
          };

          const message = await CreateUsuario(empresaParams);

          if (String(message).includes('correctamente')) {
            setAlert({ message: 'Usuario Creado Correctamente', severity: 'success' });
            userCreated = true;
          } else {
            setAlert({ message: message, severity: 'error' });
            setTimeout(() => setAlert(null), 5000);
            
            return;
          }
        }
      }

      // Assign role
      if (userCreated && selectedRolId) {
        try {
          if (!usuarioid) {
            const newUser = await GetUser(baseUserParams.correo);

            usuarioid = Number(newUser?.[0]?.usuarioid) || 0;
          }

          if (usuarioid > 0) {
            const rolParams = {
              empresaid: isCliente ? 0 : valueslocal.empresaId,
              usuarioid: usuarioid,
              clienteid: isCliente ? valueslocal.clienteId : 0,
              rolid: Number(selectedRolId),
            };

            await AsignarRolUsuario(rolParams);
          }
        } catch (roleError) {
        
          throw new Error('Error al asignar el rol');
        }
      }

      // Refresh table data
      await Refrescardata();

      // Delay closing to show success alert
      setTimeout(() => {
        handleClose();
        setAlert(null);
      }, 1000);
    } catch (error) {
      throw error;
      setAlert({ message: 'Error al procesar el usuario', severity: 'error' });
      setTimeout(() => setAlert(null), 5000);
    }
  };

  // Dialog title
  const titulo = (dataFiltro.User?.length ?? 0) > 0
    ? TraduccionPages(params)!.Empresa.EmpresaSubMenu.LabelsEmpresa.Actualizar
    : TraduccionPages(params)!.Empresa.EmpresaSubMenu.LabelsEmpresa.CrearUsuario;

  return (
    <>
      {/* Alert displayed at the top of the screen */}
      {alert && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            zIndex: 9999,
            padding: '10px',
            display: 'flex',
            justifyContent: 'center',
            pointerEvents: 'none',
          }}
        >
          <Alert
            style={{ pointerEvents: 'auto' }}
            variant='filled'
            severity={alert.severity}
            action={
              <IconButton
                color="inherit"
                size="small"
                onClick={() => setAlert(null)}
              >
                <i className="tabler-x" />
              </IconButton>
            }
          >
            {alert.message}
          </Alert>
        </div>
      )}
      <Dialog
        onClose={handleClose}
        aria-labelledby='customized-dialog-title'
        open={open}
        maxWidth='md'
        fullWidth
        sx={{ '& .MuiDialog-paper': { overflow: 'visible' } }}
      >
        <DialogTitle align='center'>
          <Typography variant='h3' component='span'>
            {titulo}
          </Typography>
          <DialogCloseButton onClick={handleClose}>
            <i className='tabler-x' />
          </DialogCloseButton>
        </DialogTitle>
        <DialogContent>
          <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-6'>
            <Grid container spacing={2}>
              <Grid
                item
                xs={12}
                md={2}
                sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', marginBottom: 30 }}
              >
                <div {...getRootProps()} style={{ display: 'inline-block' }} className='step-23'>
                  <input {...getInputProps()} />
                  <IconButton component='span' sx={{ marginRight: 10 }}>
                    <Avatar variant='circular' className={classes.avatar}>
                      {image ? (
                        <img src={image} alt='Uploaded' className={classes.image} />
                      ) : foto ? (
                        <img src={String(foto)} alt='Uploaded' className={classes.image} />
                      ) : (
                        <i className={classnames('tabler-camera-plus', 'text-[50px]')} />
                      )}
                    </Avatar>
                  </IconButton>
                </div>
              </Grid>
              <Grid item xs={12} md={10} className='step-24'>
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6} style={{ marginTop: 20 }}>
                    <TextField
                      label={TraduccionPages(params)!.Empresa.EmpresaSubMenu.LabelsEmpresa.Nombre}
                      value={Data.nombre || ''}
                      onChange={x => SetData({ ...Data, nombre: x.target.value })}
                      fullWidth
                      error={Boolean(errors.nombre)}
                      helperText={errors.nombre}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6} style={{ marginTop: 20 }}>
                    <TextField
                      type='email'
                      label={TraduccionPages(params)!.Empresa.EmpresaSubMenu.LabelsEmpresa.Correo}
                      value={Data.correo || ''}
                      onChange={x => SetData({ ...Data, correo: x.target.value })}
                      fullWidth
                      error={Boolean(errors.correo)}
                      helperText={errors.correo}
                    />
                  </Grid>
                  {(dataFiltro.User?.length ?? 0) > 0 ? null : (
                    <Grid container spacing={2}>
                      <Grid item xs={12} sm={6} style={{ marginTop: 30 }}>
                        <TextField
                          label={TraduccionPages(params)!.Empresa.EmpresaSubMenu.LabelsEmpresa.Contraseña}
                          value={Data.clave || ''}
                          type='password'
                          onChange={x => SetData({ ...Data, clave: x.target.value })}
                          fullWidth
                          error={Boolean(errors.clave)}
                          helperText={errors.clave}
                        />
                      </Grid>
                      <Grid item xs={12} sm={6} style={{ marginTop: 30 }}>
                        <TextField
                          label={TraduccionPages(params)!.Empresa.EmpresaSubMenu.LabelsEmpresa.RepetirContraseña}
                          type='password'
                          value={confirmPassword}
                          onChange={x => setConfirmPassword(x.target.value)}
                          fullWidth
                          error={Boolean(errors.confirmPassword)}
                          helperText={errors.confirmPassword}
                        />
                      </Grid>
                    </Grid>
                  )}
                  <Grid item xs={12} sm={6} style={{ marginTop: 30 }}>
                    <TextField
                      select
                      label={TraduccionPages(params)!.Empresa.EmpresaSubMenu.LabelsEmpresa.Rol}
                      value={''}
                      onChange={x => {
                        const rolId = Number(x.target.value);

                        setSelectedRolId(rolId);
                      }}
                      fullWidth
                      error={Boolean(errors.Rol)}
                      helperText={errors.Rol || 'Seleccione un rol'}
                      SelectProps={{
                        displayEmpty: true,
                        renderValue: (value) => {
                          if (!value) {
                            return <em>Seleccione un rol</em>;
                          }

                          return dataFiltro.Roles?.find(r => r.rolid === value)?.nombre || '';
                        },
                      }}
                    >
                      {dataFiltro.Roles?.map((rol) => (
                        <MenuItem value={rol.rolid} key={rol.rolid}>
                          {rol.nombre}
                        </MenuItem>
                      ))}
                    </TextField>
                  </Grid> 
                  <Grid container justifyContent='center' spacing={2} style={{ marginTop: '1rem', marginRight: 100 }}>
                    <Grid item>
                      <Button size='large' variant='contained' color='inherit' onClick={handleClose}>
                        {TraduccionPages(params)!.Empresa.EmpresaSubMenu.Funciones.Cancelar}
                      </Button>
                    </Grid>
                    <Grid item>
                      <Button size='large' variant='contained' color='primary' onClick={handleCreate}>
                        {TraduccionPages(params)!.Empresa.EmpresaSubMenu.Funciones.Guardar}
                      </Button>
                    </Grid>
                  </Grid>
                </Grid>
              </Grid>
            </Grid>
          </CardContent>
        </DialogContent>
      </Dialog>
    </>
  );
}
