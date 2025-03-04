"use client";

import { FacturaComprobante } from '@/components/Comprobantes/atom';
import { Button, CardContent } from '@mui/material';
import Card from '@mui/material/Card';
import { useAtom } from 'jotai';
import { useRouter } from 'next/navigation';
import React, { useEffect, useRef, useState } from 'react';
import { useReactToPrint } from "react-to-print";

export default function FacturaGrande() {
    const [data] = useAtom(FacturaComprobante);
    const ref = useRef<HTMLDivElement>(null);
    const router = useRouter();
    const [userInfo, setUserInfo] = useState<Record<string, any> | null>(null);

    useEffect(() => {
        const storedUserInfo = localStorage.getItem("Userinfo");

        if (storedUserInfo) {
            try {
                const parsedUserInfo = JSON.parse(storedUserInfo);

                setUserInfo(parsedUserInfo);
            } catch (error) {
                console.error("Error al parsear userInfo:", error);
            }
        }
    }, []);

    const handlePrint = useReactToPrint({
        content: () => ref.current,
    });

    return (
        <Card>
            <div ref={ref} style={{ padding: '20px', maxWidth: '800px', margin: 'auto' }}>

                {/* Encabezado */}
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

                    {/* Información del usuario */}
                    <div style={{ textAlign: 'left' }}>
                        <p>Estatus: {data.estado === "EMI" ? "Emitida" : "Anulada"}</p>
                        <p>Fecha: {data.fecha?.toString().split('T')[0]}</p>
                        <p>Generado por: {userInfo?.rnc ?? "Desconocido"} </p>
                    </div>

                    <hr />
                    <br />

                    {/* Información del cliente */}
                    <div style={{ textAlign: 'left' }}>
                        <h2><b>{data.nombre_cliente}</b></h2>
                        <p>RNC: {data.rnc_cliente}</p>
                        <p>Dirección: {data.direccion1}</p>
                    </div>

                    <br />
                    <hr />

                    {/* Tabla de productos */}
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
                        <p>Subtotal: ${data.monto.toFixed(2)}</p>
                        <p>Impuesto: ${data.impuesto.toFixed(2)}</p>
                        <h3>Total: ${data.total.toFixed(2)}</h3>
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
