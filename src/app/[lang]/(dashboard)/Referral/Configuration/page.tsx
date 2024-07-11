'use client'
import { Button, Card, CardContent, Grid, TextField, Typography, useMediaQuery } from '@mui/material'
import classNames from 'classnames'

import type { Theme } from '@mui/material/styles'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'

export default function Configuration() {
  const isBelowSmScreen = useMediaQuery((theme: Theme) => theme.breakpoints.down('sm'))

  return (
    <div style={{ display: 'flex' }}>
      <Card>
        <CardContent className='sm:!p-12'>
          <Grid item xs={12} sm={6} md={4} lg={5}>
            <Typography variant='h4'>
              {TraduccionPages(useParams())?.Referimiento.ConfiguracionFormulario.titulo}
            </Typography>
          </Grid>
          <Grid item xs={12}>
            <div className='flex justify-between flex-col gap-4 flex-wrap sm:flex-row'>
              <div className='flex flex-col gap-2' style={{ marginTop: '40px' }}>
                <Typography variant='h5'>
                  {TraduccionPages(useParams())?.Referimiento.ConfiguracionFormulario.porcentaje}
                </Typography>
                <TextField
                  variant='outlined'
                  label={TraduccionPages(useParams())?.Referimiento.ConfiguracionFormulario.porcentajePlaceholder}
                  className={classNames('min-is-[600px]', { 'is-1/2': isBelowSmScreen })}
                />
              </div>

              <div className='flex flex-col gap-2' style={{ marginTop: '40px' }}>
                <Typography variant='h5'>
                  {TraduccionPages(useParams())?.Referimiento.ConfiguracionFormulario.porcentaje}
                </Typography>
                <TextField
                  variant='outlined'
                  label={TraduccionPages(useParams())?.Referimiento.ConfiguracionFormulario.porcentajePlaceholder}
                  className={classNames('min-is-[600px]', { 'is-1/2': isBelowSmScreen })}
                />
              </div>

              <div className='flex flex-col gap-2' style={{ marginTop: '40px' }}>
                <Typography variant='h5'>
                  {TraduccionPages(useParams())?.Referimiento.ConfiguracionFormulario.tipo}
                </Typography>
                <TextField
                  select
                  variant='outlined'
                  label={TraduccionPages(useParams())?.Referimiento.ConfiguracionFormulario.tipoPlaceholderUno}
                  className={classNames('min-is-[600px]', { 'is-1/2': isBelowSmScreen })}
                />
              </div>
              <div className='flex flex-col gap-2' style={{ marginTop: '40px' }}>
                <Typography variant='h5'>
                  {TraduccionPages(useParams())?.Referimiento.ConfiguracionFormulario.tipo}
                </Typography>
                <TextField
                  select
                  variant='outlined'
                  label={TraduccionPages(useParams())?.Referimiento.ConfiguracionFormulario.tipoPlaceholderDos}
                  className={classNames('min-is-[600px]', { 'is-1/2': isBelowSmScreen })}
                />
              </div>
              <div className='flex flex-col gap-2' style={{ marginTop: '40px' }}>
                <Button
                  size='large'
                  variant='contained'
                  style={{ backgroundColor: 'blue' }}
                  className={classNames('min-is-[250px]')}

                  //onClick={() => UpdateParametros(data)}
                >
                  {TraduccionPages(useParams())?.Referimiento.ConfiguracionFormulario.boton}
                </Button>
              </div>
            </div>
          </Grid>
        </CardContent>
      </Card>
    </div>
  )
}
