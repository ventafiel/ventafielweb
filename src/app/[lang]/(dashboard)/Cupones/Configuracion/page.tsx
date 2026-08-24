import { Card, CardContent, Typography } from '@mui/material'
import FirstUserDiscountTab from '@/components/Cupones/FirstUserDiscountTab'
import AccionPermisoWrapper from '@/components/AccionPermisoWrapper'
import { ACTION_IDS, SUBMODULE_IDS } from '@/const/actionIds'

export default function Page() {
  return (
    <AccionPermisoWrapper
      submoduloId={SUBMODULE_IDS.CUPONES}
      accionId={ACTION_IDS.VER_PRIMEROS_USUARIOS}
      defaultChildren={
        <Card>
          <CardContent>
            <Typography color='text.secondary'>No tienes permiso para ver Primeros usuarios.</Typography>
          </CardContent>
        </Card>
      }
    >
      <FirstUserDiscountTab />
    </AccionPermisoWrapper>
  )
}
