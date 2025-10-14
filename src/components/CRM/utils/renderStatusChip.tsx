import Chip from '@mui/material/Chip';

interface StatusConfig {
  label: string;
  color?: string;
  backgroundColor?: string;
  variant?: 'filled' | 'outlined' | 'tonal';
}

export const renderStatusChip = (appStatus: number | undefined, statusLabels: string[]) => {
  if (appStatus === undefined) return null;

  const statusConfig: Record<number, StatusConfig> = {
    5: {
      label: statusLabels[1],
      color: 'grey',
      variant: 'tonal'
    },
    0: {
      label: statusLabels[2],
      color: 'info',
      variant: 'tonal'
    },
    1: {
      label: statusLabels[3],
      color: 'warning',
      variant: 'tonal'
    },
    2: {
      label: statusLabels[4],
      color: 'success',
      variant: 'tonal'
    },
    3: {
      label: statusLabels[5],
      color: 'primary',
      variant: 'tonal'
    },
    4: {
      label: statusLabels[10],
      backgroundColor: '#2196F3',
      color: 'white',
      variant: 'tonal'
    },
    6: {
      label: statusLabels[6],
      backgroundColor: '#4CAF50',
      color: 'white',
      variant: 'tonal'
    },
    7: {
      label: statusLabels[7],
      backgroundColor: '#FF9800',
      color: 'white',
      variant: 'tonal'
    },
    8: {
      label: statusLabels[8],
      backgroundColor: '#9C27B0',
      color: 'white',
      variant: 'tonal'
    },
    9: {
      label: statusLabels[9],
      backgroundColor: '#E91E63',
      color: 'white',
      variant: 'tonal'
    },
    10: {
      label: statusLabels[11],
      backgroundColor: '#ffe043',
      color: 'black',
      variant: 'tonal'
    }
  };

  const config = statusConfig[appStatus];

  if (!config) return null;

  return (
    <Chip
      sx={{
        height: 'auto',
        '& .MuiChip-label': {
          display: 'block',
          whiteSpace: 'normal',
        },
      }}
      label={config.label}
      color={config.color as any}
      style={config.backgroundColor ? {
        backgroundColor: config.backgroundColor,
        color: config.color
      } : undefined}
      variant={config.variant}
    />
  );
};
