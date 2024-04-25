
'use client'

import { CardContent, Card, Grid, Typography, CardHeader, Button } from '@mui/material';
import CustomTextField from '@/@core/components/mui/TextField';
import classNames from 'classnames';
import useMediaQuery from '@mui/material/useMediaQuery'
import type { Theme } from '@mui/material/styles';

const Page = () => {

    const isBelowSmScreen = useMediaQuery((theme: Theme) => theme.breakpoints.down('sm'))

    return(
        <Card>
            <CardContent className='sm:!p-12'>
                <Grid>
                <h2>Configuracion Fidelizacion</h2>
                </Grid>
                <br/>
                    <Grid item xs={12}>
                        <div className='flex justify-between flex-col gap-4 flex-wrap sm:flex-row'>
                            <div className='flex flex-col gap-2'>
                                    <Typography className='font-medium' color='text.primary'>
                                        Sucursal
                                    </Typography>
                                    <CustomTextField 
                                    select
                                    className={classNames('min-is-[400px]', { 'is-1/2': isBelowSmScreen })}
                                    //value={selectData?.id || ''}
                                //</div> onChange={e => {
                                    // setFormData({} as FormDataType)
                                    //setSelectData(invoiceData.slice(0, 5).filter(item => item.id === e.target.value)[0])
                                    //}
                                // }
                                    >

                                    </CustomTextField>
                            </div>

                            <div className='flex flex-col gap-2'>
                                    <Typography className='font-medium' color='text.primary'>
                                        Monto para calcular puntos
                                    </Typography>
                                    <CustomTextField 
                                    type='Number'
                                    className={classNames('min-is-[400px]', { 'is-1/2': isBelowSmScreen })}
                                    //value={selectData?.id || ''}
                                //</div> onChange={e => {
                                    // setFormData({} as FormDataType)
                                    //setSelectData(invoiceData.slice(0, 5).filter(item => item.id === e.target.value)[0])
                                    //}
                                // }
                                    >

                                    </CustomTextField>
                            </div>

                            <div className='flex flex-col gap-2'>
                                    <Typography className='font-medium' color='text.primary'>
                                        Cantidad de puntos a regalar
                                    </Typography>
                                    <CustomTextField 
                                    type='Number'
                                    className={classNames('min-is-[400px]', { 'is-1/2': isBelowSmScreen })}
                                    //value={selectData?.id || ''}
                                //</div> onChange={e => {
                                    // setFormData({} as FormDataType)
                                    //setSelectData(invoiceData.slice(0, 5).filter(item => item.id === e.target.value)[0])
                                    //}
                                // }
                                    >
                                    </CustomTextField>
                            </div>

                            <div className='flex flex-col gap-2'>
                                    <Typography className='font-medium' color='text.primary'>
                                        Puntos por referimiento
                                    </Typography>
                                    <CustomTextField 
                                    type='Number'
                                    className={classNames('min-is-[400px]', { 'is-1/2': isBelowSmScreen })}
                                    //value={selectData?.id || ''}
                                //</div> onChange={e => {
                                    // setFormData({} as FormDataType)
                                    //setSelectData(invoiceData.slice(0, 5).filter(item => item.id === e.target.value)[0])
                                    //}
                                // }
                                    >
                                    </CustomTextField>
                            </div>

                            <div className='flex flex-col gap-2'>
                                    <Typography className='font-medium' color='text.primary'>
                                        Valor de cada punto
                                    </Typography>
                                    <CustomTextField 
                                    type='Number'
                                    className={classNames('min-is-[400px]', { 'is-1/2': isBelowSmScreen })}
                                    //value={selectData?.id || ''}
                                //</div> onChange={e => {
                                    // setFormData({} as FormDataType)
                                    //setSelectData(invoiceData.slice(0, 5).filter(item => item.id === e.target.value)[0])
                                    //}
                                // }
                                    >
                                    </CustomTextField>
                            </div>

                            <div className='flex flex-col gap-2'>
                                    <Typography className='font-medium' color='text.primary'>
                                        Monto para emitir boletos
                                    </Typography>
                                    <CustomTextField 
                                    type='Number'
                                    className={classNames('min-is-[400px]', { 'is-1/2': isBelowSmScreen })}
                                    //value={selectData?.id || ''}
                                //</div> onChange={e => {
                                    // setFormData({} as FormDataType)
                                    //setSelectData(invoiceData.slice(0, 5).filter(item => item.id === e.target.value)[0])
                                    //}
                                // }
                                    >
                                    </CustomTextField>
                            </div>

                            <div className='flex flex-col gap-2'>
                                    <Typography className='font-medium' color='text.primary'>
                                        Imprimir Total de puntos
                                    </Typography>
                                    <CustomTextField 
                                    select
                                    className={classNames('min-is-[400px]', { 'is-1/2': isBelowSmScreen })}
                                    //value={selectData?.id || ''}
                                //</div> onChange={e => {
                                    // setFormData({} as FormDataType)
                                    //setSelectData(invoiceData.slice(0, 5).filter(item => item.id === e.target.value)[0])
                                    //}
                                // }
                                    >
                                    </CustomTextField>
                            </div>

                            <div className='flex flex-col gap-2'>
                                    <Typography className='font-medium' color='text.primary'>
                                        Cantidad de boletos a emitir
                                    </Typography>
                                    <CustomTextField 
                                    type='Number'
                                    className={classNames('min-is-[400px]', { 'is-1/2': isBelowSmScreen })}
                                    //value={selectData?.id || ''}
                                //</div> onChange={e => {
                                    // setFormData({} as FormDataType)
                                    //setSelectData(invoiceData.slice(0, 5).filter(item => item.id === e.target.value)[0])
                                    //}
                                // }
                                    >
                                    </CustomTextField>
                            </div>

                            <div className='flex flex-col gap-2'>
                                    <Typography className='font-medium' color='text.primary'>
                                        Fecha para limpiar puntos
                                    </Typography>
                                    <CustomTextField 
                                    type='date'
                                    className={classNames('min-is-[400px]', { 'is-1/2': isBelowSmScreen })}
                                    //value={selectData?.id || ''}
                                //</div> onChange={e => {
                                    // setFormData({} as FormDataType)
                                    //setSelectData(invoiceData.slice(0, 5).filter(item => item.id === e.target.value)[0])
                                    //}
                                // }
                                    >
                                    </CustomTextField>
                            </div>

                            <div className='flex flex-col gap-2'>
                                    <Typography className='font-medium' color='text.primary'>
                                        Redimir boletos por puntos
                                    </Typography>
                                    <CustomTextField 
                                    select
                                    className={classNames('min-is-[400px]', { 'is-1/2': isBelowSmScreen })}
                                    //value={selectData?.id || ''}
                                //</div> onChange={e => {
                                    // setFormData({} as FormDataType)
                                    //setSelectData(invoiceData.slice(0, 5).filter(item => item.id === e.target.value)[0])
                                    //}
                                // }
                                    >
                                    </CustomTextField>
                            </div>

                            <div className='flex flex-col gap-2'>
                                    <Typography className='font-medium' color='text.primary'>
                                        Dias para vencer puntos
                                    </Typography>
                                    <CustomTextField 
                                    type='Number'
                                    className={classNames('min-is-[400px]', { 'is-1/2': isBelowSmScreen })}
                                    //value={selectData?.id || ''}
                                //</div> onChange={e => {
                                    // setFormData({} as FormDataType)
                                    //setSelectData(invoiceData.slice(0, 5).filter(item => item.id === e.target.value)[0])
                                    //}
                                // }
                                    >
                                    </CustomTextField>
                            </div>

                            <div className='flex flex-col gap-2'>
                                    <Typography className='font-medium' color='text.primary'>
                                        Puntos para generar boletos
                                    </Typography>
                                    <CustomTextField 
                                    type='Number'
                                    className={classNames('min-is-[400px]', { 'is-1/2': isBelowSmScreen })}
                                    //value={selectData?.id || ''}
                                //</div> onChange={e => {
                                    // setFormData({} as FormDataType)
                                    //setSelectData(invoiceData.slice(0, 5).filter(item => item.id === e.target.value)[0])
                                    //}
                                // }
                                    >
                                    </CustomTextField>
                            </div>

                            <div className='flex flex-col gap-2'>
                                    <Typography className='font-medium' color='text.primary'>
                                        Imprimir boletos
                                    </Typography>
                                    <CustomTextField 
                                    select
                                    className={classNames('min-is-[400px]', { 'is-1/2': isBelowSmScreen })}
                                    //value={selectData?.id || ''}
                                //</div> onChange={e => {
                                    // setFormData({} as FormDataType)
                                    //setSelectData(invoiceData.slice(0, 5).filter(item => item.id === e.target.value)[0])
                                    //}
                                // }
                                    >
                                    </CustomTextField>
                            </div>

                            <div className='flex flex-col gap-2'>
                            <br/>
                            <Button
                            size='large'
                            variant='contained'
                            className={classNames('min-is-[850px]')}
                            >
                            Grabar
                            </Button>
                            </div>

                        </div>
                    </Grid>
            </CardContent>
        </Card>
    )
}

export default Page;
