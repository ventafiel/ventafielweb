"use client";

import { FacturaComprobante } from '@/components/Comprobantes/atom';
import { Button, CardContent } from '@mui/material'
import Card from '@mui/material/Card'
import { useAtom } from 'jotai';
import { useRouter } from 'next/navigation';
import React, { useRef } from 'react'
import { useReactToPrint } from "react-to-print";

export default function FacturaGrande() {
    const [data] = useAtom(FacturaComprobante);
    const ref = useRef<HTMLDivElement>(null);

    const handlePrint = useReactToPrint({
        content: () => ref.current,
    });

    const router = useRouter();

    return (
        <Card>
            <div ref={ref} style={{ padding: '20px', maxWidth: '800px', margin: 'auto' }}>

                {/* contenido cabeza  */}
                <CardContent>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                        <div style={{ textAlign: 'left' }}>
                            <h2>{data.nombreEmpresa} ({data.rnc})</h2>
                            <p>RNC: {data.rnc}</p>
                            <p>{data.direccion1}</p>
                            <p>Tel: {data.numero}</p>
                            <p>Teléfono: {data.telefono}</p>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                            <h3>{data.tipoFactura}</h3>
                            <p><b>{data.ncf}</b></p>
                            <p>Válido hasta: {data.fecha_vence?.toString().split("T")[0]}</p>
                        </div>
                    </div>
                    {/* contenido medio */}
                    <br />
                    <div style={{ textAlign: 'left' }}>
                        <p>Estatus: {data.estado === "EMI" ? "Emitida" : "Anulada"}</p>
                        <p>Fecha: {data.fecha}</p>
                        <p>Generado por: {data.usuario}</p>
                    </div>
                    <hr />

                    <br />
                    <br />

                    {/* Contenido cliente  */}
                    <div style={{ textAlign: 'left' }}>
                        <h2><b> {data.nombre_cliente}</b></h2>
                        <p>RNC: {data.rnc_cliente}</p>
                        <p>Dirección: {data.direccion1}</p>
                        <p> </p>
                    </div>
                    <br />
                    <hr />
                    <table className="w-full border border-collapse mt-3">
                        <thead className="bg-gray-200 text-left">
                            <tr>
                                <th className="p-2 border">Cant</th>
                                <th className="p-2 border">Unidad</th>
                                <th className="p-2 border">Descripción</th>
                                <th className="p-2 border">Precio</th>
                                <th className="p-2 border">Impuesto</th>
                                <th className="p-2 border">Total</th>
                            </tr>
                        </thead>
                        <tbody className="border-t-2 border-b-2">
                            <tr>
                                <td className="p-2 border">{data.cantidad}</td>
                                <td className="p-2 border">Und</td>
                                <td className="p-2 border">{data.producto}</td>
                                <td className="p-2 border">${data.monto.toFixed(2)}</td>
                                <td className="p-2 border">${data.impuesto.toFixed(2)}</td>
                                <td className="p-2 border">${data.total.toFixed(2)}</td>
                            </tr>
                        </tbody>
                    </table>

                    <hr />
                    <div style={{ textAlign: 'right', marginTop: '10px' }}>
                        <p>Subtotal: ${data.monto}</p>
                        <p>Impuesto: ${data.impuesto}</p>
                        <h3>Total: ${data.total}</h3>
                    </div>
                    <hr />
                    <div style={{ textAlign: 'center', marginTop: '20px' }}>
                        <h3>NCFMOVIL</h3>
                        <p>Soluciones tecnológicas de <b>Magycorp Technologies</b></p>
                        <p>SRL (809) 334 6037</p>
                    </div>
                </CardContent>
            </div>
            <CardContent>
                <Button startIcon={<i className='tabler-printer' />} onClick={handlePrint}>Imprimir</Button>
                <Button startIcon={<i className='tabler-arrow-left' />} onClick={() => router.push('/Vouchers')}>Volver</Button>
            </CardContent>
        </Card>
    );
}
