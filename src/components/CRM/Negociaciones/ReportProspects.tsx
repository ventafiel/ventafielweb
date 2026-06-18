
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
import { GetNewProspectsReport } from '@/libs/CRMApi/NegotiationsRequests'
import CustomSelectVendedores from '@/components/CRM/CustomSelectVendedores'

import tableStyles from '@core/styles/table.module.css'
import ReportProspectDeatils from './ReportProspects/ReportProspectDeatils';

// import ProductsSelectorFromMagynet from './ProductsSelectorFromMagynet';

const months = [
    {No: 1, key: 'january', label: 'Enero' },
    {No: 2, key: 'february', label: 'Febrero' },
    {No: 3, key: 'march', label: 'Marzo' },
    {No: 4, key: 'april', label: 'Abril' },
    {No: 5, key: 'may', label: 'Mayo' },
    {No: 6, key: 'june', label: 'Junio' },
    {No: 7, key: 'july', label: 'Julio' },
    {No: 8, key: 'august', label: 'Agosto' },
    {No: 9, key: 'september', label: 'Septiembre' },
    {No: 10, key: 'october', label: 'Octubre' },
    {No: 11, key: 'november', label: 'Noviembre' },
    {No: 12, key: 'december', label: 'Diciembre' }
]

export default function ReportProspects() {
    const currentYear = new Date().getFullYear()
    const [selectedYear, setSelectedYear] = useState<number>(currentYear)
    const [loading, setLoading] = useState<boolean>(false)
    const [selectedSeller, setSelectedSeller] = useState<string>('0')
    const [data, setData] = useState<any[]>([])
    const [open, setOpen] = useState(false);
    const [MonthNo, SetMonthNo] = useState<number>(0);
    const [SellerCodeFromRow, SetSellerCodeFroomRow] = useState<number>(0);
    const [SellerNameFromRow, SetSellerNameFromRow] = useState<string>('');
    const [UserIdFromRow, SetUserIdFromRow] = useState<number>(0);

    // const [selectedProduct, setSelectedProduct] = useState<number | null>(0);

    const normalizeReportRows = (rows: any[]) => {
        return rows.map(row => ({
            vendorName: String(row.vendorName ?? 'Sin nombre'),
            vendorImageUrl: String(row.vendorImageUrl ?? ''),
            sellerCode: String(row.sellerCode ?? ''),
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

    // usar `CustomSelectVendedores` para mostrar lista real de vendedores con imagen

    useEffect(() => {
        const load = async () => {
            setLoading(true)

            try {
                const result = await GetNewProspectsReport({
                    year: selectedYear,
                    sellerid: selectedSeller,

                    // productid: selectedProduct
                })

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
    }, [selectedYear, selectedSeller/*, selectedProduct*/])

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
            Vendedor: r.vendorName,
            ...months.reduce((acc, m) => ({ ...acc, [m.label]: r[m.key] }), {}),
            Total: Number(r.totals || months.reduce((acc, m) => acc + Number(r[m.key] || 0), 0))
        }))
    }, [data])

    const handleProspectDetail = (monthKey: number, sellerCode: number, sellerName: string, userId: number) => {
        // Aquí puedes implementar la lógica para mostrar el detalle de los prospectos del mes seleccionado
        // Por ejemplo, podrías abrir un modal o navegar a otra página con la información detallada
        SetMonthNo(monthKey);
        SetSellerCodeFroomRow(sellerCode);
        SetSellerNameFromRow(sellerName);
        SetUserIdFromRow(userId);

        setOpen(true);
    }

      const handleDetailsClose = () => {
        setOpen(false);
      }

      // const OnSelectedProduct = (productCode: number) => {
      //   setSelectedProduct(productCode);
      // }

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

                        <CustomSelectVendedores
                            supervisor={0}
                            selectedSeller={selectedSeller}
                            onSellerSelect={setSelectedSeller}
                            label=""
                        />

                        {/* <ProductsSelectorFromMagynet ProductSelected={OnSelectedProduct} /> */}
                    </div>

                    <div className='flex gap-2'>
                        <Buttonexport data={processedForExport} />
                    </div>
                </CardContent>

                <div className='overflow-x-auto border-t'>
                    <table className={`${tableStyles.table} border-collapse`}>
                        <thead>
                            <tr>
                                <th className='text-left p-4 font-bold uppercase'>Vendedor</th>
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
                                    {data.map((row: any, idx: number) => (
                                        <tr key={idx} className='hover:bg-var(--mui-palette-action-hover) transition-colors border-b'>
                                            <td className='p-3'>
                                                <div className='flex items-center gap-3'>
                                                    <CustomAvatar src={row.vendorImageUrl} size={34}>
                                                        {String(row.vendorName || 'Sin nombre').slice(0, 2).toUpperCase()}
                                                    </CustomAvatar>
                                                    <Typography className='font-medium text-sm text-heading'>
                                                        {row.vendorName}
                                                    </Typography>
                                                </div>
                                            </td>
                                            {months.map(m => (
                                                <td key={m.key}  onClick={() => handleProspectDetail(m.No, row.sellerCode, row.vendorName, row.userId)} className={`text-center cursor-pointer text-sm ${row[m.key] > 0 ? 'text-primary font-bold' : 'text-muted opacity-30'}`}>
                                                    {row[m.key] || ''}
                                                </td>
                                            ))}
                                            <td className='text-center font-bold text-sm bg-var(--mui-palette-action-selected)'>
                                                {Number(row.totals || months.reduce((acc, m) => acc + Number(row[m.key] || 0), 0))}
                                            </td>
                                        </tr>
                                    ))}

                                    <tr className='bg-var(--mui-palette-action-hover) font-bold'>
                                        <td className='p-4 text-sm'>Total</td>
                                        {months.map(m => (
                                            <td key={m.key} className='text-center p-2 text-sm'>{totals[m.key] || '0'}</td>
                                        ))}
                                        <td className='text-center p-2 text-sm'>{totals.Totals || '0'}</td>
                                    </tr>
                                </>
                            )}
                        </tbody>
                    </table>
                </div>
            </Card>
            <ReportProspectDeatils openDialog={open} YearNumber={selectedYear} MonthNumber={MonthNo} SellerCode={SellerCodeFromRow} SellerName={SellerNameFromRow} UserId={UserIdFromRow} onClose={handleDetailsClose} />
        </div>
    )
}
