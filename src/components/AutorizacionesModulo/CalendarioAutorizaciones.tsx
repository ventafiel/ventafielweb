'use client'

import { useState, useEffect, useRef } from 'react'
import { Card, CardContent, Grid, MenuItem, Typography } from '@mui/material'
import CustomTextField from '@/@core/components/mui/TextField'
import {
    getDoctoresByEmpresaId,
    getCategoriasServicios,
    getCategoriasDoctores,
    GetSolicitudesMedicasCalendario
} from '@/libs/Autorizaciones/AutorizacionesApi'
import CalendarWrapperAutorizaciones from './Calendario/CalendarWrapperAutorizaciones'
import AppFullCalendar from '@/libs/styles/AppFullCalendar'
import type { EventType } from '@/types/apps/Reservaciones/calendarTypes'
import AccionPermisoWrapper from '@/components/AccionPermisoWrapper'
import { ACTION_IDS } from '@/const/actionIds'

type Doctor = { doctorID: number; nombreDoctor: string }
type CategoriaServicio = { id: number; nombre: string }
type CategoriaDoctor = { id: number; nombre: string }

// Sentinel value: '0' = sin filtro (Todos/Todas)
const TODOS = '0'

const CalendarioAutorizaciones = () => {
    const [doctores, setDoctores] = useState<Doctor[]>([])
    const [categoriasServicio, setCategoriasServicio] = useState<CategoriaServicio[]>([])
    const [categoriasDoctores, setCategoriasDoctores] = useState<CategoriaDoctor[]>([])
    const [events, setEvents] = useState<EventType[]>([])

    const [filtros, setFiltros] = useState({
        doctorId: TODOS,
        categoriaServicioId: TODOS,
        categoriaDoctorId: TODOS,
        busqueda: ''
    })

    const [busquedaInput, setBusquedaInput] = useState('')
    const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

    // Debounce busqueda 500ms
    useEffect(() => {
        if (debounceRef.current) clearTimeout(debounceRef.current)

        debounceRef.current = setTimeout(() => {
            setFiltros(prev => ({ ...prev, busqueda: busquedaInput }))
        }, 500)

        return () => {
            if (debounceRef.current) clearTimeout(debounceRef.current)
        }
    }, [busquedaInput])

    // Cargar dropdowns una sola vez
    useEffect(() => {
        const empresaId = JSON.parse(localStorage.getItem('Values')!).empresaId

        getDoctoresByEmpresaId(empresaId)
            .then((data: any[]) => setDoctores(data ?? []))
            .catch(() => setDoctores([]))

        getCategoriasServicios()
            .then((data: any[]) => setCategoriasServicio(data ?? []))
            .catch(() => setCategoriasServicio([]))

        getCategoriasDoctores()
            .then((data: any[]) => setCategoriasDoctores(data ?? []))
            .catch(() => setCategoriasDoctores([]))
    }, [])

    // Re-cargar eventos al cambiar filtros
    useEffect(() => {
        const empresaId = JSON.parse(localStorage.getItem('Values')!).empresaId

        const activeFilters = {
            ...(filtros.doctorId !== TODOS && { doctorId: filtros.doctorId }),
            ...(filtros.categoriaServicioId !== TODOS && { categoriaServicioId: filtros.categoriaServicioId }),
            ...(filtros.categoriaDoctorId !== TODOS && { categoriaDoctorId: filtros.categoriaDoctorId }),
            ...(filtros.busqueda && { busqueda: filtros.busqueda })
        }

        GetSolicitudesMedicasCalendario(empresaId, activeFilters)
            .then((data: any[]) => {
                const mapped: EventType[] = (data ?? []).map((s: any) => ({
                    id: s.idSolicitudMedica,
                    title: s.nombreSolicitud,
                    start: new Date(s.fechaSolicitud),
                    end: new Date(s.fechaSolicitud),
                    allDay: true,
                    url: '',
                    description: s.descripcion || '',
                    isEnable: true,
                    extendedProps: {
                        calendar: s.estado,
                        description: s.descripcion || '',
                        nombrePaciente: s.nombrePaciente,
                        nombreDoctor: s.nombreDoctor,
                        nombreServicio: s.nombreServicio,
                        precioServicio: s.precioServicio,
                        montoSeguro: s.montoSeguro,
                        cedulaPaciente: s.cedulaPaciente,
                        especialidad: s.especialidad,
                        fechaSolicitud: s.fechaSolicitud,
                        estado: s.estado,
                        idSolicitudMedica: s.idSolicitudMedica,
                        pacienteId: s.pacienteId
                    },
                    articulo: s.pacienteId,
                    eventId: s.idSolicitudMedica
                }))

                setEvents(mapped)
            })
            .catch(() => setEvents([]))
    }, [filtros])

    return (
        <div className='flex flex-col gap-4'>
            <Card>
                <CardContent>
                    <Typography variant='h5' className='mbe-4'>
                        Filtros de calendario
                    </Typography>
                    <Grid container spacing={2}>
                        <AccionPermisoWrapper accionId={ACTION_IDS.FILTRO_DOCTORES}>
                            <Grid item xs={12} sm={6} md={3}>
                                <CustomTextField
                                    select
                                    value={filtros.doctorId}
                                    fullWidth
                                    label='Doctores'
                                    onChange={(e) =>
                                        setFiltros((prev) => ({ ...prev, doctorId: e.target.value }))
                                    }
                                >
                                    <MenuItem value={TODOS}>Todos</MenuItem>
                                    {doctores.map((d) => (
                                        <MenuItem key={d.doctorID} value={String(d.doctorID)}>
                                            {d.nombreDoctor}
                                        </MenuItem>
                                    ))}
                                </CustomTextField>
                            </Grid>
                        </AccionPermisoWrapper>

                        <AccionPermisoWrapper accionId={ACTION_IDS.FILTRO_CATEGORIA_SERVICIO}>
                            <Grid item xs={12} sm={6} md={3}>
                                <CustomTextField
                                    select
                                    value={filtros.categoriaServicioId}
                                    fullWidth
                                    label='Categoría de servicio'
                                    onChange={(e) =>
                                        setFiltros((prev) => ({ ...prev, categoriaServicioId: e.target.value }))
                                    }
                                >
                                    <MenuItem value={TODOS}>Todas</MenuItem>
                                    {categoriasServicio.map((c) => (
                                        <MenuItem key={c.id} value={String(c.id)}>
                                            {c.nombre}
                                        </MenuItem>
                                    ))}
                                </CustomTextField>
                            </Grid>
                        </AccionPermisoWrapper>

                        <AccionPermisoWrapper accionId={ACTION_IDS.FILTRO_CATEGORIA_DOCTORES}>
                            <Grid item xs={12} sm={6} md={3}>
                                <CustomTextField
                                    select
                                    value={filtros.categoriaDoctorId}
                                    fullWidth
                                    label='Categoría de Doctores'
                                    onChange={(e) =>
                                        setFiltros((prev) => ({ ...prev, categoriaDoctorId: e.target.value }))
                                    }
                                >
                                    <MenuItem value={TODOS}>Todas</MenuItem>
                                    {categoriasDoctores.map((c) => (
                                        <MenuItem key={c.id} value={String(c.id)}>
                                            {c.nombre}
                                        </MenuItem>
                                    ))}
                                </CustomTextField>
                            </Grid>
                        </AccionPermisoWrapper>

                        <Grid item xs={12} sm={6} md={3}>
                            <CustomTextField
                                value={busquedaInput}
                                fullWidth
                                label='Buscar'
                                placeholder='Buscar...'
                                onChange={(e) => setBusquedaInput(e.target.value)}
                            />
                        </Grid>
                    </Grid>
                </CardContent>
            </Card>

            <Card className='overflow-visible'>
                <AppFullCalendar className='app-calendar'>
                    <CalendarWrapperAutorizaciones events={events} />
                </AppFullCalendar>
            </Card>
        </div>
    )
}

export default CalendarioAutorizaciones
