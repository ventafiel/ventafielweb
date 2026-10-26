"use client"

import { Grid } from '@mui/material'
import { useAtom } from 'jotai';

import Implementacion from '@/components/CRM/AppModule/Implementacion/Implementacion';
import { moduleFromAtom } from '@/components/CRM/AppModule/Atoms';

export default function Page() {
    const [, setmoduleFrom] = useAtom<string>(moduleFromAtom)

    setmoduleFrom("App")

    return (
        <div>
            <Grid container spacing={2}>
                <Grid item xs={12}>
                    <Implementacion />
                </Grid>
            </Grid>
        </div>
    )
}
