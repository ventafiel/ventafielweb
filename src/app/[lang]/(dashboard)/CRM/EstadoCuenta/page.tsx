import CardsCrm from '@/components/CRM/CardsCrm'
import TableEstadoCuentaCRM from '@/components/CRM/EstadoCuenta/TableEstadoCuentaCRM'
import { Grid } from '@mui/material'

const EstadoCuenta = () => {
  return (
    <div>
      {/* <h1>HOLA NUEVO MUNDO CRM</h1> */}
      <Grid container spacing={2}>
        <Grid item xs={12}>
          <CardsCrm plantype='' selectedSellerId='' />
        </Grid>
        <Grid item xs={12}>
          <TableEstadoCuentaCRM />
        </Grid>
      </Grid>
    </div>
  )
}

export default EstadoCuenta
