'use client'

import AddTutorialDrawer from '@/components/Tutorial/AddTutorialDrawer'
import TutorialContent from '@/components/Tutorial/TutorialContent'
import VideoList from '@/components/Tutorial/VideoPlayList'
import { Grid } from '@mui/material'
import { useEffect, useState } from 'react'
import { GetTutorial } from '@/libs/Tutorial/TutorialRequestApi'
import type { TutorialTypes } from '@/types/apps/Tutorial/TutorialTypes'
import { useAtom } from 'jotai'
import { updatePlayList } from '@/components/Tutorial/atom'
import { usePathname } from 'next/navigation'
import ButtonCreate from '@/components/Tutorial/ButtonCreate'
import { ACTION_IDS } from '@/const/actionIds'
import AccionPermisoWrapper from '@/components/AccionPermisoWrapper'

const TutorialPage = () => {
  const [update] = useAtom(updatePlayList)
  const [open, setOpen] = useState(false)
  const [data, setData] = useState<Array<TutorialTypes>>([])
  const pathname = usePathname()

  const pathParts = pathname.split('/').filter(Boolean)

  let productName = pathParts.length > 0 ? pathParts[1] : ''

  if (productName == 'home') {
    productName = 'Fidelizacion'
  }

  useEffect(() => {
    GetTutorial(productName).then(response => {
      setData(response)
    })
  }, [update])

  console.log(data)

  const handleOpenDrawer = () => {
    setOpen(prev => !prev)
  }

  return (
    <>
      <AccionPermisoWrapper accionId={ACTION_IDS.AGREGAR_TUTORIAL_LOYALTY}>
        <AddTutorialDrawer open={open} setOpen={setOpen} titulo='Agregar Tutorial' />
      </AccionPermisoWrapper>
      <Grid container spacing={4}>
        <Grid item xs={8.6}>
          <TutorialContent />
        </Grid>
        <Grid item xs={3.4}>
          <Grid container>
            <Grid item xs={12} className='flex justify-end'>
              <VideoList dataPlayList={data} />
            </Grid>
            <Grid item xs={12} className='flex justify-end'>
              <AccionPermisoWrapper accionId={ACTION_IDS.AGREGAR_TUTORIAL_HOME}>
                <ButtonCreate handleOpenDrawer={handleOpenDrawer} />
              </AccionPermisoWrapper>
            </Grid>
          </Grid>
        </Grid>
      </Grid>
    </>
  )
}

export default TutorialPage
