'use client';

import Image from 'next/image';
import { Card, CardContent, Typography, Box } from '@mui/material';
import { GetEmpresaLinkID } from '@/libs/MiEmpresaApi/ReferidosInvitado';
import { useEffect, useState } from 'react';
import Alert from '@mui/material/Alert';

interface Props {
  params: {
    id: string;
  }
}

interface AppLinks {
  AppleLink: string;
  AndroidLink: string;
}

export default function OrderIDPage({ params }: Props) {
  const { id } = params;
  const [links, setLinks] = useState<AppLinks | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [alert, setAlert] = useState<{ message: string; severity: 'success' | 'error' | 'info' | 'warning' } | null>(null);
  const [isAppleDevice, setIsAppleDevice] = useState<boolean | null>(null);
  const [isAndroidDevice, setIsAndroidDevice] = useState<boolean | null>(null);

  useEffect(() => {
    // Detectar el tipo de dispositivo
    const userAgent = window.navigator.userAgent.toLowerCase();
    const isApple = /iphone|ipad|ipod|macintosh/.test(userAgent);
    const isAndroid = /android/.test(userAgent);

    setIsAppleDevice(isApple);
    setIsAndroidDevice(isAndroid);

    // Fetch de los enlaces
    const fetchLinks = async () => {
      try {
        const response = await GetEmpresaLinkID({ empresaid: id });
       

        if (response.success && response.data) {
          setLinks(response.data);
        } else {
          setError('No se encontraron los enlaces para esta empresa');
          setAlert({ message: 'No se encontraron los enlaces para esta empresa', severity: 'error' });
        }
      } catch (err) {
        
        setError('Error al cargar los enlaces de las aplicaciones');
        setAlert({ message: 'Error al cargar los enlaces de las aplicaciones', severity: 'error' });
      } finally {
        setLoading(false);
      }
    };

    fetchLinks();
  }, [id]);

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
        <Card className="max-w-md w-full p-8 shadow-lg" style={{ backgroundColor: '#1F2937', color: 'white' }}>
          <CardContent>
            <Box className="flex justify-center mb-6">
              <Image
                src="/images/LogoVentafielTechnologiesBlue.png"
                width={200}
                height={70}
                alt="Logo"
                quality={100}
              />
            </Box>

            <Typography variant="h4" component="h1" align="center" gutterBottom style={{ color: 'white', marginBottom: '2rem' }}>
              Descargar aplicación
            </Typography>

            {loading && (
              <Typography variant="body1" align="center" className="my-4" style={{ color: 'white' }}>
                Cargando enlaces de descarga...
              </Typography>
            )}

            {error && !loading && (
              <Typography variant="body1" align="center" className="my-4 text-red-500">
                {error}
              </Typography>
            )}

            {links && !loading && (
              <div className="flex flex-col space-y-8 mt-6 items-center">
                {links.AppleLink && isAppleDevice && (
                  <a
                    href={links.AppleLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block w-full max-w-xs hover:opacity-90 transition-opacity"
                  >
                    <Image
                      src="/images/app-store-badge.png"
                      width={1500}
                      height={1500}
                      alt="Download on the App Store"
                      quality={100}
                      priority
                      className="w-full h-auto"
                    />
                  </a>
                )}

                {links.AndroidLink && isAndroidDevice && (
                  <a
                    href={links.AndroidLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block w-full max-w-xs hover:opacity-90 transition-opacity"
                  >
                    <Image
                      src="/images/google-play-badge.png"
                      width={1500}
                      height={1500}
                      alt="Get it on Google Play"
                      quality={100}
                      priority
                      className="w-full h-auto"
                    />
                  </a>
                )}

                {/* Mostrar ambos si no se detecta un dispositivo específico */}
                {links && isAppleDevice === false && isAndroidDevice === false && (
                  <>
                    {links.AppleLink && (
                      <a
                        href={links.AppleLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block w-full max-w-xs hover:opacity-90 transition-opacity"
                      >
                        <Image
                          src="/images/app-store-badge.png"
                          width={1500}
                          height={1500}
                          alt="Download on the App Store"
                          quality={100}
                          priority
                          className="w-full h-auto"
                        />
                      </a>
                    )}
                    {links.AndroidLink && (
                      <a
                        href={links.AndroidLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block w-full max-w-xs hover:opacity-90 transition-opacity"
                      >
                        <Image
                          src="/images/google-play-badge.png"
                          width={1500}
                          height={1500}
                          alt="Get it on Google Play"
                          quality={100}
                          priority
                          className="w-full h-auto"
                        />
                      </a>
                    )}
                  </>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
