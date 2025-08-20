'use client';

import React from 'react';
import {
  Card,
  CardContent,
  Typography,
  Grid,
  Box
} from '@mui/material';
import { styled } from '@mui/material/styles';

// Third-party Imports
import classnames from 'classnames';

// Component Imports
import CustomAvatar from '@core/components/mui/Avatar';

const StyledStatusCard = styled(Card)<{ statuscolor: string }>(({ theme }) => ({
  height: '140px',
  transition: 'all 0.3s ease-in-out',
  cursor: 'pointer',
  borderRadius: '8px',
  position: 'relative',
  overflow: 'hidden',
  border: `1px solid ${theme.palette.divider}`,
  display: 'flex',
  flexDirection: 'column',
  '&:hover': {
    transform: 'translateY(-2px)',
    boxShadow: theme.shadows[8],
  }
}));

interface StatusCardData {
  id: string;
  color: 'info' | 'warning' | 'primary' | 'secondary' | 'success' | 'error';
  label: string;
  count: number;
  icon: string;
}

interface AppStatusCounts {
  sinIniciar?: number;
  enDiseno?: number;
  enPersonalizacion?: number;
  pruebaGoogleIos?: number;
  produccionGoogle?: number;
  produccionIos?: number;
  produccionGoogleIos?: number;
}

interface AppStatusGridProps {
  counts?: AppStatusCounts;
}

const AppStatusGrid: React.FC<AppStatusGridProps> = ({ 
  counts,
}) => {

  const defaultData: StatusCardData[] = [
    {
      id: 'sin-iniciar',
      color: 'info', 
      label: ' Apps sin Iniciar',
      count: counts?.sinIniciar || 0,
      icon: 'tabler-clock-pause'
    },
    {
      id: 'en-diseno',
      color: 'warning', 
      label: 'Fase de Diseño',
      count: counts?.enDiseno || 0,
      icon: 'tabler-palette'
    },
    {
      id: 'en-personalizacion',
      color: 'primary', 
      label: 'Fase de Personalización',
      count: counts?.enPersonalizacion || 0,
      icon: 'tabler-settings'
    },
    {
      id: 'prueba-google-ios',
      color: 'secondary', 
      label: 'Prueba Google/IOS',
      count: counts?.pruebaGoogleIos || 0,
      icon: 'tabler-device-mobile'
    },
    {
      id: 'produccion-google',
      color: 'info', 
      label: 'Producción Google',
      count: counts?.produccionGoogle || 0,
      icon: 'tabler-brand-google-play'
    },
    {
      id: 'produccion-ios',
      color: 'error', 
      label: 'Producción IOS',
      count: counts?.produccionIos || 0,
      icon: 'tabler-brand-apple'
    },
    {
      id: 'produccion-google-ios',
      color: 'success', 
      label: 'Prod. Google/IOS',
      count: counts?.produccionGoogleIos || 0,
      icon: 'tabler-check'
    }
  ];

  const cardData = defaultData;


  const StatusCard = ({ item }: { item: StatusCardData }) => (
    <Grid item xs={6} sm={4} md={3} lg={12/7} key={item.id}>
      <StyledStatusCard 
        statuscolor="transparent"
      >
        <CardContent sx={{ height: '100%', display: 'flex', flexDirection: 'column', p: 2 }}>
          <div className='flex items-center gap-4' style={{ minHeight: '40px' }}>
            <CustomAvatar size={30} color={item.color} skin='light' variant='rounded'>
              <i className={classnames(item.icon, 'text-[18px]')} />
            </CustomAvatar>
            <Typography variant='body2' sx={{ flexGrow: 1, textAlign: 'center', lineHeight: 1.2 }}>
              {item.label}
            </Typography>
          </div>

          <div className='flex flex-col gap-1 items-center' style={{ marginTop: 'auto', paddingTop: '8px' }}>
            <Typography variant='body2' color='text.disabled' align='center'>
              Aplicaciones:
            </Typography>
            <Typography
              variant='h6'
              color='text.primary'
              fontWeight='bold'
              align='center'
            >
              {item.count}
            </Typography>
          </div>
        </CardContent>
      </StyledStatusCard>
    </Grid>
  );

  return (
    <Box sx={{ width: '100%' }}>
      <Grid container spacing={2}>
        {cardData.map((item) => (
          <StatusCard key={item.id} item={item} />
        ))}
      </Grid>
    </Box>
  );
};

export default AppStatusGrid;
