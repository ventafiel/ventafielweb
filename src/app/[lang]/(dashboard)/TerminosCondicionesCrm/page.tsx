'use client'

import { Card, CardContent, Typography, Grid } from '@mui/material'
import { styled } from '@mui/system'

const CenteredCardContent = styled(CardContent)({
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: '20px',
    marginRight: '20px',
    marginBottom: '40px',
    marginTop: '1px'
})

const TerminosCondicionesCrm = () => {
    return (
        <div>
            <Card>
                <Grid container spacing={6}>
                    <Grid item xs={15} sm={6} md={4} lg={6}>
                        <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-4'>
                            <Typography variant='h1' fontWeight='bold' className='font-medium' color='text.primary'>
                                Terminos y Condiciones
                            </Typography>
                        </CardContent>
                    </Grid>
                </Grid>
                <CenteredCardContent>
                    <Typography>
                        PARRAFO1
                    </Typography>
                </CenteredCardContent>

                <CenteredCardContent>
                    <Typography>
                        PARRAFO2
                    </Typography>
                </CenteredCardContent>

                <CenteredCardContent>
                    <Typography>
                        PARRAFO3

                    </Typography>
                </CenteredCardContent>

                <CenteredCardContent>
                    <Typography>
                        PARRAFO4
                    </Typography>
                </CenteredCardContent>
                <CenteredCardContent>
                    <Typography>
                        PARRAFO5
                    </Typography>
                </CenteredCardContent>

                <CenteredCardContent>
                    <Typography>
                        PARRAFO6
                    </Typography>
                </CenteredCardContent>

                <CenteredCardContent>
                    <Typography>
                        PARRAFO7
                    </Typography>
                </CenteredCardContent>

                <CenteredCardContent>
                    <Typography>
                        PARRAFO7
                    </Typography>
                </CenteredCardContent>
                <CenteredCardContent>
                    <Typography>
                        PARRAFO8
                    </Typography>
                </CenteredCardContent>

                <CenteredCardContent>
                    <Typography>
                        PARRAFO9
                    </Typography>
                </CenteredCardContent>

            </Card>
        </div>
    )
}

export default TerminosCondicionesCrm
