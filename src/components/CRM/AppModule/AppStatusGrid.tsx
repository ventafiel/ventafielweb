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

const StyledStatusCard = styled(Card)<{ statuscolor: string }>(({ theme, statuscolor }) => ({
  height: '120px',
  transition: 'all 0.3s ease-in-out',
  cursor: 'pointer',
  backgroundColor: statuscolor,
  color: '#fff',
  borderRadius: '8px',
  position: 'relative',
  overflow: 'hidden',
  '&:hover': {
    transform: 'translateY(-2px)',
    boxShadow: theme.shadows[8],
  }
}));

const CountDisplay = styled(Typography)(() => ({
  fontSize: '2.5rem',
  fontWeight: 700,
  lineHeight: 1,
  textAlign: 'center',
  marginTop: '8px'
}));

const LabelDisplay = styled(Typography)(() => ({
  fontSize: '0.875rem',
  fontWeight: 600,
  textAlign: 'center',
  lineHeight: 1.1,
  opacity: 0.95
}));

interface StatusCardData {
  id: string;
  color: string;
  label: string;
  count: number;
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
      color: '#ffffffff', 
      label: 'Sin Iniciar',
      count: counts?.sinIniciar || 0
    },
    {
      id: 'en-diseno',
      color: '#ffffffff', 
      label: 'En Diseño',
      count: counts?.enDiseno || 0
    },
    {
      id: 'en-personalizacion',
      color: '#ffffffff', 
      label: 'En Personalización',
      count: counts?.enPersonalizacion || 0
    },
    {
      id: 'prueba-google-ios',
      color: '#ffffffff', 
      label: 'Prueba Google + IOS',
      count: counts?.pruebaGoogleIos || 0
    },
    {
      id: 'produccion-google',
      color: '#ffffffff', 
      label: 'Producción Google',
      count: counts?.produccionGoogle || 0
    },
    {
      id: 'produccion-ios',
      color: '#ffffffff', 
      label: 'Producción IOS',
      count: counts?.produccionIos || 0
    },
    {
      id: 'produccion-google-ios',
      color: '#ffffffff', 
      label: 'Producción Google + IOS',
      count: counts?.produccionGoogleIos || 0
    }
  ];

  const cardData = defaultData;


  const StatusCard = ({ item }: { item: StatusCardData }) => (
    <Grid item xs={6} sm={4} md={3} lg={12/7} key={item.id}>
      <StyledStatusCard 
        statuscolor={item.color}
      >
        <CardContent sx={{ p: 2, height: '100%', position: 'relative' }}>
          
          <Box sx={{ 
            display: 'flex', 
            flexDirection: 'column', 
            justifyContent: 'center', 
            alignItems: 'center', 
            height: '100%', 
            mt: 1 
          }}>
            <CountDisplay>
              {item.count.toLocaleString()}
            </CountDisplay>
            
            <LabelDisplay>
              {item.label}
            </LabelDisplay>
            
          </Box>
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
