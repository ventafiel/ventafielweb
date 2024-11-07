'use client'
import { Grid } from '@mui/material'
import CardsCrm from '@/components/CRM/CardsCrm'
import TableCRM from '@/components/CRM/TableCRM'
import { useDataSeller } from '@/store/datafilterStore';


export default function CRM() {
  const { setSellerId, setPlantype } = useDataSeller();

  const getfilterdatos = (selectedSellerId: string, plantype: string) => {

    setSellerId(selectedSellerId);
    setPlantype(plantype);
  }

  return (
    <div>
      <Grid container spacing={2}>
        <Grid item xs={12}>
          <CardsCrm />
        </Grid>
        <Grid item xs={12}>
          <TableCRM getfilterdatos={getfilterdatos} />
        </Grid>
      </Grid>
    </div>
  )
}
