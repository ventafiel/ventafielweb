'use client'

import TutorialContent from '@/components/Tutorial/TutorialContent'
import VideoList from '@/components/Tutorial/VideoPlayList'
import { Card, CardContent, Grid, Typography } from '@mui/material'
import { useEffect, useState } from 'react'
import { GetTutorial } from '@/libs/Tutorial/TutorialRequestApi'
import type { TutorialTypes } from '@/types/apps/Tutorial/TutorialTypes'
import { useAtom } from 'jotai'
import { updatePlayList } from '@/components/Tutorial/atom'
import { usePathname } from 'next/navigation'
import { ACTION_IDS, SUBMODULE_IDS } from '@/const/actionIds'
import AccionPermisoWrapper from '@/components/AccionPermisoWrapper'

const TutorialPage = () => {
  const [update] = useAtom(updatePlayList)
  const [data, setData] = useState<Array<TutorialTypes>>([])
  const pathname = usePathname()

  const pathParts = pathname.split('/').filter(Boolean)

  const productName = pathParts.length > 0 ? pathParts[1] : ''

  useEffect(() => {
    GetTutorial(productName).then(response => {
      setData(response)
    })
  }, [update])

  return (
    <AccionPermisoWrapper
      submoduloId={SUBMODULE_IDS.MARKETPLACE_TUTORIALES}
      accionId={ACTION_IDS.MARKETPLACE_VER_TUTORIALES}
      defaultChildren={
        <Card>
          <CardContent>
            <Typography color='text.secondary'>No tienes permiso para ver tutoriales.</Typography>
          </CardContent>
        </Card>
      }
    >
      <Grid container spacing={4}>
        <Grid item xs={8.6}>
          <TutorialContent />
        </Grid>
        <Grid item xs={3.4}>
          <Grid container>
            <Grid item xs={12} className='flex justify-end'>
              <VideoList dataPlayList={data} />
            </Grid>
          </Grid>
        </Grid>
      </Grid>
    </AccionPermisoWrapper>
  )
}

export default TutorialPage








