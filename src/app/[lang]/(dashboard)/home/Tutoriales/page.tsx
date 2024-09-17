'use client'

import AddTutorialDrawer from '@/components/Tutorial/AddTutorialDrawer'
import TutorialContent from '@/components/Tutorial/TutorialContent'
import VideoList from '@/components/Tutorial/VideoPlayList'
import { Button, Grid } from '@mui/material'
import { useEffect, useState } from 'react'
import { GetTutorial } from '@/libs/Tutorial/TutorialRequestApi'
import type { TutorialTypes } from '@/types/apps/Tutorial/TutorialTypes'
import { useAtom } from 'jotai'
import { updatePlayList } from '@/components/Tutorial/atom'
import { usePathname } from 'next/navigation'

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
      <AddTutorialDrawer open={open} setOpen={setOpen} titulo='Agregar Tutorial' />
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
              <Button
                variant='contained'
                startIcon={<i className='tabler-plus' />}
                className='w-[360px] mt-6'
                onClick={() => {
                  handleOpenDrawer()
                }}
              >
                Agregar un tutorial
              </Button>
            </Grid>
          </Grid>
        </Grid>
      </Grid>
    </>
  )
}

export default TutorialPage
