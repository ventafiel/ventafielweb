'use client'

import { useState } from 'react'

import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Snackbar from '@mui/material/Snackbar'

import { buildComprobantesTxt } from './buildComprobantesTxt'
import type { FacturaType } from '@/types/apps/Comprobantes/ComprobantesTypes'

export default function ExportComprobantesTxt({ loadInvoices }: { loadInvoices: () => Promise<FacturaType[]> }) {
  const [exporting, setExporting] = useState(false)
  const [message, setMessage] = useState<{ severity: 'info' | 'error'; text: string } | null>(null)

  const handleExport = async () => {
    setExporting(true)
    setMessage(null)

    try {
      const invoices = await loadInvoices()

      if (!invoices.length) {
        setMessage({ severity: 'info', text: 'No hay comprobantes que coincidan con los filtros.' })

        return
      }

      const content = buildComprobantesTxt(invoices)
      const url = URL.createObjectURL(new Blob([content], { type: 'text/plain;charset=utf-8' }))
      const link = document.createElement('a')

      link.href = url
      link.download = 'comprobantes.txt'
      document.body.appendChild(link)
      link.click()
      link.remove()
      setTimeout(() => URL.revokeObjectURL(url), 0)
    } catch (error) {
      console.error(error)
      setMessage({ severity: 'error', text: 'No se pudo exportar el TXT. Inténtalo de nuevo.' })
    } finally {
      setExporting(false)
    }
  }

  return (
    <>
      <Button
        variant='contained'
        color='inherit'
        startIcon={<i className='tabler-download' />}
        className='is-full sm:is-auto whitespace-nowrap'
        disabled={exporting}
        onClick={handleExport}
      >
        {exporting ? 'Exportando…' : 'Exportar TXT'}
      </Button>
      {message && (
        <Snackbar open autoHideDuration={6000} onClose={() => setMessage(null)}>
          <Alert severity={message.severity} onClose={() => setMessage(null)}>
            {message.text}
          </Alert>
        </Snackbar>
      )}
    </>
  )
}
