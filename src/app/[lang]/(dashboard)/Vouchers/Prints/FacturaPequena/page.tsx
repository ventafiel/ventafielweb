'use client'

import { FacturaComprobante } from '@/components/Comprobantes/atom';
import { Button, CardContent } from '@mui/material'
import Card from '@mui/material/Card'
import { useAtom } from 'jotai';
import { useRouter } from 'next/navigation';
import React, { useRef } from 'react'
import { useReactToPrint } from "react-to-print";
import QRCode from 'react-qr-code';


export default function FacturaPequena() {
    const data = useAtom(FacturaComprobante);

    const ref = useRef<HTMLDivElement>(null);

    const handlePrint = useReactToPrint({
        content: () => ref.current,
    });

    const router = useRouter();

    return (
        <Card>
            <div ref={ref}>
                <CardContent >
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                        <h2>{data[0].nombreEmpresa}</h2>
                        <p>{data[0].direccion1}</p>
                        <p>{data[0].direccion2}</p>
                        <p>{data[0].direccion3}</p>
                        <p>RNC:{data[0].rnc}</p>
                        <br />
                        <b>{data[0].tipoFactura}</b>
                        <td>------------------------------------------------------------------------</td>
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'left' }}>
                            <p>RNC: {data[0].rnc_cliente}</p>
                            <p>NCF: {data[0].ncf}</p>
                            <p>VALIDO HASTA: {data[0].fecha_vence?.toString().split("T")[0]}</p>
                            <p>FECHA: {data[0].fecha?.toString().split("T")[0]}</p>
                            <p>CANTIDAD: {data[0].cantidad}</p>
                            <p>PRODUCCTO: {data[0].producto}</p>
                            <p>MONTO: ${data[0].monto}</p>
                            <p>ITBIS: ${data[0].impuesto}</p>
                            <p>TOTAL: ${data[0].total}</p>
                        </div>
                        <td>------------------------------------------------------------------------</td>

                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
                            <h3>NCFMOVIL</h3>
                            <p>Soluciones tecnológicas de <b>Magycorp Technologies</b></p>
                            <p>SRL {`(809)`} 334 6037</p>
                            <QRCode value={data[0].encfTracker || ""} size={160} />
                        </div>
                    </div>

                </CardContent>
            </div >
            <CardContent >
                <Button startIcon={<i className='tabler-printer' />} onClick={handlePrint}>Imprimir</Button>
                <Button startIcon={<i className='tabler-arrow-left' />} onClick={() => { router.push('/Vouchers') }} >Volver</Button>
            </CardContent>
        </Card >
    )
}
