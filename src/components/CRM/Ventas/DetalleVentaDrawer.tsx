// React Imports
import { useEffect, useState } from 'react'

// MUI Imports
import Drawer from '@mui/material/Drawer'
import IconButton from '@mui/material/IconButton'
import Typography from '@mui/material/Typography'
import Divider from '@mui/material/Divider'

// Component Imports


// import { useTour } from '@reactour/tour'

import TableDetalleVenta from './TableDetalleVenta'
import type { ItemType } from '@/types/apps/CRM/VentasTableTypes'

type Props = {
  open: boolean
  setOpen: (open: boolean) => void
  titulo: string
  data?: ItemType[]
  total?: number
  mes: number
}

// Vars

const DetalleVentaDrawer = ({ open, setOpen, titulo, data, total, mes }: Props) => {
  const handleReset = () => {
    setOpen(false)
  }

  const [mesSeleccionado, setMesSeleccionado] = useState('')

  const getMes = (mes: number) => {
    switch (mes) {
      case 1:
        setMesSeleccionado('Enero')
        break
      case 2:
        setMesSeleccionado('Febrero')
        break
      case 3:
        setMesSeleccionado('Marzo')
        break
      case 4:
        setMesSeleccionado('Abril')
        break
      case 5:
        setMesSeleccionado('Mayo')
        break
      case 6:
        setMesSeleccionado('Junio')
        break
      case 7:
        setMesSeleccionado('Julio')
        break
      case 8:
        setMesSeleccionado('Agosto')
        break
      case 9:
        setMesSeleccionado('Septiembre')
        break
      case 10:
        setMesSeleccionado('Octubre')
        break
      case 11:
        setMesSeleccionado('Noviembre')
        break
      case 12:
        setMesSeleccionado('Diciembre')
        break
      default:
        setMesSeleccionado('')
    }
  }

  useEffect(() => {
    getMes(mes)
  }, [open])

  return (
    <Drawer
      open={open}
      anchor='right'
      variant='temporary'
      onClose={handleReset}
      ModalProps={{ keepMounted: true }}
      sx={{ '& .MuiDrawer-paper': { width: { xs: 1200 } } }}
    >
      <div className='flex items-center justify-between plb-5 pli-6'>
        <Typography variant='h4'>{titulo}</Typography>
        <IconButton onClick={handleReset}>
          <i className='tabler-x text-textPrimary' />
        </IconButton>
      </div>
      <Divider />
      <TableDetalleVenta detalle={data} total={total} mes={mesSeleccionado} />
    </Drawer>
  )
}

export default DetalleVentaDrawer
