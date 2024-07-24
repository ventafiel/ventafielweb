'use client'

import React, { useEffect, useState } from 'react'

import { Grid, Card, CardContent, CardHeader } from '@mui/material'

import classnames from 'classnames'

import CustomAvatar from '@core/components/mui/Avatar'

import UseFidelizacionRequestApi from '@/hooks/UseFidelizacionRequestApi'
import { useParams } from 'next/navigation'
import { TraduccionPages } from '@/utils/TraduccionPages'

type Props = {
  Fetch: any
  ParamsValue: string
  TableParams: any
  params: any
}

export default function MyCompany({ Fetch, ParamsValue, TableParams, params }: Props) {
  const userTerminalesData = UseFidelizacionRequestApi(Fetch, ParamsValue)

  const initialValue = {
    totalUsers: 0,
    usersAct: 0,
    usersIna: 0,
    usuariosList: []
  }

  const [value, setValue] = useState(initialValue)

  useEffect(() => {
    if (userTerminalesData.data && typeof userTerminalesData.data === 'object') {
      setValue(prevState => ({ ...prevState, ...userTerminalesData.data }))
    }
  }, [userTerminalesData.data])

  return (
    <div>
      <div>
        <Grid item xs={12}>
          <div className='flex justify-between flex-col gap-4 flex-wrap sm:flex-row'>
            <div className='flex flex-col gap-2'>
              <Card style={{ height: '150px', width: '440px' }}>
                <CardHeader
                  title={
                    <div>
                      <CustomAvatar variant='rounded' skin='light-static' size={48} color='primary'>
                        <i className={classnames('text-[35px]', 'tabler-user')} />
                      </CustomAvatar>
                      <h2 style={{ marginTop: -40, marginLeft: 70 }}>{value.totalUsers}</h2>
                    </div>
                  }
                />
                <CardContent className='flex flex-col pbs-0'>
                  <p>{TraduccionPages(params)!.Empresa.EmpresaSubMenu.chartsEmpresa.TotalUsuario}</p>
                  <p>
                    <strong>+4</strong>{' '}
                    {TraduccionPages(params)!.Empresa.EmpresaSubMenu.chartsEmpresa.QuelaSemanaPasada}
                  </p>
                </CardContent>
              </Card>
            </div>

            <div className='flex flex-col gap-2'>
              <Card style={{ height: '150px', width: '440px' }}>
                <CardHeader
                  title={
                    <div>
                      <CustomAvatar variant='rounded' skin='light-static' size={48} color='success'>
                        <i className={classnames('text-[35px]', 'tabler-user')} />
                      </CustomAvatar>
                      <h2 style={{ marginTop: -40, marginLeft: 70 }}>{value.usersAct}</h2>
                    </div>
                  }
                />
                <CardContent className='flex flex-col pbs-0'>
                  <p>{TraduccionPages(params)!.Empresa.EmpresaSubMenu.chartsEmpresa.UsuariosActivos}</p>
                  <p>
                    <strong>+4</strong>{' '}
                    {TraduccionPages(params)!.Empresa.EmpresaSubMenu.chartsEmpresa.QuelaSemanaPasada}
                  </p>
                </CardContent>
              </Card>
            </div>

            <div className='flex flex-col gap-2'>
              <Card style={{ height: '150px', width: '440px' }}>
                <CardHeader
                  title={
                    <div>
                      <CustomAvatar variant='rounded' skin='light-static' size={48} color='secondary'>
                        <i className={classnames('text-[35px]', 'tabler-user')} />
                      </CustomAvatar>
                      <h2 style={{ marginTop: -40, marginLeft: 70 }}>{value.usersIna}</h2>
                    </div>
                  }
                />
                <CardContent className='flex flex-col pbs-0'>
                  <p>{TraduccionPages(params)!.Empresa.EmpresaSubMenu.chartsEmpresa.Usuariosinactivos}</p>
                  <p>
                    <strong>+4</strong>{' '}
                    {TraduccionPages(params)!.Empresa.EmpresaSubMenu.chartsEmpresa.QuelaSemanaPasada}
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </Grid>
      </div>

      <div></div>

      <br />

      <div>
        <Card>
          <TableParams UserTerminalesData={value.usuariosList != null ? value.usuariosList : []} params={useParams()} />
        </Card>
      </div>
    </div>
  )
}
