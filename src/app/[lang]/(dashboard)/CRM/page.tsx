'use client'
import CardsCrm from '@/components/CRM/CardsCrm'
import TableCRM from '@/components/CRM/TableCRM'
import { Grid } from '@mui/material'
import { useState } from 'react'

export default function CRM() {


  const [SellerId, setSellerId] = useState('')
  const [plantype, setplantype] = useState('')




  const getfilterdatos = (selectedSellerId: string, plantype: string) => {
    console.log('selecionaron algo ', selectedSellerId, plantype)
    // setSellerId(selectedSellerId);
    setplantype(plantype)
    setSellerId(selectedSellerId)
    // setSeller(selectedSellerId)
  }



  return (
    <div>
      <Grid container spacing={2}>
        <Grid item xs={12}>
          <CardsCrm plantype={plantype} selectedSellerId={SellerId} />
        </Grid>
        <Grid item xs={12}>
          <TableCRM getfilterdatos={getfilterdatos} />
        </Grid>
      </Grid>
    </div>
  )
}
