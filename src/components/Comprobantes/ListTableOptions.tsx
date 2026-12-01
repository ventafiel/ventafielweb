'use client'

import React, { useState, useEffect } from 'react'

// MUI Imports
import CardContent from '@mui/material/CardContent'
import MenuItem from '@mui/material/MenuItem'
import Grid from '@mui/material/Grid'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import CustomTextField from '@core/components/mui/TextField'

import type { FiltroType } from '@/types/apps/Comprobantes/Ventas'
import { useAtom } from 'jotai'
import type { formasPago/*, resFiltro*/ } from './atom'
import { ResValoresFiltro } from './atom'

export const ListTableOptions = ({
  FiltroData,
  formaPago,

  // onFiletersChange
}: {
  FiltroData: FiltroType
  title?: string
  formaPago: boolean

  // onFiletersChange: (filtros: resFiltro) => void
}) => {
  const [dataFiltro, setDataFiltro] = useState(FiltroData)

  function getMonthsList() {
    const months = [
      { id: 1, name: 'Enero' },
      { id: 2, name: 'Febrero' },
      { id: 3, name: 'Marzo' },
      { id: 4, name: 'Abril' },
      { id: 5, name: 'Mayo' },
      { id: 6, name: 'Junio' },
      { id: 7, name: 'Julio' },
      { id: 8, name: 'Agosto' },
      { id: 9, name: 'Septiembre' },
      { id: 10, name: 'Octubre' },
      { id: 11, name: 'Noviembre' },
      { id: 12, name: 'Diciembre' }
    ]

    const currentMonthIndex = new Date().getMonth()
    const monthsList = months.slice(currentMonthIndex).concat(months.slice(0, currentMonthIndex))

    return monthsList.sort((a, b) => a.id - b.id)
  }

  function getYearsList() {
    const currentYear = new Date().getFullYear()
    const yearsList = []

    for (let i = 0; i < 15; i++) {
      yearsList.push(currentYear - i)
    }

    return yearsList
  }

  const [mesV, setMesV] = useState(String(new Date().getMonth() + 1))
  const [anioV, setAnioV] = useState(String(new Date().getFullYear()))
  const [sucursalV, setSucursalV] = useState('Todos')
  const [terminalV, setTerminalV] = useState('Todos')
  const [operarioV, setOperarioV] = useState('Todos')
  const [clienteV, setClienteV] = useState('Todos')
  const [productoV, setProductoV] = useState('Todos')
  const [tipoFacturaV, setTipoFacturaV] = useState('Todos')
  const [formaPagoV, setFormaPagoV] = useState('Todos')

  const metodosPago: formasPago[] = [
    { valor: '1', metodo: 'Efectivo', allSelected: true },
    { valor: '2', metodo: 'Cheque/Transferencia/Depósito', allSelected: true },
    { valor: '3', metodo: 'Tarjeta de Débito/Credito', allSelected: true },
    { valor: '4', metodo: 'Venta a crédito', allSelected: true },
    { valor: '6', metodo: 'Nota de crédito', allSelected: true },
    { valor: '7', metodo: 'MIXTO', allSelected: true },
    { valor: 'E', metodo: 'E', allSelected: true }
  ]

  const monthsList = getMonthsList()
  const yearsList = getYearsList()
  const [resValoresFiltro, setResValoresFiltro] = useAtom(ResValoresFiltro)

  const initFormaPago = () => {
    setResValoresFiltro(prevValue => ({
      ...prevValue,
      metodoPago: {
        metodo: String([...metodosPago].map(x => x.metodo)),
        valor: String([...metodosPago].map(x => x.valor)),
        allSelected: Boolean([...metodosPago].map(x => x.metodo))
      }
    }))
  }

  const initProductos = () => {
    setResValoresFiltro(prevValue => ({
      ...prevValue,
      producto: {
        producto: String([...(dataFiltro?.productos || [])].map(x => x.nombre)),
        allSelected: true
      }
    }))
  }

  const initTerminales = () => {
    setResValoresFiltro(prevValue => ({
      ...prevValue,
      terminal: {
        terminal: String([...(dataFiltro?.getTerminales || [])].map(x => x.terminal)),
        allSelected: true
      }
    }))
  }

  const initClientes = () => {
    setResValoresFiltro(prevValue => ({
      ...prevValue,
      nombre_cliente: {
        nombre_cliente: String([...(dataFiltro?.getClientes || [])].map(x => x.nombre)),
        allSelected: true
      }
    }))
  }

  const initOperarios = () => {
    setResValoresFiltro(prevValue => ({
      ...prevValue,
      operario: {
        operario: String([...(dataFiltro?.getOperarios || [])].map(x => x.usuario)),
        allSelected: true
      }
    }))
  }

  const initTipoFacturas = () => {
    setResValoresFiltro(prevValue => ({
      ...prevValue,
      tiposFacturas: {
        tipos: {
          tipo: String([...(dataFiltro?.tiposFacturas?.tipos || [])].map(x => x.tipo)),
          nombre: String([...(dataFiltro?.tiposFacturas?.tipos || [])].map(x => x.nombre)),
          allSelected: true
        }
      }
    }))
  }

  const initSucursales = () => {
    setResValoresFiltro(prevValue => ({
      ...prevValue,
      rnc: {
        rnc: String([...(dataFiltro?.sucursales || [])].map(x => x.rnc)),
        allSelected: true
      }
    }))
  }

  const handleResetFilters = () => {
    const currentYear = String(new Date().getFullYear())
    const currentMonth = String(new Date().getMonth() + 1)

    setAnioV(currentYear)
    setMesV(currentMonth)
    setSucursalV('Todos')
    setTerminalV('Todos')
    setOperarioV('Todos')
    setClienteV('Todos')
    setProductoV('Todos')
    setTipoFacturaV('Todos')
    setFormaPagoV('Todos')

    initSucursales()
    initTerminales()
    initOperarios()
    initClientes()
    initProductos()
    initTipoFacturas()
    initFormaPago()

    setResValoresFiltro(prev => ({
      ...prev,
      anio: currentYear,
      mes: currentMonth,
      page: 1
    }))
  }

  useEffect(() => {
    setDataFiltro(FiltroData)
  }, [FiltroData])

  useEffect(() => {
    setResValoresFiltro({
      producto: {
        producto: String([...(dataFiltro?.productos || [])].map(x => x.nombre)),
        allSelected: true
      },
      operario: {
        operario: String([...(dataFiltro?.getOperarios || [])].map(x => x.usuario)),
        allSelected: true
      },
      terminal: {
        terminal: String([...(dataFiltro?.getTerminales || [])].map(x => x.terminal)),
        allSelected: true
      },
      nombre_cliente: {
        nombre_cliente: String([...(dataFiltro?.getClientes || [])].map(x => x.nombre)),
        allSelected: true
      },
      tiposFacturas: {
        tipos: {
          tipo: String([...(dataFiltro?.tiposFacturas?.tipos || [])].map(x => x.tipo)),
          nombre: String([...(dataFiltro?.tiposFacturas?.tipos || [])].map(x => x.nombre)),
          allSelected: true
        }
      },
      rnc: {
        rnc: String([...(dataFiltro?.sucursales || [])].map(x => x.rnc)),
        allSelected: true
      },
      metodoPago: {
        metodo: String([...metodosPago].map(x => x.metodo)),
        valor: String([...metodosPago].map(x => x.valor)),
        allSelected: Boolean([...metodosPago].map(x => x.metodo))
      },
      mes: mesV,
      anio: anioV,
      page: 1,
      rows: 10
    })
  }, [FiltroData, dataFiltro])

  useEffect(() => {

    // onFiletersChange(resValoresFiltro);
  }, [resValoresFiltro])

  return (
    <CardContent className='p-6 step-22'>
      {/* Cabecera del panel de filtros */}
      <div className='flex items-center justify-between mb-5 flex-wrap gap-2'>
        <div className='flex items-center gap-2'>
          <i className='tabler-filter text-primary text-2xl' />
          <div>
            <Typography variant='h6' className='font-bold leading-tight' color='text.primary'>
              Filtros de comprobantes
            </Typography>
            <Typography variant='caption' color='text.secondary'>
              Ajusta los criterios de búsqueda para consultar tus comprobantes
            </Typography>
          </div>
        </div>
        <Button
          size='small'
          variant='tonal'
          color='secondary'
          startIcon={<i className='tabler-rotate text-lg' />}
          onClick={handleResetFilters}
        >
          Restablecer
        </Button>
      </div>

      {/* Grid 3 x 3 simétrico con los 9 filtros ocupando el 100% */}
      <Grid container spacing={4}>
        {/* 1. Año */}
        <Grid item xs={12} sm={6} md={4}>
          <CustomTextField
            select
            fullWidth
            size='small'
            label='Año'
            id='select-anio'
            value={anioV}
            onChange={e => {
              setAnioV(e.target.value)
              setResValoresFiltro(prevValue => ({
                ...prevValue,
                anio: e.target.value,
                page: 1
              }))
            }}
          >
            {yearsList.map((year, index) => (
              <MenuItem key={index} value={year}>
                {year}
              </MenuItem>
            ))}
          </CustomTextField>
        </Grid>

        {/* 2. Mes */}
        <Grid item xs={12} sm={6} md={4}>
          <CustomTextField
            select
            fullWidth
            size='small'
            label='Mes'
            id='select-month'
            value={mesV}
            onChange={e => {
              setMesV(e.target.value)
              setResValoresFiltro(prevValue => ({
                ...prevValue,
                mes: e.target.value,
                page: 1
              }))
            }}
          >
            {monthsList.map((month, index) => (
              <MenuItem key={index} value={month.id}>
                {month.name}
              </MenuItem>
            ))}
          </CustomTextField>
        </Grid>

        {/* 3. Sucursales */}
        <Grid item xs={12} sm={6} md={4}>
          <CustomTextField
            select
            fullWidth
            size='small'
            label='Sucursales'
            value={sucursalV}
            onChange={e => {
              setSucursalV(e.target.value)
              if (e.target.value === 'Todos') {
                initSucursales()
              } else {
                setResValoresFiltro(prevValue => ({
                  ...prevValue,
                  rnc: {
                    rnc: e.target.value,
                    allSelected: false
                  },
                  page: 1
                }))
              }
            }}
          >
            <MenuItem key='all' value='Todos'>
              Todas las sucursales
            </MenuItem>
            {dataFiltro?.sucursales?.map(x => (
              <MenuItem key={x.rnc || ''} value={x.rnc || ''}>
                {x.nombre}
              </MenuItem>
            ))}
          </CustomTextField>
        </Grid>

        {/* 4. Terminales */}
        <Grid item xs={12} sm={6} md={4}>
          <CustomTextField
            select
            fullWidth
            size='small'
            label='Terminales'
            value={terminalV}
            onChange={e => {
              setTerminalV(e.target.value)
              if (e.target.value === 'Todos') {
                initTerminales()
              } else {
                setResValoresFiltro(prevValue => ({
                  ...prevValue,
                  terminal: {
                    terminal: e.target.value,
                    allSelected: false
                  },
                  page: 1
                }))
              }
            }}
          >
            <MenuItem key='all' value='Todos'>
              Todas las terminales
            </MenuItem>
            {dataFiltro?.getTerminales?.map(x => (
              <MenuItem key={x.terminal} value={x.terminal}>
                {x.terminal}
              </MenuItem>
            ))}
          </CustomTextField>
        </Grid>

        {/* 5. Operarios */}
        <Grid item xs={12} sm={6} md={4}>
          <CustomTextField
            select
            fullWidth
            size='small'
            label='Operarios'
            value={operarioV}
            onChange={e => {
              setOperarioV(e.target.value)
              if (e.target.value === 'Todos') {
                initOperarios()
              } else {
                setResValoresFiltro(prevValue => ({
                  ...prevValue,
                  operario: {
                    operario: e.target.value,
                    allSelected: false
                  },
                  page: 1
                }))
              }
            }}
          >
            <MenuItem key='all' value='Todos'>
              Todos los operarios
            </MenuItem>
            {dataFiltro?.getOperarios?.map(x => (
              <MenuItem key={x.usuario} value={x.usuario}>
                {x.usuario}
              </MenuItem>
            ))}
          </CustomTextField>
        </Grid>

        {/* 6. Clientes */}
        <Grid item xs={12} sm={6} md={4}>
          <CustomTextField
            select
            fullWidth
            size='small'
            label='Clientes'
            value={clienteV}
            onChange={e => {
              setClienteV(e.target.value)
              if (e.target.value === 'Todos') {
                initClientes()
              } else {
                setResValoresFiltro(prevValue => ({
                  ...prevValue,
                  nombre_cliente: {
                    nombre_cliente: e.target.value,
                    allSelected: false
                  },
                  page: 1
                }))
              }
            }}
          >
            <MenuItem key='all' value='Todos'>
              Todos los clientes
            </MenuItem>
            {dataFiltro?.getClientes?.map(x => (
              <MenuItem key={x.nombre} value={x.nombre}>
                {x.nombre}
              </MenuItem>
            ))}
          </CustomTextField>
        </Grid>

        {/* 7. Productos */}
        <Grid item xs={12} sm={6} md={4}>
          <CustomTextField
            select
            fullWidth
            size='small'
            label='Productos'
            value={productoV}
            onChange={e => {
              setProductoV(e.target.value)
              if (e.target.value === 'Todos') {
                initProductos()
              } else {
                setResValoresFiltro(prevValue => ({
                  ...prevValue,
                  producto: {
                    producto: e.target.value,
                    allSelected: false
                  },
                  page: 1
                }))
              }
            }}
          >
            <MenuItem key='Todos' value='Todos'>
              Todos los productos
            </MenuItem>
            {dataFiltro?.productos?.map(x => (
              <MenuItem key={x.nombre} value={x.nombre}>
                {x.nombre}
              </MenuItem>
            ))}
          </CustomTextField>
        </Grid>

        {/* 8. Tipos de Facturas */}
        <Grid item xs={12} sm={6} md={4}>
          <CustomTextField
            select
            fullWidth
            size='small'
            label='Tipos de Facturas'
            value={tipoFacturaV}
            onChange={e => {
              setTipoFacturaV(e.target.value)
              if (e.target.value === 'Todos') {
                initTipoFacturas()
              } else {
                const values: string[] = e.target.value.split(',')
                setResValoresFiltro(prevValue => ({
                  ...prevValue,
                  tiposFacturas: {
                    tipos: {
                      nombre: values[0],
                      tipo: values[1],
                      allSelected: false
                    }
                  },
                  page: 1
                }))
              }
            }}
          >
            <MenuItem key='all' value='Todos'>
              Todos los tipos
            </MenuItem>
            {dataFiltro?.tiposFacturas?.tipos?.map(x => (
              <MenuItem key={x.tipo} value={`${x.nombre},${x.tipo}`}>
                {x.nombre}
              </MenuItem>
            ))}
          </CustomTextField>
        </Grid>

        {/* 9. Formas de pago */}
        {formaPago && (
          <Grid item xs={12} sm={6} md={4}>
            <CustomTextField
              select
              fullWidth
              size='small'
              label='Formas de pago'
              value={formaPagoV}
              onChange={e => {
                setFormaPagoV(e.target.value)
                if (e.target.value === 'Todos') {
                  initFormaPago()
                } else {
                  const values: string[] = e.target.value.split(',')
                  setResValoresFiltro(prevValue => ({
                    ...prevValue,
                    metodoPago: {
                      metodo: values[1],
                      valor: values[0],
                      allSelected: false
                    },
                    page: 1
                  }))
                }
              }}
            >
              <MenuItem key='all' value='Todos'>
                Todas las formas de pago
              </MenuItem>
              {metodosPago.map(x => (
                <MenuItem key={x.valor} value={`${x.valor},${x.metodo}`}>
                  {x.metodo}
                </MenuItem>
              ))}
            </CustomTextField>
          </Grid>
        )}
      </Grid>
    </CardContent>
  )
}
