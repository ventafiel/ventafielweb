import React, { useState, useEffect } from 'react'

// MUI Imports
import CardContent from '@mui/material/CardContent'
import MenuItem from '@mui/material/MenuItem'
import Grid from '@mui/material/Grid'
import CustomTextField from '@core/components/mui/TextField'
import type { FiltroType } from '@/types/apps/Comprobantes/Ventas'
import { useAtom } from 'jotai'

import type { formasPago } from './atom';
import { ResValoresFiltro } from './atom'


export const ListTableOptions = ({ FiltroData, title, formaPago }: { FiltroData: FiltroType, title: string, formaPago: boolean }) => {

    const [dataFiltro, setDataFiltro] = useState(...[FiltroData])

    function getMonthsList() {
        const months = [
            { id: 1, name: 'Enero' },
            { id: 2, name: 'Febrero' },
            { id: 3, name: 'Marzo' },
            { id: 4, name: 'Abril' },
            { id: 5, name: 'Mayo' },
            { id: 6, name: 'Junio' },
            { id: 7, name: 'Julio' },
            { id: 8, name: 'Agosto' },
            { id: 9, name: 'Septiembre' },
            { id: 10, name: 'Octubre' },
            { id: 11, name: 'Noviembre' },
            { id: 12, name: 'Diciembre' }
        ]

        const currentMonthIndex = new Date().getMonth()

        const monthsList = months.slice(currentMonthIndex).concat(months.slice(0, currentMonthIndex))

        return monthsList.sort((a, b) => a.id - b.id)
    }

    function getYearsList() {
        const currentYear = new Date().getFullYear()

        const yearsList = []

        for (let i = 0; i < 15; i++) {
            yearsList.push(currentYear - i)
        }

        return yearsList
    }

    const [mesV, setMesV] = useState(String((new Date).getMonth() + 1))
    const [anioV, setAnioV] = useState(String(new Date().getFullYear()))


    const metodosPago: formasPago[] = [
        {
            valor: '1',
            metodo: 'Efectivo',
            allSelected: true
        },
        {
            valor: '2',
            metodo: 'Cheque/Transferencia/Depósito',
            allSelected: true
        },
        {
            valor: '3',
            metodo: 'Tarjeta de Débito/Credito',
            allSelected: true
        },
        {
            valor: '4',
            metodo: 'Venta a crédito',
            allSelected: true
        },
        {
            valor: '6',
            metodo: 'Nota de crédito',
            allSelected: true
        },
        {
            valor: '7',
            metodo: 'MIXTO',
            allSelected: true
        }
    ]


    //const valor = JSON.parse(localStorage.getItem('Values')!)

    const monthsList = getMonthsList()

    const yearsList = getYearsList()

    const [, setResValoresFiltro] = useAtom(ResValoresFiltro);

    /*const ValoresFiltro: FiltroType = {
        productos: dataFiltro.productos || [{ nombre: '' }],
        getOperarios: dataFiltro.getOperarios || [{ usuario: '' }],
        getTerminales: dataFiltro.getTerminales || [
            {
                terminal: ''
            }
        ],
        getClientes: dataFiltro.getClientes || [{ nombre: '' }],
        tiposFacturas: { tipos: dataFiltro.tiposFacturas.tipos || [{ nombre: '' }] },
        sucursales: dataFiltro.sucursales || [
            {
                rnc: '',
                nombre: ''
            }
        ]
    }*/


    /*const onHandleChange = async () => {
        try {
            // const FechaDesde = dateDesde?.getFullYear() + '-' + (dateDesde?.getMonth() + 1) + '-' + dateDesde?.getDate()
            // const FechaHasta = dateHasta?.getFullYear() + '-' + (dateHasta?.getMonth() + 1) + '-' + dateHasta?.getDate()
             const operario = String(ValoresFiltro.getOperarios.map(x => x.usuario)) || ''
             const terminal = String(ValoresFiltro.getTerminales.map(x => x.terminal)) || ''
             const producto = String(ValoresFiltro.productos.map(x => x.nombre)) || ''
             const tipofactura = String(ValoresFiltro.tiposFacturas.tipos.map(x => x.tipo)) || ''
             const nombre_cliente = String(ValoresFiltro.getClientes.map(x => x.nombre)) || ''

            const params: resFiltro = {
                rnc: sucursales || valor.rnc,
                mes: mes,
                anio: anioV,
                operario: operario,
                terminal: terminal,
                producto: producto,
                tiposFacturas: { tipos: tipofactura },
                nombre_cliente: cliente
            }


        } catch (error) {
            console.error('Error fetching customers:', error)
        }
    }*/

    const initFormaPago = () => {
        setResValoresFiltro((prevValue) => ({
            ...prevValue,
            metodoPago: {
                metodo: String([...metodosPago].map(x => x.metodo)),
                valor: String([...metodosPago].map(x => x.valor)),
                allSelected: Boolean([...metodosPago].map(x => x.metodo))
            }
        }));
    }

    const initProductos = () => {
        setResValoresFiltro((prevValue) => ({
            ...prevValue,
            producto: {
                producto: String([...dataFiltro?.productos].map(x => x.nombre)),
                allSelected: true
            }
        }));
    }

    const initTerminales = () => {
        setResValoresFiltro((prevValue) => ({
            ...prevValue,
            terminal: {
                terminal: String([...dataFiltro?.getTerminales].map(x => x.terminal)),
                allSelected: true
            }
        }));
    }

    const initClientes = () => {
        setResValoresFiltro((prevValue) => ({
            ...prevValue,
            nombre_cliente: {
                nombre_cliente: String([...dataFiltro?.getClientes].map(x => x.nombre)),
                allSelected: true
            }
        }));
    }

    const initOperarios = () => {
        setResValoresFiltro((prevValue) => ({
            ...prevValue,
            operario: {
                operario: String([...dataFiltro?.getOperarios].map(x => x.usuario)),
                allSelected: true
            }
        }));
    }

    const initTipoFacturas = () => {
        setResValoresFiltro((prevValue) => ({
            ...prevValue,
            tiposFacturas: {
                tipos: {
                    tipo: String([...dataFiltro?.tiposFacturas.tipos].map(x => x.tipo)),
                    nombre: String([...dataFiltro?.tiposFacturas.tipos].map(x => x.nombre)),
                    allSelected: true
                }
            }
        }));
    }

    const initSucursales = () => {
        setResValoresFiltro((prevValue) => ({
            ...prevValue,
            rnc: {
                rnc: String([...dataFiltro?.sucursales].map(x => x.rnc)),
                allSelected: true
            }
        }));
    }


    useEffect(() => {
        setDataFiltro(FiltroData)
    }, [FiltroData, setDataFiltro])


    useEffect(() => {
        setResValoresFiltro({
            producto: {
                producto: String([...dataFiltro?.productos].map(x => x.nombre)),
                allSelected: true
            },
            operario: {
                operario: String([...dataFiltro?.getOperarios].map(x => x.usuario)),
                allSelected: true
            },
            terminal: {
                terminal: String([...dataFiltro?.getTerminales].map(x => x.terminal)),
                allSelected: true
            },
            nombre_cliente: {
                nombre_cliente: String([...dataFiltro?.getClientes].map(x => x.nombre)),
                allSelected: true
            },
            tiposFacturas: {
                tipos: {
                    tipo: String([...dataFiltro?.tiposFacturas.tipos].map(x => x.tipo)),
                    nombre: String([...dataFiltro?.tiposFacturas.tipos].map(x => x.nombre)),
                    allSelected: true
                },

            },
            rnc: {
                rnc: String([...dataFiltro?.sucursales].map(x => x.rnc)) /*|| valor.rnc*/,
                allSelected: true
            },
            metodoPago: {
                metodo: String([...metodosPago].map(x => x.metodo)),
                valor: String([...metodosPago].map(x => x.valor)),
                allSelected: Boolean([...metodosPago].map(x => x.metodo))
            },
            mes: mesV,
            anio: anioV,
            page: 1,
            rows: 10

        });
    }, [FiltroData, dataFiltro])



    return (
        <Grid container spacing={6} className='step-22'>
            <Grid item xs={15} sm={6} md={4} lg={4}>
                <h1>{title}</h1>
                <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-4'>
                    <div className='flex items-center justify-between gap-4'>
                        <div className='flex items-center gap-3'>
                            {/* <AppReactDatepicker
              boxProps={{ className: 'is-full' }}
              selected={dateDesde}
              className='min-is-[300px]'
              dateFormat={'yyyy-MM-dd'}
              onChange={(date: Date) => setdateDesde(date)}
              customInput={<TextField label='Fecha Desde' />}
            /> */}
                            <CustomTextField
                                select
                                id='select-anio'
                                label='Año'
                                value={anioV}
                                onChange={(e) => {
                                    setResValoresFiltro((prevValue) => ({
                                        ...prevValue,
                                        anio: e.target.value
                                    }));
                                    setAnioV(e.target.value)
                                }}
                                className='min-is-[300px]'
                                SelectProps={{ displayEmpty: true }}
                            >
                                <MenuItem value=''>Año</MenuItem>
                                {/* Itera sobre los años para generar opciones */}
                                {yearsList.map((year, index) => (
                                    <MenuItem key={index} value={year}>
                                        {year}
                                    </MenuItem>
                                ))}
                            </CustomTextField>
                        </div>
                        <div className='flex items-center gap-2'>
                            {/* <AppReactDatepicker
              boxProps={{ className: 'is-full' }}
              selected={dateHasta}
              className='min-is-[300px]'
              dateFormat={'yyyy-MM-dd'}
              onChange={(date: Date) => setdateHasta(date)}
              customInput={<TextField label='Fecha Hasta' />}
            /> */}
                            <CustomTextField
                                select
                                label='Mes'
                                id='select-month'
                                value={mesV}
                                onChange={(e) => {
                                    setResValoresFiltro((prevValue) => ({
                                        ...prevValue,
                                        mes: e.target.value
                                    }));
                                    setMesV(e.target.value)
                                }

                                }
                                className='min-is-[300px]'
                                SelectProps={{ displayEmpty: true }}
                            >
                                <MenuItem value=''>Mes</MenuItem>
                                {/* Itera sobre los meses para generar opciones */}
                                {monthsList.map((month, index) => (
                                    <MenuItem key={index} value={month.id}>
                                        {month.name}
                                    </MenuItem>
                                ))}
                            </CustomTextField>
                        </div>

                        <div className='flex items-center gap-2'>
                            <CustomTextField
                                select
                                label='Sucursales'
                                variant='outlined'
                                defaultValue={'Todos'}
                                className='min-is-[300px]'
                                onChange={e => {
                                    if (e.target.value === 'Todos') {
                                        initSucursales();
                                    } else {
                                        setResValoresFiltro((prevValue) => ({
                                            ...prevValue,
                                            rnc: {
                                                rnc: e.target.value,
                                                allSelected: false
                                            }
                                        }));
                                    }
                                }}
                            >
                                <MenuItem key='all' value='Todos'>Todos</MenuItem>

                                {dataFiltro?.sucursales.map(x => (
                                    <MenuItem key={x.rnc || ''} value={x.rnc || ''}>
                                        {x.nombre}
                                    </MenuItem>
                                ))}
                            </CustomTextField>
                        </div>
                        <div className='flex items-center gap-2'>
                            <CustomTextField
                                select
                                label='Terminales'
                                variant='outlined'
                                defaultValue={'Todos'}
                                className='min-is-[300px]'
                                onChange={e => {
                                    if (e.target.value === 'Todos') {
                                        initTerminales();
                                    } else {
                                        setResValoresFiltro((prevValue) => ({
                                            ...prevValue,
                                            terminal: {
                                                terminal: e.target.value,
                                                allSelected: false
                                            }
                                        }));
                                    }
                                }}
                            >
                                <MenuItem key='all' value='Todos'>Todos</MenuItem>

                                {dataFiltro?.getTerminales.map(x => (
                                    <MenuItem key={x.terminal} value={x.terminal}>
                                        {x.terminal}
                                    </MenuItem>
                                ))}
                            </CustomTextField>
                        </div>
                    </div>
                    <div></div>
                </CardContent>
                <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-4'>
                    <div className='flex items-center justify-between gap-4'>
                        <div className='flex items-center gap-2'>
                            <CustomTextField
                                select
                                label='Productos'
                                variant='outlined'
                                defaultValue={'Todos'}
                                className='min-is-[300px]'
                                onChange={e => {
                                    if (e.target.value == 'Todos') {
                                        initProductos();
                                    } else {
                                        setResValoresFiltro((prevValue) => ({
                                            ...prevValue,
                                            producto: {
                                                producto: e.target.value,
                                                allSelected: false
                                            }
                                        }));

                                    }
                                }}
                            >
                                <MenuItem key='Todos' value='Todos'>Todos</MenuItem>

                                {dataFiltro?.productos.map(x => (
                                    <MenuItem key={x.nombre} value={x.nombre}>
                                        {x.nombre}
                                    </MenuItem>
                                ))}
                            </CustomTextField>
                        </div>
                        <div className='flex items-center gap-2'>
                            <CustomTextField
                                select
                                label='Operarios'
                                defaultValue={'Todos'}
                                variant='outlined'
                                className='min-is-[300px]'
                                onChange={e => {
                                    if (e.target.value == 'Todos') {

                                        initOperarios();
                                    } else {
                                        setResValoresFiltro((prevValue) => ({
                                            ...prevValue,
                                            operario: {
                                                operario: e.target.value,
                                                allSelected: false
                                            }
                                        }));
                                    }
                                }}
                            >
                                <MenuItem key='all' value='Todos'>Todos</MenuItem>

                                {dataFiltro?.getOperarios.map(x => (
                                    <MenuItem key={x.usuario} value={x.usuario}>
                                        {x.usuario}
                                    </MenuItem>
                                ))}
                            </CustomTextField>
                        </div>
                        <div className='flex items-center gap-2'>
                            <CustomTextField
                                select
                                label='Clientes'
                                variant='outlined'
                                className='min-is-[300px]'
                                defaultValue={'Todos'}
                                onChange={e => {
                                    if (e.target.value == 'Todos') {
                                        initClientes();
                                    } else {
                                        setResValoresFiltro((prevValue) => ({
                                            ...prevValue,
                                            nombre_cliente: {
                                                nombre_cliente: e.target.value,
                                                allSelected: false
                                            }
                                        }));
                                    }
                                }}
                            >
                                <MenuItem key='all' value='Todos'>Todos</MenuItem>

                                {dataFiltro?.getClientes.map(x => (
                                    <MenuItem key={x.nombre} value={x.nombre}>
                                        {x.nombre}
                                    </MenuItem>
                                ))}
                            </CustomTextField>
                        </div>
                        <div className='flex items-center gap-2'>
                            <CustomTextField
                                select
                                label='Tipos de Facturas'
                                variant='outlined'
                                className='min-is-[300px]'
                                defaultValue={'Todos'}
                                onChange={e => {
                                    if (e.target.value == 'Todos') {
                                        initTipoFacturas();
                                    } else {
                                        const values: string[] = (e.target.value).split(',');

                                        setResValoresFiltro((prevValue) => ({
                                            ...prevValue,
                                            tiposFacturas: {
                                                tipos: {
                                                    nombre: values[0],
                                                    tipo: values[1],
                                                    allSelected: false
                                                }
                                            }
                                        }));
                                    }
                                }}
                            >
                                <MenuItem key='all' value='Todos'>Todos</MenuItem>

                                {dataFiltro?.tiposFacturas.tipos.map(x => (
                                    <MenuItem key={x.tipo} value={`${x.nombre},${x.tipo}`}>
                                        {x.nombre}
                                    </MenuItem>
                                ))}
                            </CustomTextField>
                        </div>
                    </div>
                    <div></div>
                </CardContent>
                {(formaPago &&
                    <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-4'>
                        <div className='flex items-center gap-2'>
                            <CustomTextField
                                select
                                label='Formas de pagos'
                                variant='outlined'
                                className='min-is-[300px]'
                                defaultValue={'Todos'}
                                onChange={e => {
                                    if (e.target.value == 'Todos') {
                                        initFormaPago();
                                    } else {
                                        const values: string[] = (e.target.value).split(',');

                                        setResValoresFiltro((prevValue) => ({
                                            ...prevValue,

                                            metodoPago: {
                                                metodo: values[1],
                                                valor: values[0],
                                                allSelected: false
                                            }
                                        }));
                                    }
                                }}
                            >
                                <MenuItem key='all' value='Todos'>Todos</MenuItem>

                                {metodosPago.map(x => (
                                    <MenuItem key={x.valor} value={`${x.valor},${x.metodo}`} >
                                        {x.metodo}
                                    </MenuItem>
                                ))}
                            </CustomTextField>
                        </div>
                    </CardContent>
                )}

            </Grid>
        </Grid >

    )
}
