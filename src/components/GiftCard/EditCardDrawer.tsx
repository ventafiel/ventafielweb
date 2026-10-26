// React Imports
// eslint-disable-next-line @typescript-eslint/no-unused-vars
import { useEffect, useState } from 'react'

// MUI Imports
import Button from '@mui/material/Button'
import Drawer from '@mui/material/Drawer'
import IconButton from '@mui/material/IconButton'
import Typography from '@mui/material/Typography'
import Divider from '@mui/material/Divider'

// Component Imports
import CustomTextField from '@core/components/mui/TextField'
import Snackbar from '@mui/material/Snackbar'
import Alert from '@mui/material/Alert'

import type { CustomersType } from '@/types/apps/GiftCard/Customers'
import { EditarCard } from '@/libs/GiftCardApi/ClientesRequest'
import { useTour } from '@reactour/tour'

type Props = {
  open: boolean
  setOpen: (open: boolean) => void
  data?: CustomersType
  updateTable: () => void
}

type FormDataType = {
  tarjetaid: string
  nombre: string
  cedula: string
  correo: string
}

// Vars

const AddCategoryDrawer = ({ open, setOpen, data, updateTable }: Props) => {
  const { setCurrentStep } = useTour()

  if (open) {
    setCurrentStep(5)
  }

  const initialData: FormDataType = {
    tarjetaid: data?.tarjetaid || '',
    nombre: data?.nombre || '',
    cedula: data?.cedula || '',
    correo: data?.correo || ''
  }

  const valor = JSON.parse(localStorage.getItem('Values')!)

  // States
  const [formData, setFormData] = useState<FormDataType>(initialData)
  const [openSnackbar, setOpenSnackbar] = useState(false)
  const [alertInfo, setAlertInfo] = useState({ message: '', severity: 'success' as 'success' | 'error' })

  useEffect(() => {
    if (data) {
      setFormData({
        tarjetaid: data?.tarjetaid || '',
        nombre: data?.nombre || '',
        cedula: data?.cedula || '',
        correo: data?.correo || ''
      })
    }
  }, [data])

  const handleReset = () => {
    setOpen(false)
    setCurrentStep(6)
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    setCurrentStep(6)
    e.preventDefault()

    const params = {
      tarjetaId: data?.tarjetaid,
      nombre: formData.nombre,
      cedula: formData.cedula,
      correo: formData.correo,
      empresaid: valor.empresaId,
      usuarioid: valor.usuarioid
    }

    try {
      await EditarCard(params)
      setAlertInfo({ message: 'Tarjeta editada correctamente.', severity: 'success' })
      setOpenSnackbar(true)

      setTimeout(() => {
        setOpen(false)
        setFormData(initialData)
        updateTable()
      }, 500)
    } catch (error) {
      setAlertInfo({ message: 'Hubo un error al editar. Verifica la información.', severity: 'error' })
      setOpenSnackbar(true)
    }
  }

  return (
    <>
      <Drawer
        open={open}
        anchor='right'
        variant='temporary'
        onClose={handleReset}
        ModalProps={{ keepMounted: true }}
        sx={{ '& .MuiDrawer-paper': { width: { xs: 300, sm: 400 } } }}
      >
        <div className='flex items-center justify-between plb-5 pli-6'>
          <Typography variant='h5'>Datos de la tarjeta de regalo</Typography>
          <IconButton onClick={handleReset}>
            <i className='tabler-x text-textPrimary' />
          </IconButton>
        </div>
        <Divider />
        <div>
          <form onSubmit={handleSubmit} className='flex flex-col gap-6 p-6 step-6'>
            <CustomTextField
              fullWidth
              id='tarjetaid'
              value={formData.tarjetaid}
              disabled
              label='Numero'
            ></CustomTextField>

            <CustomTextField
              label='Documento'
              fullWidth
              placeholder='Documento'
              value={formData.cedula}
              onChange={e => setFormData({ ...formData, cedula: e.target.value })}
            />

            <CustomTextField
              label='Nombre'
              rows={12}
              fullWidth
              placeholder='Nombre'
              value={formData.nombre}
              onChange={e => setFormData({ ...formData, nombre: e.target.value })}
            />

            <CustomTextField
              label='Correo'
              rows={12}
              fullWidth
              placeholder='Correo'
              value={formData.correo}
              onChange={e => setFormData({ ...formData, correo: e.target.value })}
            />

            <div className='flex items-center gap-4'>
              <Button variant='contained' type='submit'>
                Editar
              </Button>
              <Button variant='tonal' color='error' type='reset' onClick={() => handleReset()}>
                Salir
              </Button>
            </div>
          </form>
        </div>
      </Drawer>
      <Snackbar open={openSnackbar} autoHideDuration={4000} onClose={() => setOpenSnackbar(false)} anchorOrigin={{ vertical: 'top', horizontal: 'center' }}>
        <Alert variant='filled' elevation={6} onClose={() => setOpenSnackbar(false)} severity={alertInfo.severity} sx={{ width: '100%' }}>
          {alertInfo.message}
        </Alert>
      </Snackbar>
    </>
  )
}

export default AddCategoryDrawer
