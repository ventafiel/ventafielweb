'use client'

import { useEffect, useState, useMemo, useCallback } from 'react'

import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'
import MenuItem from '@mui/material/MenuItem'
import Pagination from '@mui/material/Pagination'
import CircularProgress from '@mui/material/CircularProgress'

import CustomTextField from '@core/components/mui/TextField'
import CustomAvatar from '@/@core/components/mui/Avatar'
import Buttonexport from '@/components/utils/Buttonexport'

import { GetPresentationsReport } from '@/libs/CRMApi/PresentacionesRequestApi'
import { GetUserIDBySeller } from '@/libs/CRMApi/NegotiationsRequests'

import tableStyles from '@core/styles/table.module.css'
import PresentacionDetailDialog from './PresentacionDetailDialog'
import CustomSelectVendedoresVF from '../CustomSelectVendedoresVF';
import ProductsSelectorFromMagynet, { PRODUCTOS_SUPERVISION } from '../Negociaciones/ProductsSelectorFromMagynet';

const months = [
  { key: 'january', label: 'Enero' },
  { key: 'february', label: 'Febrero' },
  { key: 'march', label: 'Marzo' },
  { key: 'april', label: 'Abril' },
  { key: 'may', label: 'Mayo' },
  { key: 'june', label: 'Junio' },
  { key: 'july', label: 'Julio' },
  { key: 'august', label: 'Agosto' },
  { key: 'september', label: 'Septiembre' },
  { key: 'october', label: 'Octubre' },
  { key: 'november', label: 'Noviembre' },
  { key: 'december', label: 'Diciembre' }
]

const getInitials = (name: string) => {
  const parts = name.trim().split(' ').filter(Boolean)

  if (parts.length === 0) return 'V'

  return parts
    .slice(0, 2)
    .map(part => part[0]?.toUpperCase() || '')
    .join('')
}

const PresentacionesTable = () => {
  const currentYear = new Date().getFullYear()
  const [selectedYear, setSelectedYear] = useState<number>(currentYear)
  const [loading, setLoading] = useState<boolean>(false)
  const [data, setData] = useState<any[]>([])
  const [pageSize, setPageSize] = useState<number>(10)
  const [page, setPage] = useState<number>(1)
  const [currentUserId, setCurrentUserId] = useState<number>(0)

  // Details Dialog state
  const [openDetail, setOpenDetail] = useState(false)
  const [sellerDetailName, setSellerDetailName] = useState<string>('')
  const [sellerDetailId, setSellerDetailId] = useState<string>('')
  const [selectedMonth, setSelectedMonth] = useState<number>(0)

  const [selectedProduct, setSelectedProduct] = useState<number | null>(0);

  const [selectedSellerId, setSelectedSellerId] = useState<string>(
        (() => {
            try {
                const v = JSON.parse(localStorage.getItem('Values')!)

                return String(v && String(v.sellerId).length === 1 ? `0${v.sellerId}` : v.sellerId)
            } catch (e) {
                return ''
            }
        })()
    )

  useEffect(() => {
    const fetchUserId = async () => {
      try {
        const values = JSON.parse(localStorage.getItem('Values') || 'null')

        if (values && values.sellerId) {
          const id = await GetUserIDBySeller(values.sellerId)

          setCurrentUserId(id)
        }
      } catch (e) {
        console.error('Error reading user from localStorage', e)
      }
    }

    fetchUserId()
  }, [])

  const fetchData = useCallback(async () => {
    try {
      setLoading(true)

      const result = await GetPresentationsReport({
        year: selectedYear,
        sellerId: selectedSellerId,
        productId: selectedProduct,
        department: '',
        currentUserId: currentUserId || 0,
        companySelected: 'TB'
      })

      setData(Array.isArray(result) ? result : [])
      setPage(1)
    } catch (error) {
      console.error('Error fetching presentations report:', error)
      setData([])
    } finally {
      setLoading(false)
    }
  }, [selectedYear, selectedSellerId, selectedProduct, currentUserId])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const handleMonthClick = (sellerId: string, sellerName: string, monthIndex: number) => {
    setSellerDetailId(sellerId)
    setSellerDetailName(`${sellerName} - ${months[monthIndex].label}`)
    setSelectedMonth(monthIndex + 1)
    setOpenDetail(true)
  }

  // Process data to have actual counts
  // No longer need vendorLookup since imageUrl comes from the report

  const processedData = useMemo(() => {
    return data.map(row => {
      const newRow = { ...row }
      const salesperson = String(row.Salesperson || row.VendorName || row.nombre || '').trim()

      // Use imageUrl directly from the report
      newRow.VendorName = salesperson || 'Sin Nombre'
      newRow.VendorImageUrl = row.imageUrl || row.VendorImageUrl || row.foto || ''
      newRow.userId = row.SalesCode ?? row.userId ?? row.sellerId ?? row.usuarioid ?? ''
      newRow.Salesperson = salesperson

      // Map months - they come in lowercase from the endpoint
      months.forEach(m => {
        const monthValue = row[m.key] || 0

        newRow[m.key] = Number(monthValue) || 0
      })
      newRow.Totals = Number(row.Totals) || 0

      return newRow
    })
  }, [data])

  // Column Totals
  const totals = useMemo(() => {
    const t: any = { Totals: 0 }

    months.forEach(m => {
      t[m.key] = 0
    })

    processedData.forEach(row => {
      months.forEach(m => {
        t[m.key] += row[m.key]
      })
      t.Totals += row.Totals
    })

    return t
  }, [processedData])

  // Pagination
  const paginatedData = useMemo(() => {
    const start = (page - 1) * pageSize

    return processedData.slice(start, start + pageSize)
  }, [processedData, page, pageSize])

  const totalPages = Math.ceil(processedData.length / pageSize)

  const handleSellerSelected = (selectedSellerId: string) => {
        setSelectedSellerId(selectedSellerId);
    }

    const OnSelectedProduct = (productCode: number) => {
        setSelectedProduct(productCode);
      }

  return (
    <div className='flex flex-col gap-4'>
      <PresentacionDetailDialog
        open={openDetail}
        onClose={() => setOpenDetail(false)}
        sellerId={sellerDetailId}
        sellerName={sellerDetailName}
        year={selectedYear}
        month={selectedMonth}
        currentUserId={currentUserId}
      />

      <Card>
        <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-4'>
          <div className='flex items-center gap-4'>
            <CustomTextField
              select
              value={selectedYear}
              onChange={e => setSelectedYear(Number(e.target.value))}
              className='min-is-[100px]'
              disabled={loading}
            >
              <MenuItem value={0}>Todos</MenuItem>
              {Array.from({ length: 5 }, (_, i) => currentYear - i).map(year => (
                <MenuItem key={year} value={year}>{year}</MenuItem>
              ))}
            </CustomTextField>
              <CustomSelectVendedoresVF label="" onSellerSelect={handleSellerSelected} />
              <ProductsSelectorFromMagynet ProductSelected={OnSelectedProduct} allowedProducts={PRODUCTOS_SUPERVISION} />
            <CustomTextField
              select
              value={pageSize}
              onChange={e => setPageSize(Number(e.target.value))}
              className='min-is-[80px]'
            >
              <MenuItem value={10}>10</MenuItem>
              <MenuItem value={25}>25</MenuItem>
              <MenuItem value={50}>50</MenuItem>
            </CustomTextField>
          </div>

          <div className='flex gap-2'>
            <Buttonexport data={processedData} />
          </div>
        </CardContent>

        <div className='overflow-x-auto border-t'>
          <table className={`${tableStyles.table} border-collapse`}>
            <thead>
              <tr className='bg-var(--mui-palette-action-hover)'>
                <th className='text-left p-4'>Vendedor</th>
                {months.map(m => (
                  <th key={m.key} className='text-center p-2 font-medium text-xs uppercase'>
                    {m.label}
                  </th>
                ))}
                <th className='text-center p-2 font-bold text-xs uppercase'>TOTAL</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={14} className='p-10 text-center'>
                    <CircularProgress size={24} />
                    <Typography className='mt-2'>Cargando datos...</Typography>
                  </td>
                </tr>
              ) : paginatedData.length === 0 ? (
                <tr>
                  <td colSpan={14} className='p-10 text-center text-muted'>
                    No hay información disponible para los filtros seleccionados
                  </td>
                </tr>
              ) : (
                <>
                  {paginatedData.map((row: any, idx: number) => (
                    <tr key={idx} className='hover:bg-var(--mui-palette-action-hover) transition-colors border-b'>
                      <td className='p-3'>
                        <div className='flex items-center gap-3'>
                          <CustomAvatar src={row.VendorImageUrl} size={34}>
                            {getInitials(row.VendorName || row.Salesperson || '')}
                          </CustomAvatar>
                          <Typography className='font-medium text-sm text-heading'>
                            {row.VendorName || row.Salesperson || 'Sin Nombre'}
                          </Typography>
                        </div>
                      </td>
                      {months.map((m, i) => {
                        const val = row[m.key]

                        return (
                          <td
                            key={m.key}
                            className={`text-center text-sm ${val > 0 ? 'cursor-pointer hover:bg-primary-light hover:text-primary transition-all underline underline-offset-4 decoration-dotted font-bold' : 'text-muted opacity-30'}`}
                            onClick={() => val > 0 && handleMonthClick(String(row.userId), row.VendorName || row.Salesperson || 'Sin Nombre', i)}
                          >
                            {val || ''}
                          </td>
                        )
                      })}
                      <td className='text-center font-bold text-sm bg-var(--mui-palette-action-selected)'>
                        {row.Totals || '0'}
                      </td>
                    </tr>
                  ))}

                  {/* Totals Row */}
                  <tr className='bg-var(--mui-palette-action-hover) font-bold'>
                    <td className='p-4 text-sm'>Total</td>
                    {months.map(m => (
                      <td key={m.key} className='text-center p-2 text-sm'>
                        {totals[m.key] || '0'}
                      </td>
                    ))}
                    <td className='text-center p-2 text-sm'>{totals.Totals || '0'}</td>
                  </tr>
                </>
              )}
            </tbody>
          </table>
        </div>

        {processedData.length > 0 && (
          <div className='flex items-center justify-between p-4 border-t'>
            <Typography variant='body2' color='text.secondary'>
              Mostrando {((page - 1) * pageSize) + 1} a {Math.min(page * pageSize, processedData.length)} de {processedData.length} entradas
            </Typography>
            <Pagination
              count={totalPages}
              page={page}
              onChange={(_, value) => setPage(value)}
              color='primary'
              variant='outlined'
              shape='rounded'
              size='small'
            />
          </div>
        )}
      </Card>
    </div>
  )
}

export default PresentacionesTable
