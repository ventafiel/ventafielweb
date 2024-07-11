'use client'
import { Grid } from '@mui/material'

import FormCompany from '@/components/MyCompanyComponets/FormCompany'
import { useParams } from 'next/navigation'

export default function MyCompany() {
  return (
    <div>
      <Grid>
        <FormCompany params={useParams()} />
      </Grid>
    </div>
  )
}
