'use client'

import { Card, CardHeader, CardContent } from "@mui/material"

const Contactos = () => {
    return (
        <div className='flex flex-col gap-2'>
        <Card style={{ height: '150px', width: '450px' }}>
            <CardHeader title='Hello'>
                </CardHeader>
                <CardContent className='flex flex-col pbs-0'>
                <p>Usuarios Inactivos</p>
                <p><strong>+4</strong> than last week</p>
            </CardContent>
        </Card>
    </div>
    )
}


export default Contactos
