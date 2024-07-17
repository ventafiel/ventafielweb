import UsersList from '@/components/LoyaltyComponents/MiEmpresa/UsersList'
import RolesList from '@/components/LoyaltyComponents/MiEmpresa/RolesList'
import { Box, Button } from '@mui/material'
import { useState } from 'react'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'

interface TabPanelProps {
  children?: React.ReactNode
  index: number
  value: number
}

function CustomTabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props

  return (
    <div
      role='tabpanel'
      hidden={value !== index}
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ paddingTop: '24px' }}>{children}</Box>}
    </div>
  )
}

const UsuariosWeb = () => {
  const params = useParams()

  const [value, setValue] = useState(0)

  const handleChange = (event: React.SyntheticEvent, newValue: number) => {
    setValue(newValue)
  }

  return (
    <div>
      <Box sx={{ width: '100%' }}>
        <Box sx={{ display: 'flex' }}>
          <Button
            variant='contained'
            color='primary'
            sx={{
              borderRadius: 0,
              borderTopLeftRadius: '4px',
              borderBottomLeftRadius: '4px',
              borderRightWidth: 0,
              backgroundColor: value === 0 ? '#675cd8' : ''
            }}
            onClick={event => handleChange(event, 0)}
          >
            {TraduccionPages(params)?.Empresa.EmpresaTabs.listaUsuarios}
          </Button>
          <Button
            variant='contained'
            color='primary'
            sx={{
              borderRadius: 0,
              borderTopRightRadius: '4px',
              borderBottomRightRadius: '4px',
              borderRightWidth: 0,
              backgroundColor: value === 1 ? '#675cd8' : ''
            }}
            onClick={event => handleChange(event, 1)}
          >
            {TraduccionPages(params)?.Empresa.EmpresaTabs.RolesPermisos}
          </Button>
        </Box>
        <CustomTabPanel value={value} index={0}>
          <UsersList />
        </CustomTabPanel>
        <CustomTabPanel value={value} index={1}>
          <RolesList />
        </CustomTabPanel>
      </Box>
    </div>
  )
}

export default UsuariosWeb
