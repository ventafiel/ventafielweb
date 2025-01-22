"use client"

// import React, { useEffect } from 'react';
import { Grid } from '@mui/material'
import { useAtom } from 'jotai';

//import CardsCrm from '@/components/CRM/CardsCrm'
import TableAppCRM from '@/components/CRM/AppModule/TableAppCRM';
import { moduleFromAtom } from '@/components/CRM/AppModule/Atoms';

export default function Page() {
    const [, setmoduleFrom] = useAtom<string>(moduleFromAtom)


    setmoduleFrom("App")


    return (
        <div>
            <Grid container spacing={2}>
                {/* <Grid item xs={12}>
                    <CardsCrm />
                </Grid> */}
                <Grid item xs={12}>
                    <TableAppCRM />
                </Grid>
            </Grid>
        </div>
    )
}
