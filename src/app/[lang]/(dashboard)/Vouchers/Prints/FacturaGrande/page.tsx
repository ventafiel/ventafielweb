'use client'

import React, { useRef } from 'react'
import { useRouter } from 'next/navigation'
import { useAtom } from 'jotai'
import { useReactToPrint } from 'react-to-print'
import QRCode from 'react-qr-code'

// MUI Imports
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Button from '@mui/material/Button'

// import Box from '@mui/material/Box'

// Store Imports
import { FacturaComprobante } from '@/components/Comprobantes/atom'

export default function FacturaGrande() {
  const [data] = useAtom(FacturaComprobante)
  const ref = useRef<HTMLDivElement>(null)
  const router = useRouter()

  const handlePrint = useReactToPrint({
    content: () => ref.current,
    documentTitle: `Factura_${data?.ncf || 'grande'}`,
    pageStyle: `
      @page {
        size: A4;
        margin: 12mm 15mm;
      }
      @media print {
        html, body {
          margin: 0 !important;
          padding: 0 !important;
          background: #ffffff !important;
          color: #000000 !important;
          font-family: Arial, Helvetica, sans-serif !important;
        }
        .no-print {
          display: none !important;
        }
        .factura-print-area {
          box-shadow: none !important;
          border: none !important;
          padding: 0 !important;
          margin: 0 !important;
          width: 100% !important;
          max-width: 100% !important;
          background-color: #ffffff !important;
          color: #000000 !important;
        }
        .factura-print-area * {
          color: #000000 !important;
        }
        .status-badge {
          background-color: #0d6efd !important;
          color: #ffffff !important;
          -webkit-print-color-adjust: exact;
          print-color-adjust: exact;
        }
      }
    `
  })

  // Modo demo si se entra directo sin seleccionar comprobante
  const isDemo = !data?.ncf && !data?.rnc

  // Formateadores de fecha
  const formatFechaDisplay = (val?: string | null) => {
    if (!val) return isDemo ? '11/11/2026' : ''
    try {
      const dPart = val.split('T')[0]
      const [y, m, d] = dPart.split('-')
      if (y && m && d) return `${d}/${m}/${y}`

      return val
    } catch {
      return val || ''
    }
  }

  const formatFechaFirma = (val?: string | null) => {
    if (!val) return isDemo ? '11-11-2026 10:23:41' : ''
    try {
      const [dPart, tPart] = val.split('T')
      const [y, m, d] = dPart.split('-')
      const time = tPart ? tPart.split('.')[0] : '00:00:00'
      if (y && m && d) return `${d}-${m}-${y} ${time}`
      
      return val
    } catch {
      return val || ''
    }
  }

  const formatMoney = (val?: number | string | null) => {
    const num = Number(val)
    if (isNaN(num)) return '0.00'

    return num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  }

  // Extracción de Código de Seguridad desde la URL del QR
  const getCodigoSeguridad = (tracker?: string | null) => {
    if (!tracker) return isDemo ? 'KrVWCM' : ''
    try {
      return new URL(tracker).searchParams.get('CodigoSeguridad') || ''
    } catch {
      const match = tracker.match(/CodigoSeguridad=([^&]+)/i)

      return match ? match[1] : isDemo ? 'KrVWCM' : ''
    }
  }

  // Datos de la empresa y comprobante
  const nombreEmpresa = data?.nombreEmpresa || (isDemo ? 'SYKRYS GAS STATION S A' : 'EMPRESA')
  const rncEmpresa = data?.rnc || (isDemo ? '101875951' : '')
  const direccionEmpresa = data?.direccion1 || (isDemo ? 'Carr la Isabela Cuesta Hermosa 2, Arroyo Hondo' : '')
  const telefonoEmpresa = data?.telefono || data?.numero || (isDemo ? '(809) 566.2456' : '')

  const ncf = data?.ncf || (isDemo ? 'E310000040803' : '')
  const esElectronica = ncf.toUpperCase().startsWith('E')
  const ncfLabel = esElectronica ? 'e-NCF' : 'NCF'
  const tipoFactura = data?.tipoFactura || (isDemo ? 'FACTURA ELECTRONICA CON VALOR FISCAL' : 'Factura')

  const fechaEmision = formatFechaDisplay(data?.fecha)
  const fechaVence = formatFechaDisplay(data?.fecha_vence)
  const operario = data?.operario || data?.usuario || (isDemo ? 'Pablo Duran' : 'Administrador')
  const estadoLabel = data?.estado === 'EMI' ? 'Emitida' : data?.estado || (isDemo ? 'Emitida' : 'Emitida')

  // Datos del cliente
  const clienteNombre = data?.nombre_cliente?.trim() || (isDemo ? 'FRANCO FERNANDEZ & ASOCIADOS SRL' : '')
  const clienteRnc = data?.rnc_cliente?.trim() || (isDemo ? '101635347' : '')
  const clienteDireccion = isDemo ? 'ANGEL SEVERO CABRAL 38-A' : ''
  const clienteRef = isDemo ? '5497003' : ''

  // Productos y montos
  const cantidad = Number(data?.cantidad) || (isDemo ? 6.30 : 1)
  const producto = data?.producto || (isDemo ? 'Gasolina Regular' : 'Consumo general')

  const prodLower = producto.toLowerCase()
  const unidadMedida =
    (data as any).unidadMedida ||
    (prodLower.includes('gasolina') ||
      prodLower.includes('diesel') ||
      prodLower.includes('gasoil') ||
      prodLower.includes('glp') ||
      prodLower.includes('gnv')
      ? 'Gal'
      : 'Und')

  const montoTotal = Number(data?.total) || (isDemo ? 2000.0 : Number(data?.monto || 0))
  const impuesto = Number(data?.impuesto) || 0
  const subtotalNeto =
    Number(data?.total) > Number(data?.monto)
      ? Number(data?.monto || 0)
      : montoTotal - impuesto

  const precioUnitario = (data as any).precioUnitario
    ? Number((data as any).precioUnitario)
    : cantidad > 0
      ? subtotalNeto / cantidad
      : subtotalNeto

  const encfTracker =
    data?.encfTracker ||
    (isDemo
      ? 'https://fc.dgii.gov.do/testecf/ConsultaTimbreFC?RncEmisor=101875951&ENCF=E310000040803&MontoTotal=2000.00&CodigoSeguridad=KrVWCM'
      : null)

  const codigoSeguridad = getCodigoSeguridad(encfTracker)
  const fechaFirma = formatFechaFirma(data?.fecha)

  return (
      <Card
        sx={{
          maxWidth: 900,
          margin: '24px auto',
          border: theme => `1px solid ${theme.palette.divider}`,
          borderRadius: '12px',
          boxShadow: 'var(--mui-customShadows-md, 0 4px 16px rgba(0,0,0,0.1))'
        }}
      >
        <div ref={ref} className='factura-print-area' style={{ padding: '36px 40px', backgroundColor: 'inherit' }}>
          {/* Encabezado Superior */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
            {/* Lado Izquierdo: Empresa y Emisión */}
            <div style={{ maxWidth: '60%' }}>
              <h2 style={{ margin: '0 0 4px 0', fontSize: '20px', fontWeight: 700 }}>
                {nombreEmpresa} {rncEmpresa && `(${rncEmpresa})`}
              </h2>
              {rncEmpresa && <p style={{ margin: '2px 0', fontSize: '13px' }}>RNC: {rncEmpresa}</p>}
              {direccionEmpresa && <p style={{ margin: '2px 0', fontSize: '13px' }}>{direccionEmpresa}</p>}
              {telefonoEmpresa && <p style={{ margin: '2px 0', fontSize: '13px' }}>Telefono: {telefonoEmpresa}</p>}

              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 12 }}>
                <span style={{ fontSize: '13px' }}>Status:</span>
                <span
                  className='status-badge'
                  style={{
                    backgroundColor: '#7367F0',
                    color: '#ffffff',
                    padding: '2px 12px',
                    borderRadius: '14px',
                    fontSize: '12px',
                    fontWeight: 600
                  }}
                >
                  {estadoLabel}
                </span>
              </div>
              <p style={{ margin: '4px 0 2px 0', fontSize: '13px' }}>Fecha: {fechaEmision}</p>
              <p style={{ margin: '2px 0', fontSize: '13px' }}>Generado por: {operario}</p>
            </div>

            {/* Lado Derecho: Comprobante y Vencimiento */}
            <div style={{ textAlign: 'right', maxWidth: '40%' }}>
              <h3 style={{ margin: '0 0 4px 0', fontSize: '16px', fontWeight: 700 }}>{tipoFactura}</h3>
              <p style={{ margin: '2px 0', fontSize: '15px', fontWeight: 700 }}>
                {ncfLabel}: {ncf}
              </p>
              {fechaVence && <p style={{ margin: '2px 0', fontSize: '13px' }}>Válido hasta: {fechaVence}</p>}
            </div>
          </div>

          {/* Información del Cliente */}
          {(clienteNombre || clienteRnc) && (
            <div style={{ margin: '24px 0 20px 0', textAlign: 'left' }}>
              {clienteNombre && (
                <h3 style={{ margin: '0 0 4px 0', fontSize: '16px', fontWeight: 700, textTransform: 'uppercase' }}>
                  {clienteNombre}
                </h3>
              )}
              {clienteRnc && <p style={{ margin: '2px 0', fontSize: '13px' }}>RNC: {clienteRnc}</p>}
              {clienteDireccion && <p style={{ margin: '2px 0', fontSize: '13px' }}>{clienteDireccion}</p>}
              {clienteRef && <p style={{ margin: '2px 0', fontSize: '13px' }}>{clienteRef}</p>}
            </div>
          )}

          {/* Tabla de Productos */}
          <div style={{ marginTop: 24 }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid #333' }}>
                  <th style={{ padding: '8px 4px', fontSize: '13px', fontWeight: 700, width: '10%' }}>Cant</th>
                  <th style={{ padding: '8px 4px', fontSize: '13px', fontWeight: 700, width: '12%' }}>Unidad</th>
                  <th style={{ padding: '8px 4px', fontSize: '13px', fontWeight: 700, width: '38%' }}>Descripción</th>
                  <th style={{ padding: '8px 4px', fontSize: '13px', fontWeight: 700, width: '14%', textAlign: 'right' }}>Precio</th>
                  <th style={{ padding: '8px 4px', fontSize: '13px', fontWeight: 700, width: '12%', textAlign: 'right' }}>Impuesto</th>
                  <th style={{ padding: '8px 4px', fontSize: '13px', fontWeight: 700, width: '14%', textAlign: 'right' }}>Total</th>
                </tr>
              </thead>
              <tbody>
                <tr style={{ borderBottom: '1px solid #444' }}>
                  <td style={{ padding: '12px 4px', fontSize: '13px' }}>{cantidad.toFixed(2)}</td>
                  <td style={{ padding: '12px 4px', fontSize: '13px' }}>{unidadMedida}</td>
                  <td style={{ padding: '12px 4px', fontSize: '13px' }}>{producto}</td>
                  <td style={{ padding: '12px 4px', fontSize: '13px', textAlign: 'right' }}>${formatMoney(precioUnitario)}</td>
                  <td style={{ padding: '12px 4px', fontSize: '13px', textAlign: 'right' }}>${formatMoney(impuesto)}</td>
                  <td style={{ padding: '12px 4px', fontSize: '13px', textAlign: 'right' }}>${formatMoney(montoTotal)}</td>
                </tr>
              </tbody>
            </table>

            {/* Bloque de Totales */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', marginTop: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'flex-end', width: '280px', gap: 16, margin: '3px 0' }}>
                <span style={{ fontSize: '14px', flex: 1, textAlign: 'right' }}>Subtotal:</span>
                <span style={{ fontSize: '14px', minWidth: '95px', textAlign: 'right' }}>${formatMoney(subtotalNeto)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', width: '280px', gap: 16, margin: '3px 0' }}>
                <span style={{ fontSize: '14px', flex: 1, textAlign: 'right' }}>Impuesto:</span>
                <span style={{ fontSize: '14px', minWidth: '95px', textAlign: 'right' }}>${formatMoney(impuesto)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', width: '280px', gap: 16, margin: '6px 0', fontWeight: 700 }}>
                <span style={{ fontSize: '16px', flex: 1, textAlign: 'right' }}>Total: RD$</span>
                <span style={{ fontSize: '16px', minWidth: '95px', textAlign: 'right' }}>${formatMoney(montoTotal)}</span>
              </div>
            </div>
          </div>

          {/* Sección de Timbre Electrónico */}
          {encfTracker && (
            <div style={{ marginTop: 28, textAlign: 'left' }}>
              <h4 style={{ margin: '0 0 12px 0', fontSize: '15px', fontWeight: 700 }}>
                Detalles de Timbre Electrónico:
              </h4>
              <div style={{ padding: 6, backgroundColor: '#ffffff', display: 'inline-block', borderRadius: 4 }}>
                <QRCode value={encfTracker} size={110} />
              </div>
              {codigoSeguridad && (
                <p style={{ margin: '10px 0 2px 0', fontSize: '12px' }}>
                  Codigo de Seguridad: {codigoSeguridad}
                </p>
              )}
              <p style={{ margin: '2px 0', fontSize: '12px' }}>
                Fecha de Firma: {fechaFirma}
              </p>
              <div style={{ borderBottom: '1px dotted #888', marginTop: 24 }} />
            </div>
          )}
        </div>

        {/* Botones de Acción */}
        <CardContent className='no-print' style={{ display: 'flex', gap: 12, padding: '16px 40px' }}>
          <Button
            variant='contained'
            startIcon={<i className='tabler-printer' />}
            onClick={handlePrint}
            sx={{
              backgroundColor: '#7367F0',
              color: '#ffffff',
              fontWeight: 600,
              textTransform: 'none',
              borderRadius: '8px',
              px: 3,
            boxShadow: 'none',
              '&:hover': {
                backgroundColor: '#6354e6',
                boxShadow: '0 4px 12px rgba(115, 103, 240, 0.4)'
              }
            }}
          >
            Imprimir
          </Button>
          <Button
            variant='outlined'
            startIcon={<i className='tabler-arrow-left' />}
            onClick={() => router.push('/Vouchers')}
            sx={{
              textTransform: 'none',
              fontWeight: 600,
              borderRadius: '8px',
              borderColor: 'divider',
            color: 'text.primary',
              '&:hover': {
                borderColor: 'text.secondary',
                backgroundColor: 'action.hover'
              }
            }}
          >
            Volver
          </Button>
        </CardContent>
      </Card>
      )
}
