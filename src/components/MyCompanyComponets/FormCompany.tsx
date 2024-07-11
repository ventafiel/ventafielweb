'use client'
import { useEffect, useState } from 'react'
import { GetEmpresaInfo } from '@/libs/MiEmpresaApi/UserTerminales'
import UseFidelizacionHook from '@/hooks/UseFidelizacionRequestApi'
import { CardContent, Card, Grid, CardHeader, Button, MenuItem, TextField } from '@mui/material'
import classNames from 'classnames'

import CustomTextField from '@/@core/components/mui/TextField'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { usePathname } from 'next/navigation'
import { VerficacionFuntions } from '@/components/utils/VerficacionFuntions'

type Props = {
  params: any
}

const FormCompany = ({ params }: Props) => {
  const pathname = usePathname()
  const modulos = JSON.parse(localStorage.getItem('Values')!).modulos

  const [data] = useState({
    infoEmpresa: [
      {
        nombre: '',
        empresaid: 0,
        rnc: '',
        direccion1: '',
        telofono: '',
        status: '',
        pais: '',
        ciudad: '',
        estado: '',
        direccion3: ''
      }
    ],
    countryes: [
      {
        countryId: 0,
        country: '',
        countryCode: ''
      }
    ]
  })

  // const [DataContacto, SetDataContacto] = useState({
  //     id: 0,
  //     nombre: '',
  //     correo: '',
  //     direccion: '',
  //     cargo: '',
  //     telofono: '',
  //     area: '',
  //     pais: '',
  //     ciudad: '',
  //     status: '',
  //     estado: '',
  //     telefono: ''
  // })

  // type AddContactData = {
  //   nombre?: string;
  //   id?: number;
  //   area?: string;
  //   direccion?: string;
  //   telefono?: string;
  //   status?: string;
  //   pais?: string;
  //   ciudad?: string;
  //   estado?: string;
  //   cargo?: string;
  // }

  type AddGeneralsData = {
    infoEmpresa: [
      {
        nombre?: string
        empresaid?: number
        rnc?: string
        direccion1?: string
        telefono?: string
        status?: string
        pais?: string
        ciudad?: string
        estado?: string
        direccion3?: string
      }
    ]

    countryes: [
      {
        countryId?: number
        country?: string
        countryCode?: string
      }
    ]
  }

  // type AddGeneralsAddContactData = {
  //   data?: AddContactData
  // }

  type AddGeneralsDatainfoEmpresa = {
    data?: AddGeneralsData
  }

  // const initialContactlData: AddGeneralsAddContactData['data'] = {
  //   nombre: DataContacto.nombre,
  //   id: DataContacto.id,
  //   area: DataContacto.area,
  //   direccion: DataContacto.direccion,
  //   telefono: DataContacto.telofono,
  //   status: DataContacto.status,
  //   pais: DataContacto.pais,
  //   ciudad: DataContacto.ciudad,
  //   estado: DataContacto.estado,
  //   cargo:DataContacto.cargo
  // }

  const initialgenearlData: AddGeneralsDatainfoEmpresa['data'] = {
    infoEmpresa: [
      {
        nombre: data.infoEmpresa[0].nombre,
        empresaid: data.infoEmpresa[0].empresaid,
        rnc: data.infoEmpresa[0].rnc,
        direccion1: data.infoEmpresa[0].direccion1,
        telefono: data.infoEmpresa[0].telofono,
        status: data.infoEmpresa[0].status,
        pais: data.infoEmpresa[0].pais,
        ciudad: data.infoEmpresa[0].ciudad,
        estado: data.infoEmpresa[0].estado,
        direccion3: data.infoEmpresa[0].direccion3
      }
    ],

    countryes: [
      {
        countryId: Number(data.countryes.map(x => x.countryId)),
        country: String(data.countryes.map(x => x.country)),
        countryCode: String(data.countryes.map(x => x.countryCode))
      }
    ]
  }

  const valor = JSON.parse(localStorage.getItem('Values')!)
  const DataRequest = UseFidelizacionHook(GetEmpresaInfo, valor.empresaId)

  const [infoEmpresa, setinfoEmpresa] = useState<AddGeneralsData>(initialgenearlData)

  useEffect(() => {
    if (DataRequest.data && typeof DataRequest.data === 'object') {
      setinfoEmpresa(prevState => ({ ...prevState, ...DataRequest.data }))
    }
  }, [DataRequest.data])

  console.log(infoEmpresa.countryes)

  // useEffect(() => {
  //   if (DataRequest.data && typeof DataRequest.data === 'object') {
  //     SetDataContacto(prevState => ({ ...prevState, ...DataRequest.data }))
  //   }
  // }, [DataRequest.data])

  return (
    <div>
      <Grid container spacing={6}>
        <Grid item xs={12}>
          <Card>
            <CardHeader
              title={TraduccionPages(params)!.Empresa.EmpresaSubMenu.LabelsEmpresa.InformacionGeneral}
              className='pbe-0'
            />
            <CardContent>
              <Grid>
                <div className='flex justify-between flex-col gap-4 flex-wrap sm:flex-row'>
                  <div className='flex flex-col gap-2'>
                    <Grid>
                      <CustomTextField
                        fullWidth
                        label={TraduccionPages(params)!.Empresa.EmpresaSubMenu.LabelsEmpresa.NombreEmpresa}
                        name='companyname'
                        variant='outlined'
                        placeholder='Busness Name'
                        value={infoEmpresa?.infoEmpresa.map(x => x.nombre)}
                        onChange={e => setinfoEmpresa({ ...infoEmpresa, infoEmpresa: [{ nombre: e.target.value }] })}
                        className={classNames('min-is-[500px]')}
                      ></CustomTextField>
                    </Grid>
                  </div>

                  <div className='flex flex-col gap-2'>
                    <Grid>
                      <CustomTextField
                        fullWidth
                        label='ID'
                        disabled
                        name='ID'
                        variant='outlined'
                        placeholder='PIN Code'
                        value={infoEmpresa?.infoEmpresa.map(x => x.empresaid)}
                        onChange={e =>
                          setinfoEmpresa({ ...infoEmpresa, infoEmpresa: [{ empresaid: Number(e.target.value) }] })
                        }
                        className={classNames('min-is-[500px]')}
                      ></CustomTextField>
                    </Grid>
                  </div>
                  <div className='flex flex-col gap-2'>
                    <Grid>
                      <CustomTextField
                        fullWidth
                        label={TraduccionPages(params)!.Empresa.EmpresaSubMenu.LabelsEmpresa.Direccion}
                        name='Address'
                        variant='outlined'
                        placeholder='Address'
                        value={infoEmpresa?.infoEmpresa.map(x => x.direccion1)}
                        onChange={e =>
                          setinfoEmpresa({ ...infoEmpresa, infoEmpresa: [{ direccion1: e.target.value }] })
                        }
                        className={classNames('min-is-[1200px]')}
                      ></CustomTextField>
                    </Grid>
                  </div>
                  <div className='flex flex-col gap-3'>
                    <Grid>
                      <TextField
                        label={TraduccionPages(params)!.Empresa.EmpresaSubMenu.LabelsEmpresa['Pais/Region']}
                        name='Country'
                        select
                        variant='outlined'
                        placeholder='Countrys'
                        onChange={e => setinfoEmpresa({ ...infoEmpresa, countryes: [{ country: e.target.value }] })}
                        className={classNames('min-is-[300px]')}
                      >
                        {infoEmpresa.countryes.map(x => (
                          <MenuItem value={x.country} key={x.countryId}>
                            {x.country}
                          </MenuItem>
                        ))}
                      </TextField>
                    </Grid>
                  </div>
                  <div className='flex flex-col gap-2'>
                    <Grid>
                      <CustomTextField
                        fullWidth
                        label={TraduccionPages(params)!.Empresa.EmpresaSubMenu.LabelsEmpresa.Ciudad}
                        name='City'
                        variant='outlined'
                        placeholder='City'
                        value={infoEmpresa?.infoEmpresa.map(x => x.ciudad)}
                        onChange={e => setinfoEmpresa({ ...infoEmpresa, infoEmpresa: [{ ciudad: e.target.value }] })}
                        className={classNames('min-is-[300px]')}
                      ></CustomTextField>
                    </Grid>
                  </div>
                  <div className='flex flex-col gap-2'>
                    <Grid>
                      <CustomTextField
                        fullWidth
                        label={TraduccionPages(params)!.Empresa.EmpresaSubMenu.LabelsEmpresa.Estado}
                        name='state'
                        variant='outlined'
                        placeholder='State'
                        value={infoEmpresa?.infoEmpresa.map(x => x.estado)}
                        onChange={e => setinfoEmpresa({ ...infoEmpresa, infoEmpresa: [{ estado: e.target.value }] })}
                        className={classNames('min-is-[300px]')}
                      ></CustomTextField>
                    </Grid>
                  </div>
                  <div className='flex flex-col gap-2'>
                    <Grid>
                      <CustomTextField
                        fullWidth
                        label={TraduccionPages(params)!.Empresa.EmpresaSubMenu.LabelsEmpresa.Telefono}
                        name='phone'
                        variant='outlined'
                        placeholder='Telefono'
                        value={infoEmpresa?.infoEmpresa.map(x => x.direccion3)}
                        onChange={e =>
                          setinfoEmpresa({ ...infoEmpresa, infoEmpresa: [{ direccion3: e.target.value }] })
                        }
                        className={classNames('min-is-[500px]')}
                      ></CustomTextField>
                    </Grid>
                  </div>
                  <div className='flex flex-col gap-2'>
                    <Grid>
                      <CustomTextField
                        fullWidth
                        label={TraduccionPages(params)!.Empresa.EmpresaSubMenu.LabelsEmpresa.Correo}
                        name='email'
                        variant='outlined'
                        placeholder='Email'
                        value=''
                        className={classNames('min-is-[500px]')}
                      ></CustomTextField>
                    </Grid>
                  </div>
                </div>
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        {/* <Grid item xs={12}>
          <Card>
            <CardHeader title='Contacto Principal' className='pbe-0' />
            <CardContent>
              <Grid>
                <div className='flex justify-between flex-col gap-4 flex-wrap sm:flex-row'>
                  <div className='flex flex-col gap-2'>
                    <Grid>
                      <CustomTextField
                        fullWidth
                        label='Nombre'
                        name='contactname'
                        variant='outlined'
                        placeholder='Nombre'
                        value={generaldata?.contactname}
                        onChange={e => setGeneraldata({ ...generaldata, contactname: e.target.value })}
                        className={classNames('min-is-[500px]')}
                      ></CustomTextField>
                    </Grid>
                  </div>

                  <div className='flex flex-col gap-2'>
                    <Grid>
                      <CustomTextField
                        fullWidth
                        label='ID'
                        name='ID'
                        variant='outlined'
                        placeholder='ID'
                        value={generaldata?.IdContact}
                        onChange={e => setGeneraldata({ ...generaldata, IdContact: e.target.value })}
                        className={classNames('min-is-[500px]')}
                      ></CustomTextField>
                    </Grid>
                  </div>
                  <div className='flex flex-col gap-2'>
                    <Grid>
                      <CustomTextField
                        fullWidth
                        label='Direccion'
                        name='Address'
                        variant='outlined'
                        placeholder='Address'
                        value={generaldata?.AddressContact}
                        onChange={e => setGeneraldata({ ...generaldata, AddressContact: e.target.value })}
                        className={classNames('min-is-[1000px]')}
                      ></CustomTextField>
                    </Grid>
                  </div>
                  <div className='flex flex-col gap-2'>
                    <Grid>
                      <CustomTextField
                        select
                        label='Pais/Región'
                        name='Country'
                        variant='outlined'
                        placeholder='United States'
                        value={generaldata?.CountryContact}
                        onChange={e => setGeneraldata({ ...generaldata, CountryContact: e.target.value })}
                        className={classNames('min-is-[300px]')}
                      ></CustomTextField>
                    </Grid>
                  </div>
                  <div className='flex flex-col gap-2'>
                    <Grid>
                      <CustomTextField
                        fullWidth
                        label='Ciudad'
                        name='City'
                        variant='outlined'
                        placeholder='City'
                        value={generaldata?.CityContact}
                        onChange={e => setGeneraldata({ ...generaldata, CityContact: e.target.value })}
                        className={classNames('min-is-[300px]')}
                      ></CustomTextField>
                    </Grid>
                  </div>
                  <div className='flex flex-col gap-2'>
                    <Grid>
                      <CustomTextField
                        fullWidth
                        label='Estado'
                        name='state'
                        variant='outlined'
                        placeholder='State'
                        value={generaldata?.stateContact}
                        onChange={e => setGeneraldata({ ...generaldata, stateContact: e.target.value })}
                        className={classNames('min-is-[300px]')}
                      ></CustomTextField>
                    </Grid>
                  </div>
                  <div className='flex flex-col gap-2'>
                    <Grid>
                      <CustomTextField
                        fullWidth
                        label='Telefono'
                        name='phone'
                        variant='outlined'
                        placeholder='Telefono'
                        value={generaldata?.phoneContact}
                        onChange={e => setGeneraldata({ ...generaldata, phoneContact: e.target.value })}
                        className={classNames('min-is-[500px]')}
                      ></CustomTextField>
                    </Grid>
                  </div>
                  <div className='flex flex-col gap-2'>
                    <Grid>
                      <CustomTextField
                        fullWidth
                        label='Correo'
                        name='email'
                        variant='outlined'
                        placeholder='Email'
                        value={generaldata?.emailContact}
                        onChange={e => setGeneraldata({ ...generaldata, emailContact: e.target.value })}
                        className={classNames('min-is-[500px]')}
                      ></CustomTextField>
                    </Grid>
                  </div>
                </div>
              </Grid>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12}>
          <Card>
            <CardHeader title='Contacto Facturas y Pagos ' className='pbe-0' />
            <CardContent>
              <Grid>
                <div className='flex justify-between flex-col gap-4 flex-wrap sm:flex-row'>
                  <div className='flex flex-col gap-2'>
                    <Grid>
                      <CustomTextField
                        fullWidth
                        label='Nombre '
                        name='companyname'
                        variant='outlined'
                        placeholder='Nombre'
                        value={generaldata?.ContactPayname}
                        onChange={e => setGeneraldata({ ...generaldata, ContactPayname: e.target.value })}
                        className={classNames('min-is-[500px]')}
                      ></CustomTextField>
                    </Grid>
                  </div>

                  <div className='flex flex-col gap-2'>
                    <Grid>
                      <CustomTextField
                        fullWidth
                        label='ID'
                        name='ID'
                        variant='outlined'
                        placeholder='ID'
                        value={generaldata?.ContactPayID}
                        onChange={e => setGeneraldata({ ...generaldata, ContactPayID: e.target.value })}
                        className={classNames('min-is-[500px]')}
                      ></CustomTextField>
                    </Grid>
                  </div>
                  <div className='flex flex-col gap-2'>
                    <Grid>
                      <CustomTextField
                        fullWidth
                        label='Direccion'
                        name='Address'
                        variant='outlined'
                        placeholder='Address'
                        value={generaldata?.ContactPayAddress}
                        onChange={e => setGeneraldata({ ...generaldata, ContactPayAddress: e.target.value })}
                        className={classNames('min-is-[1000px]')}
                      ></CustomTextField>
                    </Grid>
                  </div>
                  <div className='flex flex-col gap-2'>
                    <Grid>
                      <CustomTextField
                        select
                        label='Pais/Región'
                        name='Country'
                        variant='outlined'
                        placeholder='United States'
                        value={generaldata?.ContactPayCountry}
                        onChange={e => setGeneraldata({ ...generaldata, ContactPayCountry: e.target.value })}
                        className={classNames('min-is-[300px]')}
                      ></CustomTextField>
                    </Grid>
                  </div>
                  <div className='flex flex-col gap-2'>
                    <Grid>
                      <CustomTextField
                        fullWidth
                        label='Ciudad'
                        name='City'
                        variant='outlined'
                        placeholder='City'
                        value={generaldata?.ContactPayCity}
                        onChange={e => setGeneraldata({ ...generaldata, ContactPayCity: e.target.value })}
                        className={classNames('min-is-[300px]')}
                      ></CustomTextField>
                    </Grid>
                  </div>
                  <div className='flex flex-col gap-2'>
                    <Grid>
                      <CustomTextField
                        fullWidth
                        label='Estado'
                        name='state'
                        variant='outlined'
                        placeholder='State'
                        value={generaldata?.ContactPaystate}
                        onChange={e => setGeneraldata({ ...generaldata, ContactPaystate: e.target.value })}
                        className={classNames('min-is-[300px]')}
                      ></CustomTextField>
                    </Grid>
                  </div>
                  <div className='flex flex-col gap-2'>
                    <Grid>
                      <CustomTextField
                        fullWidth
                        label='Telefono'
                        name='phone'
                        variant='outlined'
                        placeholder='Telefono'
                        value={generaldata?.ContactPayphone}
                        onChange={e => setGeneraldata({ ...generaldata, ContactPayphone: e.target.value })}
                        className={classNames('min-is-[500px]')}
                      ></CustomTextField>
                    </Grid>
                  </div>
                  <div className='flex flex-col gap-2'>
                    <Grid>
                      <CustomTextField
                        fullWidth
                        label='Correo'
                        name='email'
                        variant='outlined'
                        placeholder='Email'
                        value={generaldata?.ContactPayemail}
                        onChange={e => setGeneraldata({ ...generaldata, ContactPayemail: e.target.value })}
                        className={classNames('min-is-[500px]')}
                      ></CustomTextField>
                    </Grid>
                  </div>
                </div>
              </Grid>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12}>
          <Card>
            <CardHeader title='Contacto Administrador del Sistema' className='pbe-0' />
            <CardContent>
              <Grid>
                <div className='flex justify-between flex-col gap-4 flex-wrap sm:flex-row'>
                  <div className='flex flex-col gap-2'>
                    <Grid>
                      <CustomTextField
                        fullWidth
                        label='Nombre de la Empresa'
                        name='companyname'
                        variant='outlined'
                        placeholder='Nombre'
                        value={generaldata?.contactadimname}
                        onChange={e => setGeneraldata({ ...generaldata, contactadimname: e.target.value })}
                        className={classNames('min-is-[500px]')}
                      ></CustomTextField>
                    </Grid>
                  </div>

                  <div className='flex flex-col gap-2'>
                    <Grid>
                      <CustomTextField
                        fullWidth
                        label='ID'
                        name='ID'
                        variant='outlined'
                        placeholder='ID'
                        value={generaldata?.contactadimID}
                        onChange={e => setGeneraldata({ ...generaldata, contactadimID: e.target.value })}
                        className={classNames('min-is-[500px]')}
                      ></CustomTextField>
                    </Grid>
                  </div>
                  <div className='flex flex-col gap-2'>
                    <Grid>
                      <CustomTextField
                        fullWidth
                        label='Direccion'
                        name='Address'
                        variant='outlined'
                        placeholder='Address'
                        value={generaldata?.contactadimAddress}
                        onChange={e => setGeneraldata({ ...generaldata, contactadimAddress: e.target.value })}
                        className={classNames('min-is-[1000px]')}
                      ></CustomTextField>
                    </Grid>
                  </div>
                  <div className='flex flex-col gap-2'>
                    <Grid>
                      <CustomTextField
                        select
                        label='Pais/Región'
                        name='Country'
                        variant='outlined'
                        placeholder='United States'
                        value={generaldata?.contactadimCountry}
                        onChange={e => setGeneraldata({ ...generaldata, contactadimCountry: e.target.value })}
                        className={classNames('min-is-[300px]')}
                      ></CustomTextField>
                    </Grid>
                  </div>
                  <div className='flex flex-col gap-2'>
                    <Grid>
                      <CustomTextField
                        fullWidth
                        label='Ciudad'
                        name='City'
                        variant='outlined'
                        placeholder='City'
                        value={generaldata?.contactadimCity}
                        onChange={e => setGeneraldata({ ...generaldata, contactadimCity: e.target.value })}
                        className={classNames('min-is-[300px]')}
                      ></CustomTextField>
                    </Grid>
                  </div>
                  <div className='flex flex-col gap-2'>
                    <Grid>
                      <CustomTextField
                        fullWidth
                        label='Estado'
                        name='state'
                        variant='outlined'
                        placeholder='State'
                        value={generaldata?.contactadimstate}
                        onChange={e => setGeneraldata({ ...generaldata, contactadimstate: e.target.value })}
                        className={classNames('min-is-[300px]')}
                      ></CustomTextField>
                    </Grid>
                  </div>
                  <div className='flex flex-col gap-2'>
                    <Grid>
                      <CustomTextField
                        fullWidth
                        label='Telefono'
                        name='phone'
                        variant='outlined'
                        placeholder='Telefono'
                        value={generaldata?.contactadimphone}
                        onChange={e => setGeneraldata({ ...generaldata, contactadimphone: e.target.value })}
                        className={classNames('min-is-[500px]')}
                      ></CustomTextField>
                    </Grid>
                  </div>
                  <div className='flex flex-col gap-2'>
                    <Grid>
                      <CustomTextField
                        fullWidth
                        label='Correo'
                        name='email'
                        variant='outlined'
                        placeholder='Email'
                        value={generaldata?.contactadimemail}
                        onChange={e => setGeneraldata({ ...generaldata, contactadimemail: e.target.value })}
                        className={classNames('min-is-[500px]')}
                      ></CustomTextField>
                    </Grid>
                  </div>
                </div>
              </Grid>
            </CardContent>
          </Card>
        </Grid> */}
        <Grid item xs={14}>
          <Button
            size='large'
            variant='contained'
            className={classNames('min-is-[1160px]')}
            onClick={() => {
              //console.log(generaldata)
            }}
            disabled={VerficacionFuntions(String(pathname.substring(3)), 'LkConfirmar', modulos)}
          >
            {TraduccionPages(params)!.Empresa.EmpresaSubMenu.Funciones.Confirmar}
          </Button>
        </Grid>
      </Grid>
    </div>
  )
}

export default FormCompany
