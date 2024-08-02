'use client'

import { Grid } from '@mui/material'
import Ordenes from './Ordenes/page'
import { useParams } from 'next/navigation'

export default function Shopping() {
  return (
    <>
      <Grid>
        <Ordenes params={useParams()} />
      </Grid>
    </>
  )
}
