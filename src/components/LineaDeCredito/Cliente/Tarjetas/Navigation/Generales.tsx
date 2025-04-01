import React from 'react'
import FormValidationBasic from '../FormValidationBasic'
import SupportTracker2 from '@/components/CRM/Dashboard/SupportTracker2'
import { formatNumber } from '@/utils/formatNumber'
import { Grid } from '@mui/material'
import MonthlyCampaignState from '@/components/LineaDeCredito/Cliente/Tarjetas/Navigation/MonthlyCampaignState'
import type { SystemMode } from '@/@core/types'

const Generales = ({ serverMode }: { serverMode: SystemMode }) => {
    return (
        <>
            <FormValidationBasic />
            <Grid container spacing={4} className='mt-2'>
                <Grid item xs={8} md={8} lg={8} >
                    <SupportTracker2
                        serverMode={serverMode}
                        headertitle='Disponibilidad de Combustible en Vehiculo'
                        title='Total combustible'
                        subheader='Últimos 7 días'
                        total={String(formatNumber(150))}
                        series={[
                            85
                        ]}
                        percentageTitle='Combustible'
                    />
                </Grid>
                <Grid item xs={4} md={4} lg={4}>
                    <MonthlyCampaignState />
                </Grid>
            </Grid>
        </>
    )
}

export default Generales
