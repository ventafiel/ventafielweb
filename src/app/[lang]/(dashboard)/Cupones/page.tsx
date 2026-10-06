'use client'

import { useState } from 'react'
import { Card, CardContent, Typography } from '@mui/material'
import TableCupones from '@/components/Cupones/TableCupones'
import CreateCuponForm from '@/components/Cupones/CreateCuponForm'
import AccionPermisoWrapper from '@/components/AccionPermisoWrapper'
import { ACTION_IDS, SUBMODULE_IDS } from '@/const/actionIds'

export default function Cupones() {
  const [showCreate, setShowCreate] = useState(false)

  return (
    <AccionPermisoWrapper
      submoduloId={SUBMODULE_IDS.CUPONES}
      accionId={ACTION_IDS.VER_CUPONES}
      defaultChildren={
        <Card>
          <CardContent>
            <Typography color='text.secondary'>No tienes permiso para ver cupones.</Typography>
          </CardContent>
        </Card>
      }
    >
      {showCreate ? (
        <CreateCuponForm onDiscard={() => setShowCreate(false)} />
      ) : (
        <TableCupones onCreateNew={() => setShowCreate(true)} />
      )}
    </AccionPermisoWrapper>
  )
}
