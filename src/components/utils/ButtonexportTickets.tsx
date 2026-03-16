'use client'

import { TraduccionPages } from '@/utils/TraduccionPages'
import { Button, CircularProgress } from '@mui/material'
import { useParams } from 'next/navigation'
import { useState } from 'react'
import * as XLSX from 'xlsx'
import { GetReporteTicketsExport } from '@/libs/CreditcLine/reportes'

type Props = {
  empresaid: number
}

const exportToExcel = (data: object[]) => {
  const worksheet = XLSX.utils.json_to_sheet(data)
  const workbook = XLSX.utils.book_new()

  XLSX.utils.book_append_sheet(workbook, worksheet, 'Tickets')

  const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' })
  const blob = new Blob([excelBuffer], { type: 'application/octet-stream' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  const fecha = new Date().toISOString().split('T')[0]

  link.href = url
  link.setAttribute('download', `Tickets_${fecha}.xlsx`)
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

const ButtonexportTickets = ({ empresaid }: Props) => {
  const [loading, setLoading] = useState(false)

  const handleExport = async () => {
    try {
      setLoading(true)
      console.log('Iniciando exportación de tickets con empresaid:', empresaid)

      const data = await GetReporteTicketsExport({
        empresaid
      })

      console.log('Datos recibidos:', data)

      if (Array.isArray(data)) {
        exportToExcel(data)
      } else {
        console.error('Formato de datos inválido', data)
      }
    } catch (error) {
      console.error('Error al exportar tickets:', error)
      const errorMessage = error instanceof Error ? error.message : 'Error desconocido'

      alert(`Error: ${errorMessage}`)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Button
      variant='contained'
      startIcon={loading ? <CircularProgress size={20} /> : <i className='tabler-ticket' />}
      className='is-full sm:is-auto'
      onClick={handleExport}
      disabled={loading}
      color='inherit'
    >
      {TraduccionPages(useParams()).botonExportar} Tickets
    </Button>
  )
}

export default ButtonexportTickets
