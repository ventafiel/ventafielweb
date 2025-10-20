'use client'
import { Grid } from '@mui/material'
import CardsCrm from '@/components/CRM/CardsCrm'
import TableCRM from '@/components/CRM/TableCRM'
import { useAtom } from 'jotai';
import { moduleFromAtom } from '@/components/CRM/AppModule/Atoms';

// import { useEffect } from 'react';


export default function CRM() {
  const [, setmoduleFrom] = useAtom<string>(moduleFromAtom)

  // useEffect(() => {
  setmoduleFrom("CRM")

  // })


  return (
    <div>
      <Grid container spacing={2}>
        <Grid item xs={12}>
          <CardsCrm />
        </Grid>
        <Grid item xs={12}>
          <TableCRM />
        </Grid>
      </Grid>
    </div>
  )
}
