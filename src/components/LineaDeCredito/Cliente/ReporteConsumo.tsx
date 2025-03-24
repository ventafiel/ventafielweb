'use client'

import React, { useEffect, useState } from 'react'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import MenuItem from '@mui/material/MenuItem'
import Grid from '@mui/material/Grid'
import CustomTextField from '@core/components/mui/TextField'
import AppReactDatepicker from '@/libs/styles/AppReactDatepicker'
import Buttonexport from '@/components/utils/Buttonexport'
import { ReporteConsumo } from '@/libs/CreditcLine/CreditLineCards'
import { GetClientesReporteConsumo, GetGrupoReporteConsumo, GetOperarioAndTerminales, GetSucursarEmpresa, ReporteGetEmpresasPrepago, GetSubGrupoReporteConsumo, GetReporteTarjetBienteConsumo } from '@/libs/CreditcLine/reportes'
import type { Empresa, Sucursales, Cliente, Operario, Terminale, GrupoClientes, Subgrupo, Tarjetabiente } from '@/types/apps/LineaDeCredito/Reportes'
import ConsumoTable, { ConsumoData } from '../Provedor/Reportes/TableReporte/ConsumoTable'
import { BalanceCard, ProductsCard, StatisticsCard } from '../Provedor/Reportes/Cards'



const Reportesdeconsumo = () => {


    const today = new Date()

    const formatDateForApi = (date: any) => {
        const year = date.getFullYear()
        const month = String(date.getMonth() + 1).padStart(2, '0')
        const day = String(date.getDate()).padStart(2, '0')

        return `${year}-${month}-${day}`
    }

    // Estados
    const [data, setData] = useState<ConsumoData[]>([])
    const [globalFilter, setGlobalFilter] = useState('')
    const [dateCorte, setDateCorte] = useState<Date | null>(null)
    const [dateInicio, setDateInicio] = useState<Date | null>(today)
    const [dateFin, setDateFin] = useState<Date | null>(today)
    const [empresas, setEmpresas] = useState<Empresa[]>([])
    const [selectedRnc, setSelectedRnc] = useState<string>('')
    const [sucursales, setSucursales] = useState<Sucursales[]>([])
    const [selectedSucursal, setSelectedSucursal] = useState<{ rnc: string, nombre: string } | null>(null)
    const [clientes, setClientes] = useState<Cliente[]>([])
    const [gruposClientes, setGruposClientes] = useState<GrupoClientes[]>([])
    const [operarios, setOperarios] = useState<Operario[]>([])
    const [terminales, setTerminales] = useState<Terminale[]>([])
    const [subGrupos, setSubGrupos] = useState<Subgrupo[]>([])
    const [tarjetahabientes, setTarjetahabientes] = useState<Tarjetabiente[]>([])

    // Parámetros para filtrar
    const [params, setParams] = useState({
        empresaId: 0,
        sucursal: '',
        cliente: '',
        operario: '',
        fechaInicio: formatDateForApi(today),
        fechaFin: formatDateForApi(today),
        grupoCliente: '',
        subGrupo: '',
        tarjetahabiente: '',
        formaConsumo: '',
        terminal: '',
        cxcFilter: '',
        estado: '',
        tipoCliente: '',
        fechaCorte: '',
        rows: 10,
        page: 1,
        total: '0'
    })

    // Efecto para cargar sucursales cuando cambia el RNC seleccionado
    useEffect(() => {
        const fetchSucursales = async () => {
            if (selectedRnc) {
                try {
                    const resp = await GetSucursarEmpresa()

                    if (resp && resp.sucursal) {
                        setSucursales(resp.sucursal)
                    } else {
                        setSucursales([])
                    }
                } catch (error) {
                    //console.error('Error obteniendo sucursales:', error)
                    setSucursales([])
                }
            } else {
                setSucursales([])
            }
        }

        fetchSucursales()
    }, [selectedRnc])

    // Efecto para cargar clientes cuando cambia el RNC seleccionado
    useEffect(() => {
        const fetchClientes = async () => {
            if (selectedRnc) {
                try {
                    const resp = await GetClientesReporteConsumo(selectedRnc)

                    if (resp && resp.clientes) {
                        setClientes(resp.clientes)
                    } else {
                        setClientes([])
                    }
                } catch (error) {
                    //console.error('Error obteniendo clientes:', error)
                    setClientes([])
                }
            } else {
                setClientes([])
            }
        }

        fetchClientes()
    }, [selectedRnc])

    // Efecto para cargar operarios y terminales
    useEffect(() => {
        const fetchOperariosAndTerminales = async () => {
            if (selectedSucursal?.rnc) {
                try {
                    const resp = await GetOperarioAndTerminales(selectedSucursal?.rnc)

                    if (resp) {
                        setOperarios(resp.operarios || [])
                        setTerminales(resp.terminales || [])
                    } else {
                        setOperarios([])
                        setTerminales([])
                    }
                } catch (error) {
                    //console.error('Error obteniendo operarios y terminales:', error)
                    setOperarios([])
                    setTerminales([])
                }
            } else {
                setOperarios([])
                setTerminales([])
            }
        }

        fetchOperariosAndTerminales()
    }, [selectedSucursal?.rnc])

    // Efecto para cargar empresas al montar el componente
    useEffect(() => {
        const fetchEmpresas = async () => {
            try {
                const resp = await ReporteGetEmpresasPrepago()

                setEmpresas(resp.empresas || [])
            } catch (error) {
                //console.error('Error obteniendo empresas:', error)
            }
        }

        fetchEmpresas()
    }, [])

    // Función para manejar cambios en los inputs
    const handleInputChange = (
        field: keyof typeof params,
        value: string | number | boolean | Date | null
    ) => {
        setParams(prevData => ({
            ...prevData,
            [field]: value !== null ? value.toString() : ''
        }))

        // Manejo de fechas
        if (field === 'fechaCorte') {
            if (!value) {
                setParams(prev => ({ ...prev, fechaCorte: '' }))
                setDateCorte(null)
            } else {
                setParams(prev => ({ ...prev, fechaCorte: String(value) }))
                setDateCorte(value instanceof Date ? value : null)
            }
        }

        if (field === 'fechaInicio') {
            if (!value) {
                setParams(prev => ({ ...prev, fechaInicio: '' }))
                setDateInicio(null)
            } else {
                const formattedDate = value instanceof Date ? formatDateForApi(value) : String(value)

                setParams(prev => ({ ...prev, fechaInicio: formattedDate }))
                setDateInicio(value instanceof Date ? value : null)
            }
        }

        if (field === 'fechaFin') {
            if (!value) {
                setParams(prev => ({ ...prev, fechaFin: '' }))
                setDateFin(null)
            } else {
                const formattedDate = value instanceof Date ? formatDateForApi(value) : String(value)

                setParams(prev => ({ ...prev, fechaFin: formattedDate }))
                setDateFin(value instanceof Date ? value : null)
            }
        }

        // Manejo de cliente
        if (field === 'cliente') {
            const clienteId = value ? Number(value) : 0

            setParams(prevData => ({
                ...prevData,
                cliente: clienteId.toString()
            }))

            if (clienteId > 0) {
                fetchGruposCliente(clienteId)
                fetchTarjetahabientes(clienteId) // Cargar tarjetahabientes al seleccionar cliente
            } else {
                setGruposClientes([])
                setSubGrupos([])
                setTarjetahabientes([]) // Limpiar tarjetahabientes si no hay cliente
                setParams(prevData => ({
                    ...prevData,
                    grupoCliente: '',
                    subGrupo: '',
                    tarjetahabiente: ''
                }))
            }
        }

        // Manejo de grupoCliente para cargar subgrupos
        if (field === 'grupoCliente') {
            const grupoId = value ? Number(value) : 0

            if (grupoId > 0 && params.cliente) {
                fetchSubGrupos(Number(params.cliente), grupoId)
            } else {
                setSubGrupos([])
                setParams(prevData => ({
                    ...prevData,
                    subGrupo: ''
                }))
            }
        }

        // Manejo de empresa
        if (field === 'empresaId') {
            if (value === 0 || value === '0') {
                setSelectedRnc('')
                setSelectedSucursal(null)
                setParams(prev => ({ ...prev, sucursal: '' }))
            } else {
                const empresaIndex = Number(value) - 1

                if (empresas[empresaIndex]) {
                    setSelectedRnc(empresas[empresaIndex].rnc)
                    const values = JSON.parse(localStorage.getItem('Values') || '{}')

                    values.rnc = empresas[empresaIndex].rnc
                    localStorage.setItem('Values', JSON.stringify(values))
                    setSelectedSucursal(null)
                    setParams(prev => ({ ...prev, sucursal: '' }))
                }
            }
        }

        // Manejo de sucursal
        if (field === 'sucursal') {
            const sucursalValue = value as string

            if (!sucursalValue) {
                setSelectedSucursal(null)
            } else {
                const sucursalSeleccionada = sucursales.find(s => s.rnc === sucursalValue)

                if (sucursalSeleccionada) {
                    setSelectedSucursal({
                        rnc: sucursalSeleccionada.rnc,
                        nombre: sucursalSeleccionada.nombre
                    })
                }
            }
        }
    }

    // Fetch para grupos
    const fetchGruposCliente = async (clienteid: number) => {
        try {

            const response = await GetGrupoReporteConsumo(clienteid)



            if (response && Array.isArray(response)) {
                setGruposClientes(response)
            } else if (response && response.grupos) {
                setGruposClientes(response.grupos)
            } else {

                setGruposClientes([])
            }
        } catch (error) {

            setGruposClientes([])
        }
    }

    // Fetch para subgrupos
    const fetchSubGrupos = async (clienteid: number, areaid: number) => {
        try {

            const response = await GetSubGrupoReporteConsumo(clienteid, areaid)



            if (response && response.subgrupo) {
                setSubGrupos(response.subgrupo)
            } else {

                setSubGrupos([])
            }
        } catch (error) {

            setSubGrupos([])
        }
    }

    // Fetch para tarjetahabientes
    const fetchTarjetahabientes = async (clienteid: number) => {
        try {

            const response = await GetReporteTarjetBienteConsumo(clienteid)



            if (response && response.tarjetabiente) {
                setTarjetahabientes(response.tarjetabiente)
            } else {

                setTarjetahabientes([])
            }
        } catch (error) {

            setTarjetahabientes([])
        }
    }

    // Fetch para datos del reporte en table
    const fetchData = async () => {
        try {
            if (!selectedRnc || !params.fechaInicio || !params.fechaFin) {
                throw new Error('Faltan parámetros obligatorios: RNC de empresa, fecha de inicio o fecha de fin');
            }

            // Construir objeto de parámetros solo con valores existentes
            const apiParams: any = {
                clienteid: params.cliente ? Number(params.cliente) : 0,
                rnc_empresa: selectedRnc,
                fecha_desde: params.fechaInicio,
                fecha_hasta: params.fechaFin
            };

            // Agregar parámetros opcionales solo si tienen valores
            if (selectedSucursal?.rnc) apiParams.rnc_sucursal = selectedSucursal.rnc;
            if (params.operario) apiParams.operario = params.operario;
            if (params.terminal) apiParams.terminal = params.terminal;

            // No incluimos producto porque no está en tus params actuales

            if (params.grupoCliente) apiParams.grupoid = Number(params.grupoCliente);
            if (params.subGrupo) apiParams.subgrupoid = Number(params.subGrupo);
            if (params.tarjetahabiente) apiParams.tarjetahabienteid = Number(params.tarjetahabiente);
            if (params.estado) apiParams.estado = Number(params.estado);
            if (params.formaConsumo) apiParams.formaConsumir = params.formaConsumo;
            if (params.tipoCliente) apiParams.tipoconsumo = params.tipoCliente;
            if (globalFilter) apiParams.busqueda = globalFilter;

            const result = await ReporteConsumo(apiParams);

            setData(result.consumos || []);
            setParams(prev => ({
                ...prev,
                total: (result.consumos?.length || 0).toString()
            }));
        } catch (error) {
            //console.error('Error fetching report data:', error);
        }
    };


    // Datos para las tarjetas
    const totalPercentage = '0.0%'
    const balanceAmount = '$0.0k'
    const impuestoPercentage = '0.0%'
    const growthPercentage = '0.0%'
    const prepagoData = { percentage: '0.0%', count: '0,0' }
    const creditoData = { percentage: '25.5%', count: '0,0' }
    const productsCount = '0.0k'
    const totalChartData = [40, 20, 60, 30, 70, 40, 50]
    const productsChartData = [60, 50, 40, 45, 50, 30, 20, 10, 30, 15, 20]

    // Ejecutar búsqueda inicial al cargar el componente si tiene RNC seleccionado
    useEffect(() => {
        if (selectedRnc && params.fechaInicio && params.fechaFin) {
            fetchData();
        }
    }, []);

    return (
        <div>
            {/* Tarjetas de estadísticas */}
            <Grid container spacing={4} sx={{ mb: 6 }}>
                <Grid item xs={12} md={3}>
                    <StatisticsCard
                        title='Total'
                        value={totalPercentage}
                        icon='shopping-cart'
                        iconColor='error'
                        chartColor='#f44336'
                        chartData={totalChartData}
                    />
                </Grid>
                <Grid item xs={12} md={3}>
                    <BalanceCard
                        title='Balance'
                        title1v='Prepago'
                        title2v='Crédito'
                        Total={balanceAmount}
                        SubVtotal={prepagoData.count}
                        SubStotal={creditoData.count}
                        porcertaje={growthPercentage}
                        SubVporcertaje={prepagoData.percentage}
                        SubSporcertaje={creditoData.percentage}
                        valor={62.2}
                    />
                </Grid>
                <Grid item xs={12} md={3}>
                    <StatisticsCard
                        title='Impuesto'
                        value={impuestoPercentage}
                        icon='activity'
                        iconColor='warning'
                        chartColor='#ff9800'
                        chartData={[30, 50, 20, 40, 60, 50, 70]}
                    />
                </Grid>
                <Grid item xs={12} md={3}>
                    <ProductsCard
                        title='Productos'
                        value={productsCount}
                        icon='chart-pie'
                        chartColor='#4caf50'
                        chartData={productsChartData}
                    />
                </Grid>
            </Grid>

            {/* Filtros y tabla */}
            <Card sx={{ mb: 4 }}>
                <CardContent>
                    <Typography variant='h4' component='h2' sx={{ mb: 4 }}>
                        Reporte de Consumo
                    </Typography>

                    {/* Sección de filtros */}
                    <Grid container spacing={2} sx={{ mb: 4 }}>
                        {/* Empresa */}
                        <Grid item xs={12} md={3}>
                            <CustomTextField
                                select
                                fullWidth
                                label='Empresa'
                                value={params.empresaId}
                                onChange={e => handleInputChange('empresaId', Number(e.target.value))}
                            >
                                <MenuItem value={0}>Todas</MenuItem>
                                {empresas.map((empresa, index) => (
                                    <MenuItem key={empresa.rnc} value={index + 1}>
                                        {empresa.nombre}
                                    </MenuItem>
                                ))}
                            </CustomTextField>
                        </Grid>

                        {/* Sucursal */}
                        <Grid item xs={12} md={3}>
                            <CustomTextField
                                select
                                fullWidth
                                label='Sucursal'
                                value={params.sucursal}
                                onChange={e => handleInputChange('sucursal', e.target.value)}
                                disabled={!selectedRnc || sucursales.length === 0}
                            >
                                <MenuItem value='0'>Todas</MenuItem>
                                {sucursales.map((sucursal) => (
                                    <MenuItem key={sucursal.rnc} value={sucursal.rnc}>
                                        {sucursal.nombre}
                                    </MenuItem>
                                ))}
                            </CustomTextField>
                        </Grid>

                        {/* Cliente */}
                        <Grid item xs={12} md={3}>
                            <CustomTextField
                                select
                                fullWidth
                                label='Cliente'
                                value={params.cliente}
                                onChange={e => handleInputChange('cliente', e.target.value)}
                                disabled={!selectedRnc || clientes.length === 0}
                            >
                                <MenuItem value='0'>Todos</MenuItem>
                                {clientes.map((cliente) => (
                                    <MenuItem key={cliente.clienteid} value={cliente.clienteid.toString()}>
                                        {cliente.nombre}
                                    </MenuItem>
                                ))}
                            </CustomTextField>
                        </Grid>

                        {/* Operario */}
                        <Grid item xs={12} md={3}>
                            <CustomTextField
                                select
                                fullWidth
                                label='Operario'
                                value={params.operario}
                                onChange={e => handleInputChange('operario', e.target.value)}
                                disabled={!selectedSucursal?.rnc || operarios.length === 0}
                            >
                                <MenuItem value='0'>Todos</MenuItem>
                                {operarios.map((op) => (
                                    <MenuItem key={op.operarioId} value={op.operarioId.toString()}>
                                        {op.operario}
                                    </MenuItem>
                                ))}
                            </CustomTextField>
                        </Grid>

                        {/* Fecha de inicio */}
                        <Grid item xs={12} md={3}>
                            <AppReactDatepicker
                                selected={dateInicio}
                                boxProps={{ className: 'is-full' }}
                                id='fecha-inicio'
                                onChange={(date: Date | null) => handleInputChange('fechaInicio', date)}
                                customInput={<CustomTextField fullWidth label='Fecha de inicio' />}
                            />
                        </Grid>

                        {/* Fecha de fin */}
                        <Grid item xs={12} md={3}>
                            <AppReactDatepicker
                                selected={dateFin}
                                boxProps={{ className: 'is-full' }}
                                id='fecha-fin'
                                onChange={(date: Date | null) => handleInputChange('fechaFin', date)}
                                customInput={<CustomTextField fullWidth label='Fecha de fin' />}
                            />
                        </Grid>

                        {/* Estatus */}
                        <Grid item xs={12} md={3}>
                            <CustomTextField
                                select
                                fullWidth
                                label='Estatus'
                                value={params.estado}
                                onChange={e => handleInputChange('estado', e.target.value)}
                            >
                                <MenuItem value='0'>Todos</MenuItem>
                                <MenuItem value='1'>Sin facturar</MenuItem>
                                <MenuItem value='2'>Facturados</MenuItem>
                                <MenuItem value='3'>Anulados</MenuItem>

                            </CustomTextField>
                        </Grid>

                        {/* Grupo */}
                        <Grid item xs={12} md={3}>
                            <CustomTextField
                                select
                                fullWidth
                                label='Grupo'
                                value={params.grupoCliente}
                                onChange={e => handleInputChange('grupoCliente', e.target.value)}
                                disabled={params.cliente === ''}
                            >
                                <MenuItem value={0}>Todos</MenuItem>
                                {gruposClientes.map((grupo) => (
                                    <MenuItem key={grupo.grupoid} value={grupo.grupoid.toString()}>
                                        {grupo.nombre}
                                    </MenuItem>
                                ))}
                            </CustomTextField>
                        </Grid>

                        {/* SubGrupo */}
                        <Grid item xs={12} md={3}>
                            <CustomTextField
                                select
                                fullWidth
                                label='SubGrupo'
                                value={params.subGrupo}
                                onChange={e => handleInputChange('subGrupo', e.target.value)}
                                disabled={params.grupoCliente === '' || subGrupos.length === 0}
                            >
                                <MenuItem value={0}>Todos</MenuItem>
                                {subGrupos.map((subgrupo) => (
                                    <MenuItem key={subgrupo.subareaid} value={subgrupo.subareaid.toString()}>
                                        {subgrupo.nombre}
                                    </MenuItem>
                                ))}
                            </CustomTextField>
                        </Grid>

                        {/* Tarjetahabiente */}
                        <Grid item xs={12} md={3}>
                            <CustomTextField
                                select
                                fullWidth
                                label='Tarjetahabiente'
                                value={params.tarjetahabiente}
                                onChange={e => handleInputChange('tarjetahabiente', e.target.value)}
                                disabled={params.cliente === '' || tarjetahabientes.length === 0}
                            >
                                <MenuItem value={0}>Todos</MenuItem>
                                {tarjetahabientes.map((tarjetahabiente) => (
                                    <MenuItem key={tarjetahabiente.tarjetahabienteid} value={tarjetahabiente.tarjetahabienteid.toString()}>
                                        {tarjetahabiente.nombre}
                                    </MenuItem>
                                ))}
                            </CustomTextField>
                        </Grid>

                        {/* Tipo de consumo */}
                        <Grid item xs={12} md={3}>
                            <CustomTextField
                                select
                                fullWidth
                                label='Tipo de consumo'
                                value={params.tipoCliente}
                                onChange={e => handleInputChange('tipoCliente', e.target.value)}
                            >
                                <MenuItem value='0'>Todos</MenuItem>
                                <MenuItem value='C'>Credito</MenuItem>
                                <MenuItem value='P'>Prepago</MenuItem>
                            </CustomTextField>
                        </Grid>

                        {/* Forma de consumir */}
                        <Grid item xs={12} md={3}>
                            <CustomTextField
                                select
                                fullWidth
                                label='Forma de consumir'
                                value={params.formaConsumo}
                                onChange={e => handleInputChange('formaConsumo', e.target.value)}
                            >
                                <MenuItem value='0'>Todas</MenuItem>
                                <MenuItem value='1'>Tarjeta</MenuItem>
                                <MenuItem value='2'>Ticket</MenuItem>
                                <MenuItem value='3'>QR</MenuItem>
                            </CustomTextField>
                        </Grid>

                        {/* Terminal */}
                        <Grid item xs={12} md={3}>
                            <CustomTextField
                                select
                                fullWidth
                                label='Terminal'
                                value={params.terminal}
                                onChange={e => handleInputChange('terminal', e.target.value)}
                                disabled={!selectedSucursal?.rnc || terminales.length === 0}
                            >
                                <MenuItem value='0'>Todas</MenuItem>
                                {terminales.map((term, index) => (
                                    <MenuItem key={`terminal-${term.idTerminal}-${index}`} value={term.idTerminal.toString()}>
                                        {term.terminal || `Terminal ${term.idTerminal}`}
                                    </MenuItem>
                                ))}
                            </CustomTextField>
                        </Grid>

                        {/* Filtro cuenta por cobrar */}
                        {   /*<Grid item xs={12} md={3}>
              <CustomTextField
                select
                fullWidth
                label='Filtro cuenta por cobrar'
                value={params.cxcFilter}
                onChange={e => handleInputChange('cxcFilter', e.target.value)}
              >
                <MenuItem value=''>Todas</MenuItem>
                <MenuItem value='1'>CXC > 0</MenuItem>
                <MenuItem value='0'>CXC = 0</MenuItem>
              </CustomTextField>
            </Grid>*/}

                        {/* Fecha de corte */}
                        <Grid item xs={12} md={3}>
                            <AppReactDatepicker
                                selected={dateCorte}
                                boxProps={{ className: 'is-full' }}
                                id='fecha-corte'
                                onChange={(date: Date | null) => handleInputChange('fechaCorte', date)}
                                customInput={<CustomTextField fullWidth label='Fecha de corte cuenta por cobrar' />}
                            />
                        </Grid>
                    </Grid>

                    {/* Controles de la tabla */}
                    <Grid container spacing={2} alignItems='center' sx={{ mb: 2 }}>
                        {/* Consumos x Página */}
                        <Grid item xs={12} sm={6} md={3}>
                            <CustomTextField
                                select
                                label='Consumos x Página'
                                value={params.rows}
                                onChange={e => {
                                    setParams(prev => ({ ...prev, rows: Number(e.target.value), page: 1 }))
                                }}
                                className='is-[70px]'
                                fullWidth
                            >
                                <MenuItem value='30'>30</MenuItem>
                                <MenuItem value='50'>50</MenuItem>
                                <MenuItem value='100'>100</MenuItem>
                                <MenuItem value='200'>200</MenuItem>
                                <MenuItem value='300'>300</MenuItem>
                            </CustomTextField>
                        </Grid>

                        {/* Búsqueda */}
                        <Grid item xs={12} sm={6} md={3}>
                            <CustomTextField
                                placeholder='Búsqueda'
                                value={globalFilter ?? ''}
                                onChange={e => setGlobalFilter(e.target.value)}
                                fullWidth
                            />
                        </Grid>

                        {/* Botón Buscar */}
                        <Grid item xs={12} sm={6} md={3}>
                            <Button
                                variant='contained'
                                fullWidth
                                startIcon={<i className='tabler-search'></i>}
                                onClick={fetchData}
                            >
                                Buscar
                            </Button>
                        </Grid>

                        {/* Exportar */}
                        <Grid item xs={12} sm={6} md={3}>
                            <Buttonexport data={data} />
                        </Grid>
                    </Grid>

                    {/* Tabla de consumo */}
                    <ConsumoTable
                        data={data}
                        globalFilter={globalFilter}
                        setGlobalFilter={setGlobalFilter}
                        params={params}
                        setParams={setParams}
                    />
                </CardContent>
            </Card>
        </div>
    )
}

export default Reportesdeconsumo
