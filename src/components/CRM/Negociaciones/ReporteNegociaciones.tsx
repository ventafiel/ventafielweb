

'use client'

import { useEffect, useMemo, useState } from 'react'

import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'
import MenuItem from '@mui/material/MenuItem'
import CircularProgress from '@mui/material/CircularProgress'

import CustomAvatar from '@/@core/components/mui/Avatar'
import CustomTextField from '@core/components/mui/TextField'
import Buttonexport from '@/components/utils/Buttonexport'
import { GetBusinessReport } from '@/libs/CRMApi/NegotiationsRequests'

import tableStyles from '@core/styles/table.module.css'
import CustomSelectVendedores from '../CustomSelectVendedores';
import ProductsSelectorFromMagynet from './ProductsSelectorFromMagynet';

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

export default function ReporteNegociaciones() {
    const currentYear = new Date().getFullYear()
    const [selectedYear, setSelectedYear] = useState<number>(currentYear)
    const [loading, setLoading] = useState<boolean>(false)
    const [data, setData] = useState<any[]>([])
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

    const normalizeReportRows = (rows: any[]) => {
        return rows.map(row => ({
            name: String(row.name ?? 'Sin nombre'),
            employeePhoto: String(row.employeePhoto ?? ''),
            totals: Number(row.totals ?? 0),
            january: Number(row.january ?? 0),
            february: Number(row.february ?? 0),
            march: Number(row.march ?? 0),
            april: Number(row.april ?? 0),
            may: Number(row.may ?? 0),
            june: Number(row.june ?? 0),
            july: Number(row.july ?? 0),
            august: Number(row.august ?? 0),
            september: Number(row.september ?? 0),
            october: Number(row.october ?? 0),
            november: Number(row.november ?? 0),
            december: Number(row.december ?? 0)
        }))
    }

    useEffect(() => {
        const load = async () => {
            setLoading(true)

            try {
                const result = await GetBusinessReport({ year: selectedYear, sellerId: selectedSellerId, productId: selectedProduct })
                const rows = Array.isArray(result) ? result : (result?.data ?? result?.rows ?? [])

                setData(normalizeReportRows(rows))
            } catch (e) {
                console.error(e)
                setData([])
            } finally {
                setLoading(false)
            }
        }

        load()
    }, [selectedYear, selectedSellerId, selectedProduct])

    const totals = useMemo(() => {
        const t: any = { Totals: 0 }

        months.forEach(m => {
            t[m.key] = 0
        })

        data.forEach(row => {
            months.forEach(m => {
                t[m.key] += Number(row[m.key] || 0)
            })

            t.Totals += Number(row.totals || months.reduce((acc, m) => acc + Number(row[m.key] || 0), 0))
        })

        return t
    }, [data])

    const processedForExport = useMemo(() => {
        return data.map(r => ({
            Nombre: r.name,
            ...months.reduce((acc, m) => ({ ...acc, [m.label]: r[m.key] }), {}),
            Total: Number(r.totals || months.reduce((acc, m) => acc + Number(r[m.key] || 0), 0))
        }))
    }, [data])

      const handleSellerSelected = (selectedSellerId: string) => {
        setSelectedSellerId(selectedSellerId);
    }


      const OnSelectedProduct = (productCode: number) => {
        setSelectedProduct(productCode);
      }

    return (
        <div className='flex flex-col gap-4'>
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
                          <MenuItem key={0} value={0}>{'Todos'}</MenuItem>
                            {Array.from({ length: 5 }, (_, i) => currentYear - i).map(year => (
                                <MenuItem key={year} value={year}>{year}</MenuItem>
                            ))}
                        </CustomTextField>
                        <CustomSelectVendedores label="" supervisor={0} onSellerSelect={handleSellerSelected} />
                        <ProductsSelectorFromMagynet ProductSelected={OnSelectedProduct} />
                    </div>

                    <div className='flex gap-2'>
                        <Buttonexport data={processedForExport} />
                    </div>
                </CardContent>

                <div className='overflow-x-auto border-t'>
                    <table className={`${tableStyles.table} border-collapse`}>
                        <thead>
                            <tr>
                                <th className='text-left p-4 font-bold uppercase'>Nombre</th>
                                {months.map(m => (
                                    <th key={m.key} className='text-center p-2 font-medium text-xs uppercase'>{m.label}</th>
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
                            ) : (
                                <>
                                    {data.map((row: any, idx: number) => {
                                        const rowTotal = Number(row.totals || months.reduce((acc, m) => acc + Number(row[m.key] || 0), 0))

                                        return (
                                            <tr key={idx} className='hover:bg-var(--mui-palette-action-hover) transition-colors border-b'>
                                                <td className='p-3'>
                                                    <div className='flex items-center gap-3'>
                                                        <CustomAvatar src={row.employeePhoto} size={34}>
                                                            {String(row.name || 'Sin nombre').slice(0, 2).toUpperCase()}
                                                        </CustomAvatar>
                                                        <Typography className='font-medium text-sm text-heading'>
                                                            {row.name}
                                                        </Typography>
                                                    </div>
                                                </td>

                                                {months.map(m => {
                                                    const val = Number(row[m.key] || 0)

                                                    return (
                                                        <td key={m.key} className={`text-center text-sm ${val > 0 ? 'text-primary font-bold' : 'text-muted opacity-30'}`}>
                                                            {val === 0 ? '-' : val}
                                                        </td>
                                                    )
                                                })}

                                                <td className='text-center font-bold text-sm bg-var(--mui-palette-action-selected)'>
                                                    {rowTotal === 0 ? '-' : rowTotal}
                                                </td>
                                            </tr>
                                        )
                                    })}

                                    <tr className='bg-var(--mui-palette-action-hover) font-bold'>
                                        <td className='p-4 text-sm'>Total</td>
                                        {months.map(m => (
                                            <td key={m.key} className='text-center p-2 text-sm'>{totals[m.key] === 0 ? '-' : totals[m.key]}</td>
                                        ))}
                                        <td className='text-center p-2 text-sm'>{totals.Totals === 0 ? '-' : totals.Totals}</td>
                                    </tr>
                                </>
                            )}
                        </tbody>
                    </table>
                </div>
            </Card>
        </div>
    )
}
