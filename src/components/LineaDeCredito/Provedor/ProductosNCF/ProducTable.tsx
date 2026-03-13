'use client'

import { useMemo, useState } from 'react'

import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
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
import type { ProductsTypes } from '@/types/apps/Comprobantes/ProductsTypes'
import CustomTextField from '@core/components/mui/TextField'
import { CrearProducto, ActualizarProducto, EliminarProducto } from '@/libs/CreditcLine/ProductoNcfMovilRequest'

import ProductosDialog from './ProductosDialog'

type Props = {
  productosData: ProductsTypes[]
  rnc?: string
  onRefresh?: () => void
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

const toYesNo = (value: string | null | undefined) => (String(value ?? '').toLowerCase() === 'si' ? 'Si' : 'No')

const toProductRow = (item: ProductsTypes, index: number): ProductRow => ({
  id: `${item.codigo ?? index}-${index}`,
  empresa: item.rnc || 'Empresa',
  codigo: item.codigo || '-',
  nombre: item.nombre || 'Sin nombre',
  codigoReferencia: item.codigoRefencia || '-',
  precio: Number(item.precio ?? 0),
  medida: item.unidad || '-',
  impuesto: toYesNo(item.itbis),
  porcentajeImpuesto: item.monto_itbis || '0',
  dividir: toYesNo(item.dividir)
})

const ProducTable = ({ productosData, rnc, onRefresh }: Props) => {
  const [empresaFilter, setEmpresaFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(0)
  const rowsPerPage = 10
  const [dialogOpen, setDialogOpen] = useState(false)
  const [selectedProducto, setSelectedProducto] = useState<ProductsTypes | null>(null)

  const allRows = useMemo(() => (productosData ?? []).map(toProductRow), [productosData])

  const empresas = useMemo(
    () => ['all', ...Array.from(new Set(allRows.map(item => item.empresa))).filter(Boolean)],
    [allRows]
  )

  const filteredRows = useMemo(() => {
    const searchText = search.trim().toLowerCase()

    return allRows.filter(row => {
      const empresaOk = empresaFilter === 'all' || row.empresa === empresaFilter

      const searchOk =
        searchText.length === 0
          ? true
          : [row.codigo, row.nombre, row.codigoReferencia, row.medida].some(value =>
              value.toLowerCase().includes(searchText)
            )

      return empresaOk && searchOk
    })
  }, [allRows, empresaFilter, search])

  const paginatedRows = useMemo(() => {
    const start = page * rowsPerPage

    return filteredRows.slice(start, start + rowsPerPage)
  }, [filteredRows, page])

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
    const criteria = {
      rnc: producto.rnc || rnc || '',
      codigo: producto.codigo,
      nombre: producto.nombre,
      codigoRefencia: producto.codigoRefencia || '',
      precio: producto.precio,
      unidad: producto.unidad,
      itbis: producto.itbis,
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
    <Card>
      <CardContent>
        <Grid container spacing={4}>
          <Grid item xs={12} md={6}>
            <CustomTextField
              select
              fullWidth
              label='Empresa'
              value={empresaFilter}
              onChange={event => {
                setEmpresaFilter(event.target.value)
                setPage(0)
              }}
            >
              <MenuItem value='all'>Todas</MenuItem>
              {empresas
                .filter(option => option !== 'all')
                .map(empresa => (
                  <MenuItem key={empresa} value={empresa}>
                    {empresa}
                  </MenuItem>
                ))}
            </CustomTextField>
          </Grid>

          <Grid item xs={12} md={4}>
            <CustomTextField
              fullWidth
              label='Búsqueda'
              placeholder='Buscar...'
              value={search}
              onChange={event => {
                setSearch(event.target.value)
                setPage(0)
              }}
            />
          </Grid>

          <Grid item xs={12} md={2} sx={{ display: 'flex', alignItems: 'flex-end' }}>
            <Button variant='contained' fullWidth startIcon={<i className='tabler-plus' />} onClick={handleOpenDialog}>
              Añadir Producto
            </Button>
          </Grid>

          <Grid item xs={12}>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell align='center'>ACTIONS</TableCell>
                    <TableCell>CÓDIGO</TableCell>
                    <TableCell>NOMBRE DEL PRODUCTO</TableCell>
                    <TableCell>CÓDIGO REFERENCIA</TableCell>
                    <TableCell>PRECIO</TableCell>
                    <TableCell>MEDIDA</TableCell>
                    <TableCell>IMPUESTO</TableCell>
                    <TableCell>%IMPUESTO</TableCell>
                    <TableCell>DIVIDIR</TableCell>
                  </TableRow>
                </TableHead>

                <TableBody>
                  {paginatedRows.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={9}>
                        <Typography variant='body2' className='text-center py-4'>
                          No hay productos para mostrar.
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
                                text: 'Editar',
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
                                text: 'Eliminar',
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
                        <TableCell>{row.impuesto}</TableCell>
                        <TableCell>{row.porcentajeImpuesto}</TableCell>
                        <TableCell>{row.dividir}</TableCell>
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

      <ProductosDialog
        open={dialogOpen}
        onClose={handleCloseDialog}
        onSave={handleSaveProducto}
        producto={selectedProducto}
        rnc={rnc}
      />
    </Card>
  )
}

export default ProducTable
