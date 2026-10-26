'use client'

import { useState, useEffect, useRef } from 'react'
import {
  Box,
  Button,
  Card,
  CardContent,
  CardHeader,
  Chip,
  CircularProgress,
  LinearProgress,
  MenuItem,
  Select,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  Pagination
} from '@mui/material'
import CustomTextField from '@/@core/components/mui/TextField'
import OptionMenu from '@/@core/components/option-menu'
import AccionPermisoWrapper from '@/components/AccionPermisoWrapper'
import { ACTION_IDS, SUBMODULE_IDS } from '@/const/actionIds'
import { GetCuponesPlantilla } from '@/libs/Cupones/CuponesRequest'
import CuponDetailDialog from './CuponDetailDialog'

export type CuponRow = {
  id: number
  codigoCupon: string
  tipoCupon: string
  descuento: string
  usoPorcentaje: number
  vigencia: string
  estado: string
}

export const TIPO_CUPON_LABEL: Record<string, string> = {
  PROMOCION: 'Promoción',
  CORTESIA: 'Cortesía',
  QUEJA: 'Queja',
  COMPENSACION: 'Compensación'
}

export const estadoChip = (estado: string) => {
  const styles: Record<string, { bgcolor: string; color: string }> = {
    Activo:     { bgcolor: '#e8f5e9', color: '#388e3c' },
    Agotado:    { bgcolor: '#fce4ec', color: '#d32f2f' },
    Expirado:   { bgcolor: '#f5f5f5', color: '#757575' },
    Programado: { bgcolor: '#e0f7fa', color: '#0097a7' }
  }

  const sx = styles[estado] ?? { bgcolor: '#f5f5f5', color: '#757575' }

  return <Chip label={estado} size='small' sx={{ ...sx, fontWeight: 500, borderRadius: '6px' }} />
}

type Props = {
  onCreateNew: () => void
}

const TableCupones = ({ onCreateNew }: Props) => {
  const { empresaId } = JSON.parse(localStorage.getItem('Values')!)

  const [data, setData] = useState<CuponRow[]>([])
  const [totalRecords, setTotalRecords] = useState(0)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(7)
  const [statusFilter, setStatusFilter] = useState('')
  const [tipoCuponFilter, setTipoCuponFilter] = useState('')
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(false)
  const [detailCupon, setDetailCupon] = useState<CuponRow | null>(null)
  const [detailOpen, setDetailOpen] = useState(false)
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const fetchData = async (searchValue: string) => {
    setLoading(true)

    try {
      const result = await GetCuponesPlantilla({ empresaId, estado: statusFilter, tipoCupon: tipoCuponFilter, search: searchValue, page, pageSize })

      setData(result.data ?? [])
      setTotalRecords(result.totalRecords ?? 0)
    } catch {
      setData([])
    } finally {
      setLoading(false)
    }
  } 

  useEffect(() => {
    fetchData(search)
  }, [page, pageSize, statusFilter, tipoCuponFilter])

  const handleSearchChange = (value: string) => {
    setSearch(value)
    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => {
      setPage(1)
      fetchData(value)
    }, 300)
  }

  const handleStatusChange = (value: string) => {
    setStatusFilter(value)
    setPage(1)
  }

  const handleTipoCuponChange = (value: string) => {
    setTipoCuponFilter(value)
    setPage(1)
  }

  return (
    <Card sx={{ mt: 4 }}>
      <CardHeader
        title='Cupones'
        action={
          <Box sx={{ display: 'flex', gap: 2 }}>
            <Select
              value={tipoCuponFilter}
              onChange={e => handleTipoCuponChange(e.target.value)}
              displayEmpty
              size='small'
              sx={{ minWidth: 160 }}
            >
              <MenuItem value=''>Tipo: Todos</MenuItem>
              <MenuItem value='PROMOCION'>Promoción</MenuItem>
              <MenuItem value='CORTESIA'>Cortesía</MenuItem>
              <MenuItem value='QUEJA'>Queja</MenuItem>
              <MenuItem value='COMPENSACION'>Compensación</MenuItem>
            </Select>
            <Select
              value={statusFilter}
              onChange={e => handleStatusChange(e.target.value)}
              displayEmpty
              size='small'
              sx={{ minWidth: 160 }}
            >
              <MenuItem value=''>Select Status</MenuItem>
              <MenuItem value='Activo'>Activo</MenuItem>
              <MenuItem value='Agotado'>Agotado</MenuItem>
              <MenuItem value='Expirado'>Expirado</MenuItem>
              <MenuItem value='Programado'>Programado</MenuItem>
            </Select>
          </Box>
        }
      />
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2, gap: 2 }}>
          <CustomTextField
            placeholder='Search Product'
            value={search}
            onChange={e => handleSearchChange(e.target.value)}
            sx={{ width: 240 }}
          />
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Select
              value={pageSize}
              onChange={e => { setPageSize(Number(e.target.value)); setPage(1) }}
              size='small'
            >
              <MenuItem value={7}>7</MenuItem>
              <MenuItem value={10}>10</MenuItem>
              <MenuItem value={25}>25</MenuItem>
            </Select>
            <Button variant='outlined' startIcon={<i className='tabler-upload' />}>
              Export
            </Button>
            <AccionPermisoWrapper
              submoduloId={SUBMODULE_IDS.CUPONES}
              accionId={ACTION_IDS.CREAR_CUPON}
            >
              <Button
                variant='contained'
                color='primary'
                startIcon={<i className='tabler-plus' />}
                onClick={onCreateNew}
              >
                Crear Nuevo Cupón
              </Button>
            </AccionPermisoWrapper>
          </Box>
        </Box>

        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell />
                <TableCell>CUPÓN</TableCell>
                <TableCell>TIPO</TableCell>
                <TableCell>DESCUENTO</TableCell>
                <TableCell>USO</TableCell>
                <TableCell>VIGENCIA</TableCell>
                <TableCell>ESTADO</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={6} align='center' sx={{ py: 4 }}>
                    <CircularProgress size={32} />
                  </TableCell>
                </TableRow>
              ) : data.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} align='center' sx={{ py: 4 }}>
                    <Typography variant='body2' color='text.secondary'>No se encontraron cupones</Typography>
                  </TableCell>
                </TableRow>
              ) : (
                data.map(row => (
                  <TableRow key={row.id}>
                    <TableCell>
                      <AccionPermisoWrapper
                        submoduloId={SUBMODULE_IDS.CUPONES}
                        accionId={ACTION_IDS.ACCIONES_CUPON}
                      >
                        <OptionMenu
                          iconClassName='text-textSecondary'
                          options={[
                            {
                              text: 'Ver detalles',
                              icon: 'tabler-eye',
                              menuItemProps: {
                                onClick: () => { setDetailCupon(row); setDetailOpen(true) }
                              }
                            }
                          ]}
                        />
                      </AccionPermisoWrapper>
                    </TableCell>
                    <TableCell>{row.codigoCupon}</TableCell>
                    <TableCell>{TIPO_CUPON_LABEL[row.tipoCupon] ?? row.tipoCupon}</TableCell>
                    <TableCell>{row.descuento}</TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <LinearProgress
                          variant='determinate'
                          value={row.usoPorcentaje}
                          sx={{ flex: 1, height: 8, borderRadius: 4 }}
                        />
                        <Typography variant='body2'>{row.usoPorcentaje}%</Typography>
                      </Box>
                    </TableCell>
                    <TableCell>{row.vigencia}</TableCell>
                    <TableCell>{estadoChip(row.estado)}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>

        <div className='flex justify-between items-center flex-wrap pli-6 border-bs bs-auto plb-[12.5px] gap-2'>
          <Typography color='text.disabled'>
            {`Showing ${totalRecords === 0 ? 0 : (page - 1) * pageSize + 1} to ${Math.min(page * pageSize, totalRecords)} of ${totalRecords} entries`}
          </Typography>
          <Pagination
            shape='rounded'
            color='primary'
            variant='tonal'
            count={Math.ceil(totalRecords / pageSize) || 1}
            page={page}
            onChange={(_, newPage) => setPage(newPage)}
            showFirstButton
            showLastButton
          />
        </div>
      </CardContent>

      <CuponDetailDialog
        open={detailOpen}
        onClose={() => setDetailOpen(false)}
        cupon={detailCupon}
      />
    </Card>
  )
}

export default TableCupones
