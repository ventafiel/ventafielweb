"use client";

import { FacturaComprobante } from '@/components/Comprobantes/atom';
import { Button, CardContent } from '@mui/material';
import Card from '@mui/material/Card';
import { useAtom } from 'jotai';
import { useRouter } from 'next/navigation';
import React, { useRef } from 'react';
import { useReactToPrint } from "react-to-print";
import QRCode from 'react-qr-code';

export default function FacturaGrande() {
    const [data] = useAtom(FacturaComprobante);
    const ref = useRef<HTMLDivElement>(null);
    const router = useRouter();

    // const [userInfo, setUserInfo] = useState<Record<string, any> | null>(null);

    // useEffect(() => {
    //     const storedUserInfo = localStorage.getItem("Userinfo");

    //     if (storedUserInfo) {
    //         try {
    //             const parsedUserInfo = JSON.parse(storedUserInfo);

    //             setUserInfo(parsedUserInfo);
    //         } catch (error) {
    //             console.error("Error al parsear userInfo:", error);
    //         }
    //     }
    // }, []);

    const handlePrint = useReactToPrint({
        content: () => ref.current,
        documentTitle: "Factura",
        removeAfterPrint: true,
        pageStyle: `
            @page {
                size: A4;
                margin: 10mm;
            }
            body {
                -webkit-print-color-adjust: exact;
                print-color-adjust: exact;
                font-size: 12px;
                width: 100%;
                max-width: 100%; 
            }
            div[ref] {
                width: 100%;
                max-width: 100%; 
                margin: auto;
                padding: 20px;
            }
            table {
                width: 100%;
                max-width: 100%; 
                border-collapse: collapse;
            }
            th, td {
                border: 1px solid black;
                padding: 5px;
            }
            .factura-header-right {
                text-align: right;
                margin-right: 20px; 
            }
           
        `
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
                        <div style={{ textAlign: 'right' }} className="factura-header-right">
                            <h3>{data.tipoFactura}</h3>
                            <p><b>{data.ncf}</b></p>
                            <p>Válido hasta: {data.fecha_vence?.toString().split("T")[0]}</p>
                        </div>
                    </div>

                    {/* Información del usuario */}
                    <div style={{ textAlign: 'left' }}>
                        <p>Estatus: {data.estado === "EMI" ? "Emitida" : "Anulada"}</p>
                        <p>Fecha: {data.fecha?.toString().split('T')[0]}</p>
                        <p>Generado por: {data.usuario ?? "Desconocido"} </p>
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
                        <QRCode value={data.encfTracker || ""} size={160} />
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
