'use client';
import React, { useState } from 'react';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Grid from '@mui/material/Grid';
import CustomTextField from '@core/components/mui/TextField';
import AppReactDatepicker from '@/libs/styles/AppReactDatepicker';
import ConsumoGiftcardTable, { type ConsumoGiftcardData } from '../GiftcardsTable/ConsumoGiftcardTable';
import {GetConsumoGiftcard } from '@/libs/GiftCardCApi/GiftCardsRequest'
import { MenuItem } from '@mui/material';

// Utility function to format large numbers
const formatNumber = (num: number): string => {
  if (num >= 1_000_000_000) {
    return `${(num / 1_000_000_000).toFixed(1)}B`;
  } else if (num >= 1_000_000) {
    return `${(num / 1_000_000).toFixed(1)}M`;
  } else if (num >= 1_000) {
    return `${(num / 1_000).toFixed(1)}K`;
  } else {
    return num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
};

const ConsumoGiftcard = () => {
  const today = new Date();

  const formatDateForApi = (date: Date | null): string => {
    if (!date) return '';
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    
    return `${year}-${month}-${day}`;
  };

  // Get empresaId from localStorage
  const Values = JSON.parse(localStorage.getItem('Values')!);
  const empresaId = Values?.empresaId;

  // States
  const [data, setData] = useState<ConsumoGiftcardData[]>([]);
  const [globalFilter, setGlobalFilter] = useState('');
  const [dateInicio, setDateInicio] = useState<Date | null>(today);
  const [dateFin, setDateFin] = useState<Date | null>(today);

  const [params, setParams] = useState({
    numeroTarjeta: '',
    fechaInicio: formatDateForApi(today),
    fechaFin: formatDateForApi(today),
    rows: 10,
    page: 1,
    total: '0',
  });

  // Fetch data from API
  const fetchData = async () => {
    try {
      if (!params.fechaInicio || !params.fechaFin) {
        throw new Error('Faltan fechas de inicio o fin');
      }

      if (!empresaId) {
        
        throw new Error('No se encontró empresaId en localStorage');
      }

      const apiParams = {
        empresaId: Number(empresaId), // Ensure it's a number
        tarjetaId: params.numeroTarjeta || '', // Empty string for all
        fechaInicio: params.fechaInicio,
        fechaFin: params.fechaFin,
      };

      const response = await GetConsumoGiftcard(apiParams);

      // Log the API response (already logged in fetch, but keeping for clarity)
      console.log('API Response in Component:', response);

      // Ensure response matches ConsumoGiftcardData
      setData(response);
      setParams((prev) => ({
        ...prev,
        total: response.length.toString(),
      }));
    } catch (error) {
      console.error('Error fetching consumo giftcard data:', error);
      setData([]);
      setParams((prev) => ({ ...prev, total: '0' }));
    }
  };

  const handleInputChange = (field: keyof typeof params, value: string | Date | null) => {
    setParams((prevData) => ({
      ...prevData,
      [field]: value !== null ? (value instanceof Date ? formatDateForApi(value) : value) : '',
    }));

    if (field === 'fechaInicio') {
      setDateInicio(value instanceof Date ? value : null);
    }

    if (field === 'fechaFin') {
      setDateFin(value instanceof Date ? value : null);
    }

    if (field === 'numeroTarjeta') {
      setGlobalFilter(value as string);
    }
  };

  // Function to export to Excel
  const exportToExcel = async () => {
    const XLSX = await import('xlsx');
    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(workbook, worksheet, 'ConsumoGiftcard');
    XLSX.writeFile(workbook, 'ConsumoGiftcard.xlsx');
  };

  // Calculate total amount
  const totalAmount = data.reduce((sum, item) => sum + item.monto, 0);

  return (
    <div>
      <Card sx={{ borderRadius: 1, boxShadow: '0 2px 10px 0 rgba(0,0,0,0.06)', mb: 4 }}>
        <CardContent sx={{ p: 3 }}>
          {/* Header with title and summary */}
          <Grid container spacing={2}>
            <Grid
              item
              xs={12}
              sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}
            >
              <Typography variant="h5" component="h2" sx={{ fontWeight: 500, fontSize: 24 }}>
                Consumo Giftcard
              </Typography>

              {/* Summary Cards */}
              <div style={{ display: 'flex', gap: '16px' }}>
                <Card
                  sx={{
                    width: '160px',
                    height: '72px',
                    borderRadius: 2,
                    boxShadow: '0 2px 6px 0 rgba(0,0,0,0.05)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '16px',
                  }}
                >
                  <div>
                    <Typography variant="h5" component="div" sx={{ fontWeight: 500, fontSize: '18px' }}>
                      {data.length}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ fontSize: '12px' }}>
                      Consumos
                    </Typography>
                  </div>
                  <div
                    style={{
                      backgroundColor: 'rgba(0, 188, 212, 0.1)',
                      width: '40px',
                      height: '40px',
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <span className="tabler-ticket" style={{ fontSize: '20px', color: '#00bcd4' }} />
                  </div>
                </Card>

                <Card
                  sx={{
                    width: '160px',
                    height: '72px',
                    borderRadius: 2,
                    boxShadow: '0 2px 6px 0 rgba(0,0,0,0.05)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '16px',
                  }}
                >
                  <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    <Typography
                      variant="h5"
                      component="div"
                      sx={{
                        fontWeight: 500,
                        fontSize: '18px',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                      title={`$${totalAmount.toLocaleString('en-US', {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}`}
                    >
                      ${formatNumber(totalAmount)}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ fontSize: '12px' }}>
                      Total General
                    </Typography>
                  </div>
                  <div
                    style={{
                      backgroundColor: 'rgba(244, 67, 54, 0.1)',
                      width: '40px',
                      height: '40px',
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <span className="tabler-currency-dollar" style={{ fontSize: '20px', color: '#f44336' }} />
                  </div>
                </Card>
              </div>
            </Grid>

            {/* Filters */}
            <Grid item xs={12} md={4}>
              <CustomTextField
                fullWidth
                label="Número de Tarjeta"
                value={params.numeroTarjeta}
                onChange={(e) => handleInputChange('numeroTarjeta', e.target.value)}
                size="small"
              />
            </Grid>

            <Grid item xs={12} md={4}>
              <AppReactDatepicker
                selected={dateInicio}
                boxProps={{ className: 'is-full' }}
                id="fecha-inicio"
                onChange={(date: Date | null) => handleInputChange('fechaInicio', date)}
                customInput={<CustomTextField fullWidth label="Fecha Inicio" size="small" />}
              />
            </Grid>

            <Grid item xs={12} md={4}>
              <AppReactDatepicker
                selected={dateFin}
                boxProps={{ className: 'is-full' }}
                id="fecha-fin"
                onChange={(date: Date | null) => handleInputChange('fechaFin', date)}
                customInput={<CustomTextField fullWidth label="Fecha Fin" size="small" />}
              />
            </Grid>
          </Grid>

          {/* Buttons aligned to the right */}
          <CardContent className="flex justify-between flex-col items-start md:items-center md:flex-row gap-4">
            <div className="flex items-center gap-2">
              <CustomTextField
                select
                value={params.rows}
                onChange={(e) => setParams((prev) => ({ ...prev, rows: Number(e.target.value), page: 1 }))}
                sx={{ width: '70px' }}
              >
                <MenuItem value="10">10</MenuItem>
                <MenuItem value="25">25</MenuItem>
                <MenuItem value="50">50</MenuItem>
                <MenuItem value="100">100</MenuItem>
              </CustomTextField>
            </div>
            <div className="flex flex-col sm:flex-row is-full sm:is-auto items-start sm:items-center gap-4">
              <Button variant="outlined" onClick={fetchData}>
                Buscar
              </Button>
              <Button
                variant="contained"
                startIcon={<i className="tabler-download" />}
                onClick={exportToExcel}
                disabled={data.length === 0}
              >
                Exportar a Excel
              </Button>
            </div>
          </CardContent>

          {/* Table */}
          <ConsumoGiftcardTable
            data={data}
            globalFilter={globalFilter}
            setGlobalFilter={setGlobalFilter}
            params={params}
            setParams={setParams}
          />
        </CardContent>
      </Card>
    </div>
  );
};

export default ConsumoGiftcard;