'use client'

// React Imports
import { useState, useEffect } from 'react'

// MUI Imports
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'

// Component Imports
import OptionMenu from '@/@core/components/option-menu'

// API Imports
import { GetDetalleImplementacion, UpdateEstadoImplementacion } from '@/libs/CRMApi/ImplementacionRequests'

// Type Imports
import type { ThemeColor } from '@core/types'

// Style Imports
import tableStyles from '@core/styles/table.module.css'

import type { ImplementacionRow } from './ImplementacionTable'

type PasoStatus = 'Completada' | 'No completada' | 'No aplica' | 'Pendiente'

// Códigos del backend para el estado de una acción (0=No completada, 1=Completada, 2=No aplica, 3=Pendiente).
const STATUS_TO_CODE: Record<PasoStatus, number> = {
  'No completada': 0,
  'Completada': 1,
  'No aplica': 2,
  'Pendiente': 3
}

const CODE_TO_STATUS: Record<number, PasoStatus> = {
  0: 'No completada',
  1: 'Completada',
  2: 'No aplica',
  3: 'Pendiente'
}

interface PasoImplementacion {
  implementacionDealAccionId: number
  number: number
  name: string
  status: PasoStatus
}

// DTO del detalle (GetDetalleImplementacion).
interface DetalleDTO {
  implementacionDealAccionId: number
  numero: number
  descripcion: string
  estado: number
}

const mapDetalleToPaso = (dto: DetalleDTO): PasoImplementacion => ({
  implementacionDealAccionId: dto.implementacionDealAccionId,
  number: dto.numero,
  name: dto.descripcion,
  status: CODE_TO_STATUS[dto.estado] ?? 'No completada'
})

// Color del Chip según el estado del paso.
const getStatusColor = (status: PasoStatus): ThemeColor => {
  const map: Record<PasoStatus, ThemeColor> = {
    'Completada': 'success',
    'No completada': 'secondary',
    'No aplica': 'warning',
    'Pendiente': 'info'
  }

  return map[status]
}

// Usuario logueado para el campo UpdatedBy.
const readUsuarioId = (): number => {
  try {
    return Number(JSON.parse(localStorage.getItem('Values')!).usuarioid) || 0
  } catch {
    return 0
  }
}

interface Props {
  row: ImplementacionRow | null
  onClose: () => void
}

const CambiarAccion = ({ row, onClose }: Props) => {
  const [pasos, setPasos] = useState<PasoImplementacion[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchDetalle = async () => {
      if (!row?.number) {
        setLoading(false)

        return
      }

      try {
        setLoading(true)
        const response: DetalleDTO[] = await GetDetalleImplementacion(row.number)

        setPasos((response || []).map(mapDetalleToPaso))
      } catch (error) {
        console.error('Error cargando detalle de implementación:', error)
        setPasos([])
      } finally {
        setLoading(false)
      }
    }

    fetchDetalle()
  }, [row?.number])

  // Cambia el estado de una acción: persiste en el backend y luego actualiza el estado local.
  const setPasoStatus = async (paso: PasoImplementacion, status: PasoStatus) => {
    try {
      await UpdateEstadoImplementacion({
        ImplementacionDealAccionId: paso.implementacionDealAccionId,
        Estado: STATUS_TO_CODE[status],
        UpdatedBy: readUsuarioId()
      })

      setPasos(prev =>
        prev.map(p =>
          p.implementacionDealAccionId === paso.implementacionDealAccionId ? { ...p, status } : p
        )
      )
    } catch (error) {
      console.error('Error actualizando estado de la acción:', error)
    }
  }

  return (
    <Card>
      <CardContent>
        <div className='flex items-center justify-between mb-6 gap-4'>
          <Typography variant='h5'>
            Cambiar acción{row?.client ? ` — ${row.client}` : ''}
          </Typography>
          <Button variant='outlined' onClick={onClose} startIcon={<i className='tabler-arrow-left' />}>
            Volver
          </Button>
        </div>

        <div className='overflow-x-auto'>
          <table className={tableStyles.table}>
            <thead>
              <tr>
                <th style={{ width: 90 }}>Acciones</th>
                <th style={{ width: 90, textAlign: 'center' }}>Número</th>
                <th style={{ paddingLeft: 32 }}>Acción</th>
                <th style={{ width: 170, textAlign: 'right' }}>Estado</th>
              </tr>
            </thead>
            {loading ? (
              <tbody>
                <tr>
                  <td colSpan={4} className='text-center'>
                    Cargando...
                  </td>
                </tr>
              </tbody>
            ) : pasos.length === 0 ? (
              <tbody>
                <tr>
                  <td colSpan={4} className='text-center'>
                    No hay datos
                  </td>
                </tr>
              </tbody>
            ) : (
              <tbody>
                {pasos.map(paso => (
                  <tr key={paso.implementacionDealAccionId}>
                    <td>
                      <OptionMenu
                        iconClassName='text-[22px] text-textSecondary'
                        options={[
                          {
                            text: 'Completada',
                            icon: 'tabler-circle-check text-[22px]',
                            menuItemProps: {
                              className: 'flex items-center gap-2 text-textSecondary',
                              onClick: () => setPasoStatus(paso, 'Completada')
                            }
                          },
                          {
                            text: 'No completada',
                            icon: 'tabler-circle-x text-[22px]',
                            menuItemProps: {
                              className: 'flex items-center gap-2 text-textSecondary',
                              onClick: () => setPasoStatus(paso, 'No completada')
                            }
                          },
                          {
                            text: 'No aplica',
                            icon: 'tabler-ban text-[22px]',
                            menuItemProps: {
                              className: 'flex items-center gap-2 text-textSecondary',
                              onClick: () => setPasoStatus(paso, 'No aplica')
                            }
                          },
                          {
                            text: 'Pendiente',
                            icon: 'tabler-clock text-[22px]',
                            menuItemProps: {
                              className: 'flex items-center gap-2 text-textSecondary',
                              onClick: () => setPasoStatus(paso, 'Pendiente')
                            }
                          }
                        ]}
                      />
                    </td>
                    <td>
                      <Typography className='font-medium text-center' color='text.primary'>
                        {paso.number}
                      </Typography>
                    </td>
                    <td style={{ paddingLeft: 32 }}>
                      <Typography className='font-medium' color='text.primary'>
                        {paso.name}
                      </Typography>
                    </td>
                    <td>
                      <div className='flex justify-end'>
                        <Chip label={paso.status} color={getStatusColor(paso.status)} variant='tonal' size='small' />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            )}
          </table>
        </div>
      </CardContent>
    </Card>
  )
}

export default CambiarAccion
