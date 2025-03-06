'use client';

import Image from 'next/image';
import { Card, CardContent, Typography, TextField, Button, Box } from '@mui/material';
import { useSearchParams } from 'next/navigation';
import { useRouter } from 'next/navigation';
import Alert from '@mui/material/Alert';
import { useEffect, useState } from 'react';
import { PostReferidosInvitado } from '@/libs/MiEmpresaApi/ReferidosInvitado';

const SharePage = () => {
  const params = useSearchParams();
  const router = useRouter();

  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [alert, setAlert] = useState<{ message: string; severity: 'success' | 'error' | 'info' | 'warning' } | null>(null);

  // Función para extraer los números de la clave de seguridad
  const extractIdsFromKey = (securityKey: string | null) => {
    if (!securityKey || !securityKey.includes('-')) return null;

    const [usuarioId, empresaId] = securityKey.split('-').map((id) => id.replace(/\D/g, ''));

    return { usuarioId, empresaId };
  };


  useEffect(() => {
    const securityKey = params.get('securityKey');
    const ids = extractIdsFromKey(securityKey);

    console.log('Security Key:', securityKey); // Depuración
    console.log('Extracted IDs:', ids); // Depuración

    if (!securityKey || !ids) {
      setAlert({ message: 'La clave de seguridad no es válida.', severity: 'error' });
      router.push('/'); 
    }
  }, [params, router]);

  const handleOnclick = async () => {
    const securityKey = params.get('securityKey');
    const ids = extractIdsFromKey(securityKey);

    if (!ids || !ids.usuarioId || !ids.empresaId) {
      setAlert({ message: 'La clave de seguridad no es válida o los IDs están incompletos.', severity: 'error' });
      
return;
    }

    const { usuarioId, empresaId } = ids;

    const payload = {
      nombre,
      email,
      usuarioId,
      empresaId,
    };

    try {
      const result = await PostReferidosInvitado(payload);

      if (result.status === 200) {
        setAlert({ message: 'Agregado correctamente', severity: 'success' });
        setTimeout(() => {
          router.push('/');
        }, 3000);
      } else {
        setAlert({
          message: result.message || 'Error al agregar los datos. Inténtalo nuevamente.',
          severity: 'error',
        });
      }
    } catch (error) {
      setAlert({
        message: 'Ocurrió un error al enviar los datos. Por favor, verifica la conexión.',
        severity: 'error',
      });
    } finally {
      setTimeout(() => {
        setAlert(null);
      }, 5000);
    }
  };

  return (
    <>
      {alert && (
        <div className="fixed top-0 left-0 right-0 z-50 p-4 flex justify-center pointer-events-none">
          <Alert className="pointer-events-auto" variant="filled" severity={alert.severity}>
            {alert.message}
          </Alert>
        </div>
      )}

      <div
        className="w-screen h-screen bg-cover bg-center bg-no-repeat flex justify-center items-center"
        style={{ backgroundImage: 'url(/images/ResetPassword.png)' }}
      >
        <Card className="w-96 p-6 shadow-lg">
          <CardContent>
            <Box className="flex justify-center mb-4">
              <Image src="/images/Logo/1.png" width={150} height={50} alt="Logo" />
            </Box>
            <Typography variant="h5" component="h2" align="center" gutterBottom>
              Enviar correo
            </Typography>
            <TextField
              label="Nombre"
              value={nombre}
              type="text"
              onChange={(e) => setNombre(e.target.value)}
              fullWidth
              className="mb-4"
            />
            <TextField
              label="Correo"
              value={email}
              type="text"
              onChange={(e) => setEmail(e.target.value)}
              fullWidth
              className="mb-6"
            />
            <Button variant="contained" color="primary" fullWidth onClick={handleOnclick}>
              Enviar
            </Button>
          </CardContent>
        </Card>
      </div>
    </>
  );
};

export default SharePage;
