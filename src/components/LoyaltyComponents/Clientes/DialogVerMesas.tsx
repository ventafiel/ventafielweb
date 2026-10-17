'use client'

import { useEffect, useState } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import QRCode from 'react-qr-code'
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogContent,
  DialogTitle,
  MenuItem,
  Pagination,
  Switch,
  Tooltip,
  Typography
} from '@mui/material'
import CustomTextField from '@core/components/mui/TextField'
import OptionMenu from '@core/components/option-menu'
import DialogCloseButton from '@/components/utils/DialogCloseButton'
import AccionPermisoWrapper from '@/components/AccionPermisoWrapper'
import { ACTION_IDS } from '@/const/actionIds'
import { GetMesasBySucursal } from '@/libs/Ecommerce/MesasRequest'
import type { SucursalesTypes } from '@/types/apps/Fidelizacion/Sucursales'
import tableStyles from '@core/styles/table.module.css'

type Mesa = {
  id: number
  table_number: number
  display_name: string
  active: boolean
}

type GrupoMesas = {
  id: number
  name: string
  Mesas: Mesa[]
}

type MesaFila = Mesa & {
  grupoId: number
  grupoNombre: string
}

const isMesa = (value: unknown): value is Mesa => {
  if (!value || typeof value !== 'object') return false

  const mesa = value as Record<string, unknown>

  return (
    typeof mesa.id === 'number' &&
    typeof mesa.table_number === 'number' &&
    typeof mesa.display_name === 'string' &&
    typeof mesa.active === 'boolean'
  )
}

const isGrupoMesas = (value: unknown): value is GrupoMesas => {
  if (!value || typeof value !== 'object') return false

  const grupo = value as Record<string, unknown>

  return (
    typeof grupo.id === 'number' &&
    typeof grupo.name === 'string' &&
    Array.isArray(grupo.Mesas) &&
    grupo.Mesas.every(isMesa)
  )
}

type Props = {
  sucursal: SucursalesTypes
  onUpdateStatus?: (params: { grupoId: number; mesaId: number; active: boolean }) => Promise<void>
  onClose: () => void
}

const DialogVerMesas = ({ sucursal, onUpdateStatus, onClose }: Props) => {
  const [salones, setSalones] = useState<GrupoMesas[]>([])
  const [salonId, setSalonId] = useState('all')
  const [mesas, setMesas] = useState<MesaFila[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [pendingIds, setPendingIds] = useState<number[]>([])

  useEffect(() => {
    let active = true

    setLoading(true)
    setMesas([])
    setSalones([])
    setSalonId('all')
    setPage(1)
    setError('')
    GetMesasBySucursal(sucursal.empresaid)
      .then((response: unknown) => {
        if (!Array.isArray(response) || !response.every(isGrupoMesas)) throw new Error('Respuesta de mesas no válida')

        if (active) {
          setSalones(response)
          setMesas(
            response.flatMap(grupo =>
              grupo.Mesas.map(mesa => ({
                ...mesa,
                grupoId: grupo.id,
                grupoNombre: grupo.name
              }))
            )
          )
        }
      })
      .catch(() => {
        if (active) setError('No se pudieron cargar las mesas. Cierra el modal e intenta nuevamente.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [sucursal.empresaid])

  const mesasSalon = mesas.filter(mesa => salonId === 'all' || String(mesa.grupoId) === salonId)

  const filtered = mesasSalon.filter(mesa =>
    `${mesa.display_name} ${mesa.table_number} ${mesa.grupoNombre}`
      .toLocaleLowerCase()
      .includes(search.trim().toLocaleLowerCase())
  )

  const activeCount = mesasSalon.filter(mesa => mesa.active).length
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize))
  const currentPage = Math.min(page, pageCount)
  const visible = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize)

  const toggleStatus = async (mesa: MesaFila) => {
    if (!onUpdateStatus || pendingIds.includes(mesa.id)) return

    setPendingIds(ids => [...ids, mesa.id])
    setError('')

    try {
      await onUpdateStatus({ grupoId: mesa.grupoId, mesaId: mesa.id, active: !mesa.active })
      setMesas(rows =>
        rows.map(row => (row.id === mesa.id && row.grupoId === mesa.grupoId ? { ...row, active: !mesa.active } : row))
      )
    } catch {
      setError('No se pudo actualizar el estado de la mesa. Intenta nuevamente.')
    } finally {
      setPendingIds(ids => ids.filter(id => id !== mesa.id))
    }
  }

  const downloadQr = (mesa: MesaFila) => {
    const printWindow = window.open('', '_blank', 'width=800,height=900')

    if (!printWindow) {
      setError('Permite las ventanas emergentes para imprimir el QR.')

      return
    }

    try {
      const url = new URL('https://app.ventafiel.com/es/palapizza-ecommerce')

      url.searchParams.set('posconfig_id', String(sucursal.empresaid))
      url.searchParams.set('floor_id', String(mesa.grupoId))
      url.searchParams.set('table_number', String(mesa.table_number))

      const document = printWindow.document

      document.title = `QR - ${sucursal.nombre} - ${mesa.grupoNombre} - Mesa ${mesa.table_number}`
      document.documentElement.lang = 'es'

      const style = document.createElement('style')

      style.textContent = `
        @page { size: A4; margin: 20mm; }
        body { font-family: Arial, sans-serif; color: #111; text-align: center; margin: 0; padding: 32px; }
        main { max-width: 560px; margin: 0 auto; }
        h1 { font-size: 26px; margin-bottom: 12px; }
        h2 { font-size: 22px; }
        .qr { display: inline-block; background: white; padding: 24px; margin: 16px 0; }
        .qr svg { display: block; width: 260px; height: 260px; }
        button { padding: 10px 20px; margin-top: 24px; cursor: pointer; }
        @media print { body { padding: 0; } button { display: none; } }
      `
      document.head.appendChild(style)

      const main = document.createElement('main')
      const title = document.createElement('h1')
      const salon = document.createElement('p')
      const table = document.createElement('h2')
      const qr = document.createElement('div')
      const hint = document.createElement('p')
      const printButton = document.createElement('button')

      title.textContent = sucursal.nombre
      salon.textContent = mesa.grupoNombre
      table.textContent = `Mesa ${mesa.table_number}`
      qr.className = 'qr'
      qr.innerHTML = renderToStaticMarkup(<QRCode value={url.toString()} size={260} level='M' />)
      hint.textContent = 'Escanea el QR para ver el men\u00fa y realizar tu pedido.'
      printButton.textContent = 'Imprimir / Guardar como PDF'
      printButton.onclick = () => printWindow.print()
      main.append(title, salon, table, qr, hint, printButton)
      document.body.replaceChildren(main)
      printWindow.opener = null
      printWindow.focus()
      printWindow.setTimeout(() => printWindow.print(), 300)
    } catch {
      printWindow.close()
      setError('No se pudo generar el QR de esta mesa.')
    }
  }

  return (
    <Dialog
      open
      onClose={onClose}
      fullWidth
      maxWidth='lg'
      aria-labelledby='ver-mesas-title'
      PaperProps={{ sx: { overflow: 'visible' } }}
    >
      <DialogCloseButton onClick={onClose} aria-label='Cerrar mesas'>
        <i className='tabler-x' />
      </DialogCloseButton>
      <DialogTitle id='ver-mesas-title'>Mesas de {sucursal.nombre}</DialogTitle>
      <DialogContent className='p-0' sx={{ overflow: 'auto', borderRadius: '0 0 6px 6px' }}>
        {error && (
          <Alert severity='error' className='m-4'>
            {error}
          </Alert>
        )}
        <div className='flex flex-wrap items-center justify-between gap-4 p-6'>
          <div className='flex flex-wrap items-center gap-4 is-full sm:is-auto'>
            <CustomTextField
              select
              value={salonId}
              disabled={loading}
              onChange={e => {
                setSalonId(e.target.value)
                setPage(1)
              }}
              SelectProps={{ inputProps: { 'aria-label': 'Filtrar por sal\u00f3n' } }}
              className='is-full sm:is-[250px]'
            >
              <MenuItem value='all'>Todos los salones</MenuItem>
              {salones.map(salon => (
                <MenuItem key={salon.id} value={String(salon.id)}>
                  {salon.name}
                </MenuItem>
              ))}
            </CustomTextField>
            <CustomTextField
              placeholder='Buscar mesa'
              value={search}
              onChange={e => {
                setSearch(e.target.value)
                setPage(1)
              }}
              inputProps={{ 'aria-label': 'Buscar mesa' }}
              className='is-full sm:is-[250px]'
            />
          </div>
          <div className='flex items-center gap-4'>
            <Typography variant='body2' color='text.secondary'>
              {activeCount} activas · {mesasSalon.length - activeCount} inactivas
            </Typography>
            <CustomTextField
              select
              value={pageSize}
              onChange={e => {
                setPageSize(Number(e.target.value))
                setPage(1)
              }}
              SelectProps={{ inputProps: { 'aria-label': 'Mesas por página' } }}
              className='is-[80px]'
            >
              {[10, 25, 50].map(size => (
                <MenuItem key={size} value={size}>
                  {size}
                </MenuItem>
              ))}
            </CustomTextField>
          </div>
        </div>
        <div className='overflow-x-auto'>
          <table className={tableStyles.table}>
            <thead>
              <tr>
                <th style={{ width: 90 }}>Acción</th>
                <th>Mesa</th>
                <th className='text-center' style={{ width: 120 }}>
                  Estado
                </th>
                <th className='text-center' style={{ width: 160 }}>
                  QR
                </th>
                <th className='text-center' style={{ width: 120 }}>
                  Habilitado
                </th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} className='text-center p-8'>
                    <CircularProgress size={28} aria-label='Cargando mesas' />
                  </td>
                </tr>
              ) : visible.length === 0 ? (
                <tr>
                  <td colSpan={5} className='text-center p-8'>
                    {search
                      ? 'No se encontraron mesas'
                      : salonId === 'all'
                        ? 'No hay mesas en esta sucursal'
                        : 'No hay mesas en este sal\u00f3n'}
                  </td>
                </tr>
              ) : (
                visible.map(mesa => (
                  <tr key={`${mesa.grupoId}-${mesa.id}`}>
                    <td>
                      <AccionPermisoWrapper accionId={ACTION_IDS.MODIFICAR_MESA}>
                        <OptionMenu
                          options={[
                            {
                              text: mesa.active ? 'Desactivar mesa' : 'Activar mesa',
                              icon: mesa.active ? 'tabler-ban' : 'tabler-check',
                              menuItemProps: {
                                disabled: !onUpdateStatus || pendingIds.includes(mesa.id),
                                onClick: () => {
                                  void toggleStatus(mesa)
                                }
                              }
                            }
                          ]}
                        />
                      </AccionPermisoWrapper>
                    </td>
                    <td>
                      <Typography color='text.primary'>{mesa.display_name}</Typography>
                      <Typography variant='body2' color='text.secondary'>
                        {mesa.grupoNombre} · Mesa {mesa.table_number}
                      </Typography>
                    </td>
                    <td className='text-center'>
                      <AccionPermisoWrapper accionId={ACTION_IDS.MODIFICAR_MESA}>
                        <Switch
                          size='small'
                          checked={Boolean(mesa.active)}
                          disabled={!onUpdateStatus || pendingIds.includes(mesa.id)}
                          onChange={() => {
                            void toggleStatus(mesa)
                          }}
                          inputProps={{ 'aria-label': `Activar o desactivar ${mesa.display_name}` }}
                        />
                      </AccionPermisoWrapper>
                    </td>
                    <td className='text-center'>
                      <Tooltip title='Imprimir QR o guardar como PDF'>
                        <span>
                          <Button
                            size='small'
                            variant='tonal'
                            color='info'
                            startIcon={<i className='tabler-download' />}
                            onClick={() => {
                              downloadQr(mesa)
                            }}
                          >
                            Descargar
                          </Button>
                        </span>
                      </Tooltip>
                    </td>
                    <td className='text-center'>
                      <Chip
                        size='small'
                        variant='tonal'
                        color={mesa.active ? 'success' : 'secondary'}
                        label={mesa.active ? 'Sí' : 'No'}
                      />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <div className='flex flex-wrap items-center justify-between gap-3 border-bs px-6 py-4'>
          <Typography variant='body2' color='text.disabled'>
            Mostrando {filtered.length ? (currentPage - 1) * pageSize + 1 : 0} a{' '}
            {Math.min(currentPage * pageSize, filtered.length)} de {filtered.length} mesas
          </Typography>
          <Pagination
            shape='rounded'
            color='primary'
            count={pageCount}
            page={currentPage}
            onChange={(_, value) => setPage(value)}
            showFirstButton
            showLastButton
            disabled={loading || filtered.length === 0}
          />
        </div>
        
        {/* <Box className='flex items-center gap-2 border-bs px-6 py-4' color='text.secondary'>
          <i className='tabler-info-circle text-base' />
          <Typography variant='body2'>
            Las mesas inactivas no están disponibles para los clientes. Puedes activarlas nuevamente en cualquier
            momento.
          </Typography>
        </Box> */}
      </DialogContent>
    </Dialog>
  )
}

export default DialogVerMesas
