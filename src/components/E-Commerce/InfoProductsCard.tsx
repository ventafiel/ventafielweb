'use client'
import CustomTextField from '@/@core/components/mui/TextField'
import { Card, CardHeader, Grid, CardContent, InputLabel } from '@mui/material'
import AppReactDraftWysiwyg from '@/libs/styles/AppReactDraftWysiwyg'
import { EditorState } from 'draft-js'

import { useState } from 'react'

function InfoProductsCard() {
  const [value, setValue] = useState(EditorState.createEmpty())

  return (
    <>
      <Card>
        <CardHeader title='Product Information' />
        <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-4'>
          <Grid container spacing={6}>
            <Grid item xs={12}>
              <InputLabel htmlFor='invoice-note' className='inline-flex mbe-1 text-textPrimary'>
                Nombre
              </InputLabel>
              <CustomTextField fullWidth multiline className='border rounded' placeholder='Product Title' />
            </Grid>
            <Grid item xs={12} sm={8} md={8} lg={6}>
              <div className='flex justify-between flex-col gap-4 flex-wrap sm:flex-row'>
                <div className='flex flex-col gap-4'>
                  <InputLabel htmlFor='invoice-note' className='inline-flex mbe-1 text-textPrimary'>
                    SKU
                  </InputLabel>
                  <CustomTextField className='is-[400px]' placeholder='SKU' />
                </div>
              </div>
            </Grid>
            <Grid item xs={12} sm={8} md={8} lg={6}>
              <div className='flex justify-between flex-col gap-4 flex-wrap sm:flex-row'>
                <div className='flex flex-col gap-4'>
                  <InputLabel htmlFor='invoice-note' className='inline-flex mbe-1 text-textPrimary'>
                    Codigo de Barra
                  </InputLabel>
                  <CustomTextField className='is-[400px]' placeholder='0123-4567' />
                </div>
              </div>
            </Grid>
            <Grid item xs={12} sm={8} md={8} lg={12}>
              <div className='flex justify-between flex-col gap-4 flex-wrap sm:flex-row'>
                <div className='flex flex-col gap-4'>
                  <InputLabel htmlFor='invoice-note' className='inline-flex mbe-1 text-textPrimary'>
                    Descripcion (Opcional)
                  </InputLabel>
                  <AppReactDraftWysiwyg editorState={value} onEditorStateChange={data => setValue(data)} />
                </div>
              </div>
            </Grid>
            {/* <Grid item xs={15} sm={8} md={5} lg={3}>
              <CustomTextField></CustomTextField>
            </Grid>
            <Grid item xs={15} sm={8} md={5} lg={3}>
              <CustomTextField></CustomTextField>
            </Grid> */}
          </Grid>
        </CardContent>
      </Card>
    </>
  )
}

export default InfoProductsCard
