'use client'

import React, { useState } from 'react'
import { useParams } from 'next/navigation'
import { Button, CircularProgress } from '@mui/material'
import * as XLSX from 'xlsx'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { GetAllComprobantes } from '@/libs/ComprobantesApi/ComprobantesRequest'
import type { FacturaType } from '@/types/apps/Comprobantes/ComprobantesTypes'

type Props = {
  getParams: () => any
  fallbackData?: FacturaType[]
}

const formatFecha = (dateStr?: string | null) => {
  if (!dateStr || dateStr === 'Cargando...') return ''
  const d = new Date(dateStr)
  if (isNaN(d.getTime())) return String(dateStr)

  const month = d.getMonth() + 1
  const day = d.getDate()
  const year = d.getFullYear()
  const hours = d.getHours()
  const minutes = d.getMinutes().toString().padStart(2, '0')

  return `${month}/${day}/${year} ${hours}:${minutes}`
}

const formatFechaVence = (dateStr?: string | null) => {
  if (!dateStr || dateStr === 'Cargando...') return ''
  const d = new Date(dateStr)
  if (isNaN(d.getTime())) return String(dateStr)

  const day = d.getDate().toString().padStart(2, '0')
  const month = (d.getMonth() + 1).toString().padStart(2, '0')
  const year = d.getFullYear()

  return `${day}/${month}/${year}`
}

const getFormaPagoText = (forma?: string | null) => {
  if (!forma || forma === 'Cargando...') return '-'
  const f = forma.toString().trim().toLowerCase()

  if (f === 'e' || f.includes('exen')) return 'Exento'
  if (f === '1' || f.includes('efectivo')) return 'Efectivo'
  if (
    f === '2' ||
    f.includes('transf') ||
    f.includes('cheque') ||
    f.includes('dep') ||
    f.includes('depsito') ||
    f.includes('depósito')
  ) {
    return 'Transferencia'
  }
  if (f === '3' || f.includes('tarjeta')) return 'Tarjeta'
  if (
    f === '4' ||
    f.includes('venta a cr') ||
    f.includes('venta a crédito') ||
    f.includes('venta a credito') ||
    f === 'crédito' ||
    f === 'credito'
  ) {
    return 'Crédito'
  }
  if (f === '6' || f.includes('nota de cr') || f.includes('nota de credito') || f.includes('nota de crédito')) {
    return 'Nota de crédito'
  }
  if (f === '7' || f.includes('mixto')) return 'Mixto'

  return String(forma)
}

const getEstadoDGIIText = (status?: string | null) => {
  if (status === 'Cargando...') return '-'
  if (!status || !status.toString().trim()) return '-'
  const s = status.toString().trim().toLowerCase()

  if (s.includes('aceptado') || s.includes('aprobado') || s.includes('vigente')) return 'Aceptado'
  if (s.includes('proceso') || s.includes('pendiente') || s.includes('enviado')) return 'En proceso'
  if (s.includes('rechazado') || s.includes('error') || s.includes('fallido')) return 'Rechazado'
  if (s.includes('anulado') || s.includes('cancelado')) return 'Anulado'

  return String(status)
}

const getTipoBadgeText = (row: FacturaType) => {
  const num = row.numero || ''
  const match = num.match(/^([EB]\d{2})/)
  if (match) return match[1]

  const tipo = (row.tipoFactura || '').toLowerCase()
  if (tipo.includes('crédito') || tipo.includes('credito fiscal')) return 'E31'
  if (tipo.includes('consumidor') || tipo.includes('consumo') || tipo.includes('contado')) return 'E32'
  if (tipo.includes('débito') || tipo.includes('debito')) return 'E33'
  if (tipo.includes('anula') || tipo.includes('nota de credito')) return 'E34'
  if (tipo.includes('gubernamental')) return 'E45'
  if (tipo.includes('especial')) return 'E44'
  if (row.tipoFactura && row.tipoFactura.length <= 4) return row.tipoFactura

  return row.tipoFactura || '-'
}

const exportToExcelCustom = (items: FacturaType[]) => {
  // Encabezados con columna A en blanco como en el formato de referencia
  const headers = [
    '', // Columna A vacía
    'TIPO DE FACTURA', // Columna B
    'NÚMERO', // Columna C
    'FECHA', // Columna D
    'VENCE', // Columna E
    'RNC', // Columna F
    'NOMBRE', // Columna G
    'OPERARIO', // Columna H
    'TERMINAL', // Columna I
    'PRODUCTO', // Columna J
    'CANTIDAD', // Columna K
    'MONTO', // Columna L
    'ITBIS', // Columna M
    'FORMA DE PAGO', // Columna N
    'ESTADO DGII', // Columna O
    'NCF MODIFICADO', // Columna P
    'FECHA MODIFICADO', // Columna Q
    'TIPO' // Columna R
  ]

  const rows: any[][] = [headers]

  items.forEach(item => {
    // Si viene un registro dummy de carga, omitir
    if (item.numero === 'Cargando...' || item.tipoFactura === 'Cargando...') return

    const row = [
      '', // Columna A vacía
      item.tipoFactura || '',
      item.numero || item.ncf || '',
      formatFecha(item.fecha),
      formatFechaVence(item.fecha_vence),
      item.rnc_cliente || item.rnc || '',
      item.nombre_cliente || '',
      item.operario || item.usuario || '',
      item.terminal || '',
      item.producto || '',
      item.cantidad !== undefined && item.cantidad !== null ? Number(item.cantidad) : 0,
      item.monto !== undefined && item.monto !== null ? Number(item.monto) : 0,
      item.impuesto !== undefined && item.impuesto !== null ? Number(item.impuesto) : 0,
      getFormaPagoText(item.formapago),
      getEstadoDGIIText(item.StatusDgii),
      item.ncfModificado && item.ncfModificado !== '-' ? item.ncfModificado : '',
      formatFecha(item.fechaModificado),
      getTipoBadgeText(item)
    ]

    rows.push(row)
  })

  const worksheet = XLSX.utils.aoa_to_sheet(rows)

  // Configuración de anchos de columna para visualización óptima
  worksheet['!cols'] = [
    { wch: 4 }, // A (vacía)
    { wch: 38 }, // B: TIPO DE FACTURA
    { wch: 18 }, // C: NÚMERO
    { wch: 18 }, // D: FECHA
    { wch: 14 }, // E: VENCE
    { wch: 14 }, // F: RNC
    { wch: 34 }, // G: NOMBRE
    { wch: 22 }, // H: OPERARIO
    { wch: 10 }, // I: TERMINAL
    { wch: 22 }, // J: PRODUCTO
    { wch: 12 }, // K: CANTIDAD
    { wch: 14 }, // L: MONTO
    { wch: 14 }, // M: ITBIS
    { wch: 18 }, // N: FORMA DE PAGO
    { wch: 16 }, // O: ESTADO DGII
    { wch: 18 }, // P: NCF MODIFICADO
    { wch: 18 }, // Q: FECHA MODIFICADO
    { wch: 10 } // R: TIPO
  ]

  const workbook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(workbook, worksheet, 'comprobantes')

  const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' })
  const blob = new Blob([excelBuffer], { type: 'application/octet-stream' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')

  link.href = url
  link.setAttribute('download', 'comprobantes.xlsx')
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

const ButtonexportComprobantes = ({ getParams, fallbackData = [] }: Props) => {
  const [loading, setLoading] = useState(false)
  const routeParams = useParams()

  const handleExport = async () => {
    try {
      setLoading(true)

      const filterParams = getParams ? getParams() : {}

      // Consultar todos los registros (rows: 100000) respetando todos los filtros actuales
      const exportParams = {
        ...filterParams,
        page: 1,
        rows: 100000
      }

      const res = await GetAllComprobantes(exportParams)

      if (res?.comprobantes && Array.isArray(res.comprobantes) && res.comprobantes.length > 0) {
        exportToExcelCustom(res.comprobantes)
      } else if (fallbackData.length > 0) {
        exportToExcelCustom(fallbackData)
      } else {
        alert('No se encontraron registros para exportar')
      }
    } catch (error) {
      console.error('Error al exportar comprobantes:', error)

      // Si falla la consulta masiva, respaldar con los datos actualmente en pantalla
      if (fallbackData.length > 0) {
        exportToExcelCustom(fallbackData)
      } else {
        alert('Ocurrió un error al obtener todos los comprobantes para la exportación.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <Button
      variant='contained'
      startIcon={loading ? <CircularProgress size={18} color='inherit' /> : <i className='tabler-upload' />}
      disabled={loading}
      className='is-full sm:is-auto'
      onClick={handleExport}
      color='inherit'
    >
      {loading ? 'Exportando...' : TraduccionPages(routeParams).botonExportar}
    </Button>
  )
}

export default ButtonexportComprobantes
