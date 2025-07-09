import type { SupportRequestMappedType } from '@/types/apps/Request'
import SolicitudesClientes from './SolicitudesClientes'

interface SolicitudesClientesEditDrawerProps {
  open: boolean
  setOpen: (open: boolean) => void
  data?: SupportRequestMappedType
  updateTable: () => void
  titulo?: string
}

const SolicitudesClientesEditDrawer = ({ open, setOpen, data, updateTable, titulo = 'Editar Solicitud' }: SolicitudesClientesEditDrawerProps) => {
  return (
    <SolicitudesClientes
      open={open}
      setOpen={setOpen}
      titulo={titulo}
      data={data}
      updateTable={updateTable}
    />
  )
}

export default SolicitudesClientesEditDrawer 