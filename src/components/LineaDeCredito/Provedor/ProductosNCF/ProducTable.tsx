'use client'

import { useMemo, useState, useEffect } from 'react'
import { useParams } from 'next/navigation'

import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Box from '@mui/material/Box'
import Chip from '@mui/material/Chip'
import Grid from '@mui/material/Grid'
import MenuItem from '@mui/material/MenuItem'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import Typography from '@mui/material/Typography'

import OptionMenu from '@/@core/components/option-menu'
import TablePaginationComponent from '@/components/TablePaginationComponent'
import Buttonexport from '@/components/utils/Buttonexport'
import type { ProductsTypes } from '@/types/apps/Comprobantes/ProductsTypes'
import CustomTextField from '@core/components/mui/TextField'
import { CrearProducto, ActualizarProducto, EliminarProducto } from '@/libs/CreditcLine/ProductoNcfMovilRequest'

import ProductosDialog from './ProductosDialog'

type Props = {
  productosData: ProductsTypes[]
  rnc?: string
  onRefresh?: () => void
  sucursalOptions?: Array<{ rnc: string; nombre: string }>
  selectedRnc?: string
  onSucursalChange?: (rnc: string) => void
  emptyMessage?: string
}

type ProductRow = {
  id: string
  empresa: string
  codigo: string
  nombre: string
  codigoReferencia: string
  precio: number
  medida: string
  impuesto: string
  porcentajeImpuesto: string
  dividir: string
}

const toYesNo = (value: string | null | undefined) => {
  const v = String(value ?? '').trim().toLowerCase()

  if (['s', 'si', 'yes', 'y', '1', 'true'].includes(v)) return 'Si'

  return 'No'
}

const toProductRow = (item: ProductsTypes, index: number): ProductRow => ({
  id: `${item.codigo ?? index}-${index}`,
  empresa: item.rnc || 'Empresa',
  codigo: item.codigo || '-',
  nombre: item.nombre || 'Sin nombre',
  codigoReferencia: item.codigoRefencia || '-',
  precio: Number(item.precio ?? 0),
  medida: item.unidad ? String(item.unidad).trim().toLowerCase() : '-',
  impuesto: toYesNo(item.itbis),
  porcentajeImpuesto: item.monto_itbis || '0',
  dividir: toYesNo(item.dividir)
})

const ProducTable = ({
  productosData,
  rnc,
  onRefresh,
  sucursalOptions = [],
  selectedRnc = '',
  onSucursalChange,
  emptyMessage = 'No hay productos para mostrar.'
}: Props) => {
  const [medidaFilter, setMedidaFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(0)
  const [rowsPerPage, setRowsPerPage] = useState(10)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [selectedProducto, setSelectedProducto] = useState<ProductsTypes | null>(null)
  const params = useParams()
  const lang = (params?.lang as string) || 'es'
  const [dict, setDict] = useState<any>(null)

  useEffect(() => {
    let mounted = true
    
    import(`@/data/dictionaries/${lang}.json`)
      .then(mod => {
        if (mounted) setDict(mod.default || mod)
      })
      .catch(() => setDict(null))

    return () => {
      mounted = false
    }
  }, [lang])

  const t = (key: string) => {
    return (
      dict?.ProductosTabla?.[key] ?? dict?.Funciones?.[key] ?? dict?.[key] ?? key
    )
  }

  const allRows = useMemo(() => (productosData ?? []).map(toProductRow), [productosData])

  const medidaOptions = useMemo(() => {
    const map = new Map<string, string>()

    allRows.forEach(item => {
      const key = String(item.medida || '').trim().toLowerCase()
      
      if (!key || key === '-') return
      if (!map.has(key)) map.set(key, item.medida)
    })

    return ['all', ...Array.from(map.keys())]
  }, [allRows])

  const filteredRows = useMemo(() => {
    const searchText = search.trim().toLowerCase()

    return allRows.filter(row => {
      const medidaOk =
        medidaFilter === 'all' || String(row.medida || '').trim().toLowerCase() === String(medidaFilter || '').trim().toLowerCase()

      const searchOk =
        searchText.length === 0
          ? true
          : [row.codigo, row.nombre, row.codigoReferencia, row.medida].some(value =>
              value.toLowerCase().includes(searchText)
            )

      return medidaOk && searchOk
    })
  }, [allRows, medidaFilter, search])

  const paginatedRows = useMemo(() => {
    const start = page * rowsPerPage

    return filteredRows.slice(start, start + rowsPerPage)
  }, [filteredRows, page, rowsPerPage])

  const paginationTableAdapter = {
    getFilteredRowModel: () => ({ rows: filteredRows }),
    getState: () => ({
      pagination: {
        pageIndex: page,
        pageSize: rowsPerPage
      }
    }),
    setPageIndex: (pageIndex: number) => setPage(pageIndex)
  }

  const handleOpenDialog = () => {
    setSelectedProducto(null)
    setDialogOpen(true)
  }

  const handleEditProducto = (producto: ProductsTypes) => {
    setSelectedProducto(producto)
    setDialogOpen(true)
  }

  const handleCloseDialog = () => {
    setDialogOpen(false)
    setSelectedProducto(null)
  }

  const handleDeleteProducto = async (producto: ProductsTypes) => {
    try {
      await EliminarProducto({ rnc: producto.rnc || rnc || '', codigo: producto.codigo })
      onRefresh?.()
    } catch (error) {
      console.error('Error al eliminar producto:', error)
    }
  }

  const handleSaveProducto = async (producto: ProductsTypes) => {
    const selectedSucursalRnc = String(rnc || '').trim()

    const criteria = {
      rnc: selectedProducto ? producto.rnc || selectedSucursalRnc : selectedSucursalRnc,
      codigo: producto.codigo,
      nombre: producto.nombre,
      codigoRefencia: producto.codigoRefencia || '',
      precio: producto.precio,
      unidad: producto.unidad,
      itbis: producto.itbis,
      monto_itbis: producto.monto_itbis || '0',
      dividir: producto.dividir
    }

    try {
      if (selectedProducto) {
        await ActualizarProducto(criteria)
      } else {
        await CrearProducto(criteria)
      }

      handleCloseDialog()
      onRefresh?.()
    } catch (error) {
      console.error('Error al guardar producto:', error)
    }
  }

  return (
    <>
      <Grid container spacing={4}>
        <Grid item xs={12} md={4} lg={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography variant='h5'>{productosData.length}</Typography>
                  <Typography color='text.secondary'>{t('Productos') || 'Productos'}</Typography>
                </Box>

                <Box
                  sx={{
                    bgcolor: 'rgba(0,184,212,0.12)',
                    color: 'primary.main',
                    borderRadius: 1.5,
                    width: 44,
                    height: 44,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  <i className='tabler-cube' style={{ fontSize: 20 }} />
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant='h6' sx={{ mb: 4 }}>
                {t('titulo') || 'Lista de productos y servicios'}
              </Typography>

              <Grid container spacing={4}>
                <Grid item xs={12} md={3}>
                  <CustomTextField
                    select
                    fullWidth
                    label={t('Sucursal') || 'Sucursal'}
                    value={selectedRnc}
                    onChange={event => {
                      onSucursalChange?.(event.target.value)
                      setPage(0)
                    }}
                  >
                    {sucursalOptions.map((sucursal, index) => (
                      <MenuItem key={`${sucursal.rnc}-${sucursal.nombre}-${index}`} value={sucursal.rnc}>
                        {sucursal.nombre}
                      </MenuItem>
                    ))}
                  </CustomTextField>
                </Grid>

                <Grid item xs={12} md={3}>
                  <CustomTextField
                    select
                    fullWidth
                    label={t('unidad') || 'Medida'}
                    value={medidaFilter}
                    onChange={event => {
                      setMedidaFilter(event.target.value)
                      setPage(0)
                    }}
                  >
                    <MenuItem value='all'>{t('todos') || 'Todas'}</MenuItem>
                    {medidaOptions
                      .filter(option => option !== 'all')
                      .map(option => (
                        <MenuItem key={option} value={option}>
                          {option}
                        </MenuItem>
                      ))}
                  </CustomTextField>
                </Grid>

                <Grid item xs={12}>
                  <Grid container spacing={2} alignItems='flex-end'>
                    <Grid item xs={12} md={2}>
                      <CustomTextField
                        select
                        fullWidth
                        value={rowsPerPage}
                        onChange={event => {
                          setRowsPerPage(Number(event.target.value) || 10)
                          setPage(0)
                        }}
                      >
                        {[10, 25, 50].map(size => (
                          <MenuItem key={size} value={size}>
                            {size}
                          </MenuItem>
                        ))}
                      </CustomTextField>
                    </Grid>

                    <Grid item xs={12} md={10}>
                      <Grid container spacing={2} alignItems='flex-end' justifyContent={{ xs: 'flex-start', md: 'flex-end' }}>
                        <Grid item xs={12} md={4} lg={3}>
                          <CustomTextField
                            fullWidth
                            label={t('buscar') || 'Búsqueda'}
                            placeholder={t('buscar') || 'Buscar...'}
                            value={search}
                            onChange={event => {
                              setSearch(event.target.value)
                              setPage(0)
                            }}
                          />
                        </Grid>

                        <Grid item xs={12} md='auto'>
                          <Buttonexport data={filteredRows} />
                        </Grid>

                        <Grid item xs={12} md={3} lg={2.5 as any}>
                          <Button variant='contained' fullWidth startIcon={<i className='tabler-plus' />} onClick={handleOpenDialog}>
                            {t('boton') || 'Añadir Producto'}
                          </Button>
                        </Grid>
                      </Grid>
                    </Grid>
                  </Grid>
                </Grid>

                <Grid item xs={12}>
                  <TableContainer>
                    <Table>
                      <TableHead>
                        <TableRow>
                          <TableCell align='center'>{t('Accion') || 'ACTIONS'}</TableCell>
                          <TableCell>{t('codigo') || 'CÓDIGO'}</TableCell>
                          <TableCell>{t('nombreProducto') || 'NOMBRE DEL PRODUCTO'}</TableCell>
                          <TableCell>{t('codigoBarra') || 'CÓDIGO REFERENCIA'}</TableCell>
                          <TableCell>{t('precio') || 'PRECIO'}</TableCell>
                          <TableCell>{t('unidad') || 'MEDIDA'}</TableCell>
                          <TableCell>{t('tiene') || 'IMPUESTO'}</TableCell>
                          <TableCell>{t('porcentaje') || '%IMPUESTO'}</TableCell>
                          <TableCell>{t('dividir') || 'DIVIDIR'}</TableCell>
                        </TableRow>
                      </TableHead>

                      <TableBody>
                        {paginatedRows.length === 0 && (
                          <TableRow>
                            <TableCell colSpan={9}>
                              <Typography variant='body2' className='text-center py-4'>
                                {emptyMessage}
                              </Typography>
                            </TableCell>
                          </TableRow>
                        )}

                        {paginatedRows.map(row => {
                          const productoData = productosData.find(producto => producto.codigo === row.codigo)

                          return (
                            <TableRow key={row.id} hover>
                              <TableCell align='center'>
                                <OptionMenu
                                  iconClassName='text-[20px] text-textSecondary'
                                  options={[
                                    {
                                      text: t('Modificar') || 'Editar',
                                      icon: 'tabler-edit text-[18px]',
                                      menuItemProps: {
                                        className: 'flex items-center gap-2 text-textSecondary',
                                        onClick: () => {
                                          if (productoData) {
                                            handleEditProducto(productoData)
                                          }
                                        }
                                      }
                                    },
                                    {
                                      text: t('Eliminar') || 'Eliminar',
                                      icon: 'tabler-trash text-[18px]',
                                      menuItemProps: {
                                        className: 'flex items-center gap-2 text-textSecondary',
                                        onClick: () => {
                                          if (productoData) {
                                            handleDeleteProducto(productoData)
                                          }
                                        }
                                      }
                                    }
                                  ]}
                                />
                              </TableCell>
                              <TableCell>{row.codigo}</TableCell>
                              <TableCell>{row.nombre}</TableCell>
                              <TableCell>{row.codigoReferencia}</TableCell>
                              <TableCell>${row.precio.toFixed(2)}</TableCell>
                              <TableCell>{row.medida}</TableCell>
                              <TableCell>
                                <Chip
                                  label={row.impuesto}
                                  size='small'
                                  color={row.impuesto === 'Si' ? 'success' : 'default'}
                                  variant='tonal'
                                />
                              </TableCell>
                              <TableCell>{row.porcentajeImpuesto}</TableCell>
                              <TableCell>
                                <Chip
                                  label={row.dividir}
                                  size='small'
                                  color={row.dividir === 'Si' ? 'success' : 'default'}
                                  variant='tonal'
                                />
                              </TableCell>
                            </TableRow>
                          )
                        })}
                      </TableBody>
                    </Table>
                  </TableContainer>

                  <TablePaginationComponent table={paginationTableAdapter as any} />
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <ProductosDialog
        open={dialogOpen}
        onClose={handleCloseDialog}
        onSave={handleSaveProducto}
        producto={selectedProducto}
        rnc={rnc}
      />
    </>
  )
}

export default ProducTable
