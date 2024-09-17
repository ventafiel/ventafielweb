'use client'

import { Card, CardContent, Divider, Grid, Typography } from '@mui/material'
import { currentTutorialData } from './atom'
import { useAtom } from 'jotai'
import type { TutorialTypes } from '@/types/apps/Tutorial/TutorialTypes'
import YouTubeIcon from '@mui/icons-material/YouTube'

const TutorialContent = () => {
  const [tutorialData] = useAtom<TutorialTypes>(currentTutorialData)
  console.log('DATA')
  console.log(tutorialData)

  return (
    <>
      <Card>
        <CardContent>
          <Grid container spacing={3}>
            {tutorialData.id === undefined ? (
              <div className='w-full h-[500px] bg-slate-400 rounded-md flex justify-center pt-28'>
                <YouTubeIcon style={{ fontSize: 250, color: 'white' }} />
              </div>
            ) : (
              <>
                <Grid item xs={12}>
                  <Typography variant='h5'>Módulo de {tutorialData.modulo}</Typography>

                  <Typography>
                    {tutorialData.index}. {tutorialData.titulo}
                  </Typography>
                </Grid>
                <Grid item xs={12}>
                  <iframe
                    className='w-full h-[500px] rounded-md'
                    src={tutorialData.link?.replace('watch?v=', 'embed/')}
                    title='YouTube video player'
                    allow='accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share'
                    referrerPolicy='strict-origin-when-cross-origin'
                    allowFullScreen
                  ></iframe>
                </Grid>
                <Grid item xs={12}>
                  <div className='p-6'>
                    <Typography variant='h5' className='mb-4'>
                      About this course
                    </Typography>
                    {/* <Typography>
                  Learn web design in 1 hour with 25+ simple-to-use rules and guidelines — tons of amazing web design
                  resources included!
                </Typography> */}
                    <div
                      dangerouslySetInnerHTML={{
                        __html:
                          tutorialData.descripcion_principal === undefined ? '' : tutorialData.descripcion_principal
                      }}
                    />
                  </div>
                </Grid>
                <Grid item xs={12}>
                  <div className='mx-6'>
                    <Divider></Divider>
                  </div>
                </Grid>
                <Grid item xs={12}>
                  <div className='px-6 pt-8 pb-2'>
                    <Typography variant='h5' className='mb-4'>
                      Description
                    </Typography>
                    <div
                      dangerouslySetInnerHTML={{
                        __html:
                          tutorialData.descripcion_secundaria === undefined ? '' : tutorialData.descripcion_secundaria
                      }}
                    />
                  </div>
                </Grid>
              </>
            )}
          </Grid>
        </CardContent>
      </Card>
    </>
  )
}

export default TutorialContent
