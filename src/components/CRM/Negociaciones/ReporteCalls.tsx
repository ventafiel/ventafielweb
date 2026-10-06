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
import { GetCalls } from '@/libs/CRMApi/NegotiationsRequests'
import CustomSelectVendedoresVF from '@/components/CRM/CustomSelectVendedoresVF';

import tableStyles from '@core/styles/table.module.css'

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

export default function ReporteCalls() {
    const currentYear = new Date().getFullYear()
    const [selectedYear, setSelectedYear] = useState<number>(currentYear)
    const [loading, setLoading] = useState<boolean>(false)
    const [data, setData] = useState<any[]>([])
    const hiddenCallRowName = 'Clientes sin Asignar'

    const [outSelectedSellerId, setOutSelectedSellerId] = useState<string>(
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
            noClientes: Number(row.noClientes ?? 0),
            monto: row.monto === null || row.monto === undefined ? null : Number(row.monto),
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
                const result = await GetCalls({ year: selectedYear, sellerId: outSelectedSellerId })
                const rows = Array.isArray(result) ? result : (result?.items ?? result?.data ?? result?.rows ?? [])
                const filteredRows = rows.filter((row: { name?: unknown }) => String(row?.name ?? '').trim() !== hiddenCallRowName)

                setData(normalizeReportRows(filteredRows))
            } catch (error) {
                console.error(error)
                setData([])
            } finally {
                setLoading(false)
            }
        }

        load()
    }, [selectedYear, outSelectedSellerId])

    const totals = useMemo(() => {
        const t: any = { noClientes: 0, monto: 0, Totals: 0 }

        months.forEach(month => {
            t[month.key] = 0
        })

        data.forEach(row => {
            t.noClientes += Number(row.noClientes || 0)
            t.monto += Number(row.monto || 0)

            months.forEach(month => {
                t[month.key] += Number(row[month.key] || 0)
            })

            t.Totals += Number(row.totals || months.reduce((acc, month) => acc + Number(row[month.key] || 0), 0))
        })

        return t
    }, [data])

    const processedForExport = useMemo(() => {
        return data.map(row => ({
            Persona: row.name,
            'Cantidad Clientes': row.noClientes,
            'Facturacion Mensual': row.monto,
            ...months.reduce((acc, month) => ({ ...acc, [month.label]: row[month.key] }), {}),
            Total: Number(row.totals || months.reduce((acc, month) => acc + Number(row[month.key] || 0), 0))
        }))
    }, [data])

    const handleSellerSelected = (selectedSellerId: string) => {
        setOutSelectedSellerId(selectedSellerId);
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
                            {Array.from({ length: 5 }, (_, i) => currentYear - i).map(year => (
                                <MenuItem key={year} value={year}>{year}</MenuItem>
                            ))}
                        </CustomTextField>
                        <CustomSelectVendedoresVF label="" onSellerSelect={handleSellerSelected} />
                    </div>

                    <div className='flex gap-2'>
                        <Buttonexport data={processedForExport} />
                    </div>
                </CardContent>

                <div className='overflow-x-auto border-t'>
                    <table className={`${tableStyles.table} border-collapse`}>
                        <thead>
                            <tr>
                                <th className='text-left p-4 font-bold uppercase'>Persona</th>
                                <th className='text-center p-2 font-bold text-xs uppercase'>Cantidad Clientes</th>
                                <th className='text-center p-2 font-bold text-xs uppercase'>Facturacion Mensual</th>
                                {months.map(month => (
                                    <th key={month.key} className='text-center p-2 font-medium text-xs uppercase'>{month.label}</th>
                                ))}
                                <th className='text-center p-2 font-bold text-xs uppercase'>TOTAL</th>
                            </tr>
                        </thead>

                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan={15} className='p-10 text-center'>
                                        <CircularProgress size={24} />
                                        <Typography className='mt-2'>Cargando datos...</Typography>
                                    </td>
                                </tr>
                            ) : (
                                <>
                                    {data.map((row: any, idx: number) => {
                                        const rowTotal = Number(row.totals || months.reduce((acc, month) => acc + Number(row[month.key] || 0), 0))
                                        const montoValue = row.monto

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
                                                <td className='text-center text-sm font-medium'>
                                                    {row.noClientes === 0 ? '-' : row.noClientes}
                                                </td>
                                                <td className='text-center text-sm font-medium'>
                                                    {montoValue === null || montoValue === 0 ? '-' : montoValue}
                                                </td>
                                                {months.map(month => {
                                                    const value = Number(row[month.key] || 0)

                                                    return (
                                                        <td
                                                            key={month.key}
                                                            className={`text-center text-sm ${value > 0 ? 'text-primary font-bold' : 'text-muted opacity-30'}`}
                                                        >
                                                            {value === 0 ? '-' : value}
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
                                        <td className='text-center p-2 text-sm'>{totals.noClientes === 0 ? '-' : totals.noClientes}</td>
                                        <td className='text-center p-2 text-sm'>{totals.monto === 0 ? '-' : totals.monto}</td>
                                        {months.map(month => (
                                            <td key={month.key} className='text-center p-2 text-sm'>{totals[month.key] === 0 ? '-' : totals[month.key]}</td>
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
