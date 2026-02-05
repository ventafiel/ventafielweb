'use client'

import React, { useState, useMemo } from 'react'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import Grid from '@mui/material/Grid'
import CustomTextField from '@core/components/mui/TextField'
import { formatNumberInput, parseNumberInput } from '@/utils/formatNumberInput'
import AppReactDatepicker from '@/libs/styles/AppReactDatepicker'
import BoletoTable, { type BoletoData } from '../GiftcardsTable/BoletoTable'
import IconButton from '@mui/material/IconButton'
import { GetObtenerBoletos } from '@/libs/GiftCardCApi/GiftBoletoRequest'
import { MenuItem } from '@mui/material'

const BoletoComponent = () => {

  const formatDateForApi = (date: Date) => {
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')

    return `${year}-${month}-${day}`
  }

  // Estados
  const [data, setData] = useState<BoletoData[]>([])
  const [globalFilter, setGlobalFilter] = useState('') 
  const [boletoFilter, setBoletoFilter] = useState('') 
  const [estatusFilter, setEstatusFilter] = useState('') 
  const [dateCreacion, setDateCreacion] = useState<Date | null>(null)

  const [params, setParams] = useState({
    numeroTarjeta: '',
    fechaCreacion: '',
    rows: 10,
    page: 1,
    total: '0'
  })

  // Get empresaId from localStorage
  const Values = JSON.parse(localStorage.getItem('Values') || '{}')
  const empresaId = Values?.empresaId || 0 // Fallback to 0

  // Fetch data from API
  const fetchData = async () => {
    try {
      // Convert numeroTarjeta to number, default to 0 if empty
      const tarjetaId = params.numeroTarjeta ? Number(params.numeroTarjeta) : 0

      // Call the API with parameters
      const response = await GetObtenerBoletos({
        tarjetaId, // Pass as number
        empresaId: Number(empresaId),
        fecha_creacion: params.fechaCreacion || ''
      })

      // Map API response to BoletoData type
      const mappedData: BoletoData[] = response.map((item: any) => ({
        tarjetaid: item.tarjetaid,
        boleto: item.boleto,
        fecha_creacion: item.fecha_creacion,
        status: item.status,
        ncf: item.ncf
      }))

      setData(mappedData)
      setParams(prev => ({
        ...prev,
        total: mappedData.length.toString()
      }))
    } catch (error) {
      console.error('Error fetching boleto data:', error)
      setData([])
      setParams(prev => ({
        ...prev,
        total: '0'
      }))
    }
  }

 
  const filteredData = useMemo(() => {
    let result = data

    if (boletoFilter) {
      result = result.filter(item =>
        item.boleto.toLowerCase().includes(boletoFilter.toLowerCase())
      )
    }

    if (estatusFilter) {
      result = result.filter(item => item.status === estatusFilter)
    }
    
    return result

  }, [data, boletoFilter, estatusFilter])

  const handleInputChange = (
    field: keyof typeof params | 'boletoFilter' | 'estatusFilter',
    value: string | Date | null
  ) => {
    if (field === 'numeroTarjeta' && typeof value === 'string') {
      // Allow only digits or empty
      if (value && !/^\d*$/.test(value)) return
      setGlobalFilter(value)
      setParams(prev => ({ ...prev, numeroTarjeta: value }))
    } else if (field === 'fechaCreacion') {
      if (!value) {
        setParams(prev => ({ ...prev, fechaCreacion: '' }))
        setDateCreacion(null)
      } else {
        const formattedDate = value instanceof Date ? formatDateForApi(value) : String(value)

        setParams(prev => ({ ...prev, fechaCreacion: formattedDate }))
        setDateCreacion(value instanceof Date ? value : null)
      }
    } else if (field === 'boletoFilter') {
      setBoletoFilter(value as string)
    } else if (field === 'estatusFilter') {
      setEstatusFilter(value as string)
    } else {
      setParams(prev => ({
        ...prev,
        [field]: value !== null ? value.toString() : ''
      }))
    }
  }

  // Función para exportar a Excel
  const exportToExcel = () => {
    import('xlsx').then(XLSX => {
      const worksheet = XLSX.utils.json_to_sheet(filteredData)
      const workbook = XLSX.utils.book_new()

      XLSX.utils.book_append_sheet(workbook, worksheet, 'Boletos')
      XLSX.writeFile(workbook, 'Boletos.xlsx')
    })
  }

  return (
    <div>
      <Card sx={{ borderRadius: 1, boxShadow: '0 2px 10px 0 rgba(0,0,0,0.06)', mb: 4 }}>
        <CardContent sx={{ p: 3 }}>
          {/* Header with title and count */}
          <Grid container spacing={2}>
            <Grid item xs={12} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
              <Typography variant="h5" component="h2" sx={{ fontWeight: 500, fontSize: 50 }}>
                Boletos
              </Typography>
              <Card 
                sx={{ 
                  bgcolor: 'background.paper', 
                  borderRadius: 2,
                  display: 'flex', 
                  alignItems: 'center',
                  px: 12, 
                  py: 4,   
                  boxShadow: '0 3px 10px 0 rgba(0,0,0,0.1)',
                  minWidth: '100px',  
                  minHeight: '40px'    
                }}
              >
                <Typography 
                  variant="h6" 
                  color="text.secondary" 
                  sx={{ 
                    display: 'flex', 
                    flexDirection: 'column', 
                    alignItems: 'center',
                    '& span:first-of-type': {
                      fontSize: '2rem',
                      fontWeight: 'bold',
                      color: 'text.primary'
                    },
                    '& span:last-of-type': {
                      fontSize: '1.2rem'
                    }
                  }}
                >
                  <span>{filteredData.length}</span>
                  <span>Boletos</span>
                </Typography>
                <IconButton 
                  size="large" 
                  sx={{ 
                    color: '#f04438', 
                    ml: 6,
                    width: '50px',
                    height: '50px'
                  }}
                >
                  <span className="tabler-ticket" style={{ fontSize: '2.2rem' }} />
                </IconButton>
              </Card>
            </Grid>

            {/* Filtros */}
            <Grid item xs={12} md={4}>
              <CustomTextField
                fullWidth
                label='Número de Tarjeta'
                value={formatNumberInput(Number(params.numeroTarjeta) || 0)}
                onChange={e => handleInputChange('numeroTarjeta', String(parseNumberInput(e.target.value)))}
                size="small"
                type="text"
              />
            </Grid>

            <Grid item xs={12} md={4}>
              <CustomTextField
                fullWidth
                label='Número de Boleto'
                value={boletoFilter}
                onChange={e => handleInputChange('boletoFilter', e.target.value)}
                size="small"
              />
            </Grid>

            <Grid item xs={12} md={4}>
              <AppReactDatepicker
                selected={dateCreacion}
                boxProps={{ className: 'is-full' }}
                id='fecha-creacion'
                onChange={(date: Date | null) => handleInputChange('fechaCreacion', date)}
                customInput={<CustomTextField fullWidth label='Fecha Creación' size="small" />}
              />
            </Grid>

            <Grid item xs={12} md={4}>
              <CustomTextField
                select
                fullWidth
                label='Estado'
                value={estatusFilter}
                onChange={e => handleInputChange('estatusFilter', e.target.value)}
                size="small"
              >
                <MenuItem value=''>Todos</MenuItem>
                <MenuItem value='Activo'>Activo</MenuItem>
                <MenuItem value='Inactivo'>Inactivo</MenuItem>
              </CustomTextField>
            </Grid>
            
            <Grid item xs={12} md={4} />
          </Grid>

          {/* Botones alineados a la derecha */}
          <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-4'>
            <div className='flex items-center gap-2'>
              <CustomTextField
                select
                value={params.rows}
                onChange={e => setParams(prev => ({ ...prev, rows: Number(e.target.value), page: 1 }))}
                sx={{ width: '70px' }}
              >
                <MenuItem value='10'>10</MenuItem>
                <MenuItem value='25'>25</MenuItem>
                <MenuItem value='50'>50</MenuItem>
                <MenuItem value='100'>100</MenuItem>
              </CustomTextField>
            </div>
            <div className='flex flex-col sm:flex-row is-full sm:is-auto items-start sm:items-center gap-4'>
              <Button variant='contained' onClick={fetchData}>
                Buscar
              </Button>
              <Button
                variant='contained'
                startIcon={<i className='tabler-download' />}
                onClick={exportToExcel}
              >
                Exportar
              </Button>
            </div>
          </CardContent>

          {/* Tabla */}
          <BoletoTable
            data={filteredData}
            globalFilter={globalFilter}
            setGlobalFilter={setGlobalFilter}
            params={params}
            setParams={setParams}
          />

          {/* Totales con ícono */}
          <CardContent>
            <Typography variant='body1' sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <i className='tabler-ticket' />
              Boletos: {filteredData.length}
            </Typography>
          </CardContent>
        </CardContent>
      </Card>
    </div>
  )
}

export default BoletoComponent