'use client'
import { Grid, Card, CardContent, CardHeader } from '@mui/material'
import CustomAvatar from '@core/components/mui/Avatar'
import classnames from 'classnames'
import TableUsuariosTerminal from '@components/LoyaltyComponents/MiEmpresa/TableUsuariosTerminal'
import UseFidelizacionRequestApi from '@/hooks/UseFidelizacionRequestApi'
import {GetUsuariosTerminales} from '@/libs/MiEmpresaApi/UserTerminales'
import { useEffect, useState } from 'react'

export default function MyCompany() {
    const userTerminalesData = UseFidelizacionRequestApi(GetUsuariosTerminales, "130159777");    
    const [value, setValue] =   useState(...[userTerminalesData.data]);
    useEffect(()=> {
        setValue(userTerminalesData.data);
    }, [userTerminalesData.data]);

  return (
<div>
    <div>
        <Grid item xs={12}>
            <div className='flex justify-between flex-col gap-4 flex-wrap sm:flex-row'>
                <div className='flex flex-col gap-2'>
                    <Card style={{ height: '150px', width: '450px' }}>
                        <CardHeader title={ <div><CustomAvatar variant='rounded' skin='light-static' size={48} color='primary'>
                                <i className={classnames('text-[35px]', 'tabler-user')} /> 
                            </CustomAvatar> <h2 style={{marginTop: -40, marginLeft: 70}} >{value.totalUsers}</h2></div>}>
                            </CardHeader>
                            <CardContent className='flex flex-col pbs-0'>
                            <p>Total de usuario</p>
                            <p><strong>+4</strong> than last week</p>
                        </CardContent>
                    </Card>
                </div>

                <div className='flex flex-col gap-2'>
                    <Card style={{ height: '150px', width: '450px' }}>
                        <CardHeader title={ <div><CustomAvatar variant='rounded' skin='light-static' size={48} color='success'>
                                <i className={classnames('text-[35px]', 'tabler-user')} /> 
                            </CustomAvatar> <h2 style={{marginTop: -40, marginLeft: 70}} >{value.usersAct}</h2></div>}>
                            </CardHeader>
                            <CardContent className='flex flex-col pbs-0'>
                            <p>Usuarios Activos</p>
                            <p><strong>+4</strong> than last week</p>
                        </CardContent>
                    </Card>
                </div>

                <div className='flex flex-col gap-2'>
                    <Card style={{ height: '150px', width: '450px' }}>
                        <CardHeader title={ <div><CustomAvatar variant='rounded' skin='light-static' size={48} color='secondary'>
                                <i className={classnames('text-[35px]', 'tabler-user')} /> 
                            </CustomAvatar> <h2 style={{marginTop: -40, marginLeft: 70}} >{value.usersIna}</h2></div>}>
                            </CardHeader>
                            <CardContent className='flex flex-col pbs-0'>
                            <p>Usuarios Inactivos</p>
                            <p><strong>+4</strong> than last week</p>
                        </CardContent>
                    </Card>
                </div>

            </div>
        </Grid>
    
    </div>

    <div>

    </div>

    <br/>
    <div>
        <Card>
         <TableUsuariosTerminal  UserTerminalesData={ (value.usuariosList != null) ? value.usuariosList : [] } />
        </Card>
    </div>
</div>
  )
}
