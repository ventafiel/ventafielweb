'use client'

import React, { useRef } from 'react'
import { useRouter } from 'next/navigation'
import { useAtom } from 'jotai'
import { useReactToPrint } from 'react-to-print'
import QRCode from 'react-qr-code'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Button from '@mui/material/Button'

import { FacturaComprobante } from '@/components/Comprobantes/atom'

export default function FacturaPequena() {
  const [data] = useAtom(FacturaComprobante)
  const ref = useRef<HTMLDivElement>(null)
  const router = useRouter()

  const handlePrint = useReactToPrint({
    content: () => ref.current
  })

  // Fechas formateadas
  const fecha = data.fecha?.toString().split('T')[0] || ''
  const fechaVence = data.fecha_vence?.toString().split('T')[0] || ''

  // Base neta sin ITBIS
  const montoSinItbis =
    Number(data.total) > Number(data.monto)
      ? Number(data.monto || 0)
      : Number(data.monto || 0) - Number(data.impuesto || 0)

  // Cálculos dinámicos (soporta precioUnitario del backend o cálculo neto automático)
  const precioUnitario = (data as any).precioUnitario
    ? Number((data as any).precioUnitario).toFixed(2)
    : data.cantidad
      ? (montoSinItbis / Number(data.cantidad)).toFixed(2)
      : montoSinItbis.toFixed(2)

  const esElectronica = Boolean(data.ncf?.toUpperCase().startsWith('E'))
  const ncfLabel = esElectronica ? 'e-NCF' : 'NCF'

  // Unidad de medida (soporta unidadMedida del backend o detección automática)
  const prodLower = data.producto?.toLowerCase() || ''
  const unidadMedida =
    (data as any).unidadMedida ||
    (prodLower.includes('gasolina') ||
      prodLower.includes('diesel') ||
      prodLower.includes('gasoil') ||
      prodLower.includes('glp') ||
      prodLower.includes('gnv')
      ? 'GL'
      : 'UND')

  // Extracción dinámica del Código de Seguridad desde la URL del QR (encfTracker)
  const getCodigoSeguridad = (tracker?: string | null) => {
    if (!tracker) return ''
    try {
      return new URL(tracker).searchParams.get('CodigoSeguridad') || ''
    } catch {
      const match = tracker.match(/CodigoSeguridad=([^&]+)/i)

      return match ? match[1] : ''
    }
  }

  const codigoSeguridad = getCodigoSeguridad(data.encfTracker)
  const clienteNombre = data.nombre_cliente?.trim() || ''
  const clienteRnc = data.rnc_cliente?.trim() || ''

  return (
    <Card sx={{ maxWidth: 380, margin: '20px auto', fontFamily: 'Courier New, Courier, monospace' }}>
      <div ref={ref} style={{ padding: 20 }}>
        <div>
          {/* Encabezado Emisor */}
          <b>{data.nombreEmpresa}</b>
          {data.direccion1 && <p>{data.direccion1}</p>}
          <p>RNC: {data.rnc}</p>
          <br />

          {/* Tipo de Comprobante y NCF */}
          <p>*************************************</p>
          <b>{data.tipoFactura}</b>
          <p>
            <b>{ncfLabel}: {data.ncf}</b>
          </p>
          <p>*************************************</p>
          <br />

          {/* Datos de Emisión y Cliente */}
          <p>Fecha Emisión: {fecha}</p>
          {fechaVence && <p>Válido Hasta: {fechaVence}</p>}
          {clienteRnc && <p>RNC/Cédula: {clienteRnc}</p>}
          {clienteNombre && <p>Cliente: {clienteNombre}</p>}

          {/* Tabla de Artículos */}
          <p>-------------------------------------</p>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
            <span style={{ width: '25%' }}>Cantidad</span>
            <span style={{ width: '45%' }}>Descripción</span>
            <span style={{ width: '30%', textAlign: 'right' }}>Unidad Medida</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
            <span style={{ width: '30%' }}>Precio</span>
            <span style={{ width: '35%', textAlign: 'center' }}>ITBIS</span>
            <span style={{ width: '35%', textAlign: 'right' }}>Valor</span>
          </div>
          <p>-------------------------------------</p>

          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
            <span style={{ width: '25%' }}>{data.cantidad}</span>
            <span style={{ width: '45%' }}>{data.producto}</span>
            <span style={{ width: '30%', textAlign: 'right' }}>{unidadMedida}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
            <span style={{ width: '30%' }}>{precioUnitario}</span>
            <span style={{ width: '35%', textAlign: 'center' }}>{Number(data.impuesto || 0).toFixed(2)}</span>
            <span style={{ width: '35%', textAlign: 'right' }}>{Number(montoSinItbis).toFixed(2)}</span>
          </div>
          <p>-------------------------------------</p>

          {/* Totales */}
          <div style={{ textAlign: 'right', fontSize: 13 }}>
            <p>Subtotal Gravado: {Number(montoSinItbis).toLocaleString('en-US', { minimumFractionDigits: 2 })}</p>
            <p>Total ITBIS: {Number(data.impuesto || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}</p>
            <b>Total: {Number(data.total || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}</b>
          </div>
          <p>-------------------------------------</p>

          {/* Sección de Timbre Electrónico (Solo si tiene comprobante electrónico) */}
          {data.encfTracker ? (
            <div style={{ textAlign: 'center', marginTop: 15 }}>
              <div style={{ background: '#ffffff', padding: 8, display: 'inline-block', borderRadius: 4 }}>
                <QRCode value={data.encfTracker} size={120} />
              </div>
              {codigoSeguridad && (
                <p style={{ marginTop: 10, fontSize: 11 }}>Código de Seguridad: {codigoSeguridad}</p>
              )}
              <p style={{ fontSize: 11 }}>Fecha de Firma Digital: {fecha}</p>
              <br />
            </div>
          ) : (
            <div style={{ textAlign: 'center', marginTop: 15 }}>
              <p style={{ fontSize: 11, opacity: 0.7 }}>Documento no fiscal</p>
            </div>
          )}
        </div>
      </div>

      {/* Botones de Acción */}
      <CardContent style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
        <Button variant='contained' startIcon={<i className='tabler-printer' />} onClick={handlePrint}>
          Imprimir
        </Button>
        <Button
          variant='outlined'
          startIcon={<i className='tabler-arrow-left' />}
          onClick={() => router.push('/Vouchers')}
        >
          Volver
        </Button>
      </CardContent>
    </Card>
  )
}
