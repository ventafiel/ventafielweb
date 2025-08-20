'use client'

// React Imports
import { useState, useEffect } from 'react'
import type { SyntheticEvent } from 'react'

// MUI Imports
import Grid from '@mui/material/Grid'
import Button from '@mui/material/Button'
import Box from '@mui/material/Box'
import IconButton from '@mui/material/IconButton'
import Typography from '@mui/material/Typography'
import { ChevronLeft, ChevronRight } from '@mui/icons-material'

import { GetAuditoria } from '@/libs/MiEmpresaApi/Auditoria'

// Component Imports
import { getModuleIcon } from '@/utils/moduleIcons'
import AuditTable from './AuditTable'

interface AccionDto {
    accionid: number
    accesoid: number
    nombre: string
    link: string | null
}

interface Submodulo {
    submoduloid: number
    nombre: string
    link: string
    tipoUsuario: any
    accionesDtos: AccionDto[]
}

interface Modulo {
    moduloid: number
    nombre: string
    tipoUsuario: any
    link: string
    opcionesDto: Submodulo[]
}

export default function UserViewTab({ params }: { params: any }) {
    const [currentModules, setCurrentModules] = useState<Modulo[]>([])
    const [currentModule, setCurrentModule] = useState<number | null>(null)
    const [currentSubmodule, setCurrentSubmodule] = useState<number | null>(null)
    const [currentPage, setCurrentPage] = useState(0)
    const [mes, setMes] = useState<number>(new Date().getMonth() + 1)
    const [year, setYear] = useState<number>(new Date().getFullYear())
    const [evento, setEvento] = useState<string>(' ')
    const [tabChange, setTabChange] = useState<boolean>(false)

    const modulesPerPage = 8
    const totalPages = Math.max(1, Math.ceil(currentModules.length / modulesPerPage))
    const startIndex = currentPage * modulesPerPage
    const endIndex = startIndex + modulesPerPage
    const paginatedModules = currentModules.slice(startIndex, endIndex)

    const [data, setData] = useState<any[]>([])

    const getValuesFromStorage = () => {
        try {
            const storedValues = localStorage.getItem('Values')

            if (storedValues) {
                return JSON.parse(storedValues)
            }
        } catch (error) {
            console.error('Error reading localStorage Values:', error)
        }


        return null
    }

    const values = getValuesFromStorage()

    useEffect(() => {
        const loadModules = () => {
            const storedValues = getValuesFromStorage()

            if (storedValues && storedValues.modulos) {
                console.log('Módulos encontrados:', storedValues.modulos)
                setCurrentModules(storedValues.modulos)
            } else {
                console.log('No se encontraron módulos en localStorage')
                console.log('Contenido de localStorage Values:', storedValues)
            }
        }

        loadModules()
    }, [])

    // Obtener submodulos del módulo actual
    const currentModuleData = currentModules.find(modulo => modulo.moduloid === currentModule)
    const filteredSubmodules = currentModuleData?.opcionesDto || []

    // Actualizar submodulo activo cuando cambia el módulo
    useEffect(() => {
        if (filteredSubmodules.length > 0) {
            setCurrentSubmodule(filteredSubmodules[0].submoduloid)
        } else {
            setCurrentSubmodule(null)
        }
    }, [currentModule, filteredSubmodules])

    const getData = async (submoduloid: number, moduloid: number) => {
        try {
            const response = await GetAuditoria({ submoduloid, moduloid, usuarioid: values?.usuarioid, mes, year, evento, empresaid: values?.empresaId })

            setData(response)
        } catch (error) {
            console.error('Error fetching data:', error)
        }
    }

    const handleModuleChange = (moduloid: number) => {
        setCurrentModule(moduloid)
    }

    const handleSubmoduleChange = (event: SyntheticEvent, submoduloid: number) => {
        setCurrentSubmodule(submoduloid)
    }

    const handlePrevPage = () => {
        setCurrentPage(prev => Math.max(0, prev - 1))
    }

    const handleNextPage = () => {
        setCurrentPage(prev => Math.min(totalPages - 1, prev + 1))
    }

    useEffect(() => {
        if (currentModule && currentSubmodule) {
            setEvento(' ')
            getData(currentSubmodule, currentModule)
            setTabChange(true)
        }
    }, [currentModule, currentSubmodule])

    useEffect(() => {
        getData(currentSubmodule ?? 0, currentModule ?? 0)
        setTabChange(false)
    }, [mes, year, evento])

    return (
        <div>
            <Grid container spacing={6}>
                {/* Sección de Módulos */}
                <Grid item xs={12}>
                    <Box display="flex" alignItems="center" justifyContent="center" mb={2}>
                        <IconButton
                            onClick={handlePrevPage}
                            disabled={currentPage === 0}
                            size="small"
                        >
                            <ChevronLeft />
                        </IconButton>
                        <Typography variant="body2" sx={{ mx: 2 }}>
                            {currentPage + 1} de {totalPages}
                        </Typography>
                        <IconButton
                            onClick={handleNextPage}
                            disabled={currentPage === totalPages - 1}
                            size="small"
                        >
                            <ChevronRight />
                        </IconButton>
                    </Box>
                    <Grid container spacing={2} justifyContent="center">
                        {paginatedModules.map((modulo,) => (
                            <Grid item xs={12} sm={6} md={3} key={modulo.moduloid} display="flex" justifyContent="center">
                                <Button
                                    key={modulo.moduloid}
                                    variant={currentModule === modulo.moduloid ? 'contained' : 'tonal'}
                                    fullWidth
                                    onClick={() => handleModuleChange(modulo.moduloid)}
                                >
                                    <i className={getModuleIcon(modulo.moduloid, params) + ' text-[20px]'} />
                                    <span style={{ marginLeft: 8 }}>{modulo.nombre}</span>
                                </Button>
                            </Grid>
                        ))}
                    </Grid>
                </Grid>

                {/* Sección de Submódulos */}
                {currentModule && filteredSubmodules.length > 0 && (
                    <Grid item xs={12}>
                        <Grid container spacing={2} justifyContent="center">
                            {filteredSubmodules.map((submodulo) => (
                                <Grid item xs={12} sm={6} md={3} key={submodulo.submoduloid} display="flex" justifyContent="center">
                                    <Button
                                        color='inherit'
                                        key={submodulo.submoduloid}
                                        variant={currentSubmodule === submodulo.submoduloid ? 'contained' : 'tonal'}
                                        fullWidth
                                        onClick={() => handleSubmoduleChange({} as SyntheticEvent, submodulo.submoduloid)}
                                    >
                                        <span style={{ marginLeft: 8 }}>{submodulo.nombre}</span>
                                    </Button>
                                </Grid>
                            ))}
                        </Grid>
                    </Grid>
                )}
                <Grid item xs={12}>
                    <AuditTable
                        data={data}
                        title={currentSubmodule && currentModuleData ?
                            `${filteredSubmodules.find(s => s.submoduloid === currentSubmodule)?.nombre}` :
                            "Selecciona un módulo y submódulo"
                        }
                        setMes={(e) => {
                            setMes(Number(e))
                        }}
                        setYear={(e) => {
                            setYear(Number(e))
                        }}
                        mes={mes}
                        year={year}
                        setEvento={(e) => {
                            setEvento(e)
                        }}
                        tabChange={tabChange}
                    />

                </Grid>
            </Grid>
        </div>
    )
}
