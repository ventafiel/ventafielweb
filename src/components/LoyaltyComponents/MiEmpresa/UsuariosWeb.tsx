import UsersList from '@/components/LoyaltyComponents/MiEmpresa/UsersList'
import RolesList from '@/components/LoyaltyComponents/MiEmpresa/RolesList'
import { Box, Button } from '@mui/material'
import { useState } from 'react'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'
import { darken } from '@mui/system'
import { useTheme } from '@mui/material/styles'
import { useTour } from '@reactour/tour'
import { ACTION_IDS } from '@/const/actionIds'
import AccionPermisoWrapper from '@/components/AccionPermisoWrapper'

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
  const { setCurrentStep } = useTour()
  const [isActive, setIsActive] = useState(false)

  const params = useParams()
  const theme = useTheme()

  const [value, setValue] = useState(0)

  const handleChange = (event: React.SyntheticEvent, newValue: number) => {
    setValue(newValue)

    if (newValue == 0) {
      setIsActive(false)
    } else {
      setIsActive(true)
      setCurrentStep(28)
    }
  }

  return (
    <div>
      <Box sx={{ width: '100%' }}>
        <Box sx={{ display: 'flex' }}>
          <Button
            variant='contained'
            sx={{
              borderRadius: 0,
              borderTopLeftRadius: '4px',
              borderBottomLeftRadius: '4px',
              borderRightWidth: 0,
              bgcolor: value === 0 ? theme.palette.primary.main : 'inherit',
              color: value === 0 ? theme.palette.primary.contrastText : theme.palette.text.primary,
              '&:hover': {
                bgcolor: value === 0 ? darken(theme.palette.primary.main, 0.2) : 'rgba(0, 0, 0, 0.04)'
              }
            }}
            onClick={event => handleChange(event, 0)}
          >
            {TraduccionPages(params)?.Empresa.EmpresaTabs.listaUsuarios}
          </Button>
          <Button
            variant='contained'
            color='inherit'
            className='step-28'
            sx={{
              borderRadius: 0,
              borderTopRightRadius: '4px',
              borderBottomRightRadius: '4px',
              borderRightWidth: 0,
              bgcolor: isActive ? theme.palette.primary.main : 'inherit',
              color: isActive ? theme.palette.primary.contrastText : theme.palette.text.primary,
              '&:active': {
                bgcolor: value === 1 ? darken(theme.palette.primary.main, 0.2) : 'rgba(0, 0, 0, 0.04)'
              }
            }}
            onClick={event => handleChange(event, 1)}
          >
            {TraduccionPages(params)?.Empresa.EmpresaTabs.RolesPermisos}
          </Button>
        </Box>
        <CustomTabPanel value={value} index={0}>
          <AccionPermisoWrapper accionId={ACTION_IDS.AGREGAR_TUTORIAL_REFERRAL}>
            <UsersList />
          </AccionPermisoWrapper>
        </CustomTabPanel>
        <CustomTabPanel value={value} index={1}>
          <AccionPermisoWrapper accionId={ACTION_IDS.AGREGAR_TUTORIAL_REFERRAL}>
            <RolesList />
          </AccionPermisoWrapper>
        </CustomTabPanel>
      </Box>
    </div>
  )
}

export default UsuariosWeb
