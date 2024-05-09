'use client'
import React, { useEffect, useState } from 'react';
import { CardContent, Card, Grid, Typography, CardHeader, Button, MenuItem } from '@mui/material';
import TextField from '@/@core/components/mui/TextField';
import classNames from 'classnames';
import useMediaQuery from '@mui/material/useMediaQuery'
import type { Theme } from '@mui/material/styles';
import UseFidelizacionRequestApi from '@/hooks/UseFidelizacionRequestApi'
import { GetConfiguracionEmpresa } from '@/libs/FidelizacionApi/FidelizacionConfiguracionRequestApi'
import ButtonUpdateEmpresa from '@/components/utils/ButtonUpdateEmpresa';

const Page = () => {

    const datacompany = UseFidelizacionRequestApi(GetConfiguracionEmpresa,8);

    // const onclickHandler = (value) => {
    //     const [allowances, setAllowances] = useState([]);
    //     useEffect(()=> {
    //     value.empresaid = 8;
    //     setAllowances(UseFidelizacionRequestApi(UpdateEmpresaConfiguracion,value));
    //     console.log(allowances);
    //     })
    // }

    type AddGeneralsData =   
    {
        nombre?: String,
        monto_calcular_puntos?: Number,
        cantidad_punto_regalar?: Number,
        puntos_referimiento?: Number,
        puntos_valor?: Number,
        boletos_monto?: Number,
        imprimir_Total_puntos?: Boolean
        boletos_cantidad?: Number,
        fecha_limpiar_puntos?: String,
        redimir_boletos?: Boolean,
        dias_vencer_puntos?: Number,
        Generar_boletos_puntos?: Number,
        Imprime_boletos?: Boolean,
        empresaid: Number
    };

    type AddGeneralsDataProps = {
        data?: AddGeneralsData
      };

      const initialgenearlData: AddGeneralsDataProps['data'] = {
        nombre: datacompany.data.nombre,
        monto_calcular_puntos: datacompany.data.monto_calcular_puntos,
        cantidad_punto_regalar: datacompany.data.cantidad_punto_regalar,
        puntos_referimiento: datacompany.data.puntos_referimiento,
        puntos_valor: datacompany.data.puntos_valor,
        boletos_monto: datacompany.data.boletos_monto,
        imprimir_Total_puntos: datacompany.data.imprimir_Total_puntos,
        boletos_cantidad: datacompany.data.boletos_cantidad,
        fecha_limpiar_puntos: datacompany.data.fecha_limpiar_puntos,
        redimir_boletos: datacompany.data.redimir_boletos,
        dias_vencer_puntos: datacompany.data.dias_vencer_puntos,
        Generar_boletos_puntos: datacompany.data.Generar_boletos_puntos,
        Imprime_boletos:  datacompany.data.Imprime_boletos,
        empresaid: 0
      }
      
    const [value, setValue] =  React.useState<AddGeneralsData>(initialgenearlData);



    useEffect(()=> {
        setValue(datacompany.data);
    }, [datacompany.data]);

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
                                    <TextField  
                                    select
                                    className={classNames('min-is-[400px]', { 'is-1/2': isBelowSmScreen })}
                                    value={value?.nombre || ''}
                                    disabled
                                    >
                                    <MenuItem value={value.nombre} key={value.nombre}>
                                    {value.nombre}
                                    </MenuItem>
                                    </TextField>
                            </div>

                            <div className='flex flex-col gap-2'>
                                    <Typography className='font-medium' color='text.primary'>
                                        Monto para calcular puntos
                                    </Typography>
                                    <TextField 
                                    type='Number'
                                    className={classNames('min-is-[400px]', { 'is-1/2': isBelowSmScreen })}
                                    value={value?.monto_calcular_puntos || 0}
                                    name='monto_calcular_puntos'
                                    onChange={e => setValue({...value, monto_calcular_puntos: Number(e.target.value)})}
                                    >
                                    </TextField>
                            </div>

                            <div className='flex flex-col gap-2'>
                                    <Typography className='font-medium' color='text.primary'>
                                        Cantidad de puntos a regalar
                                    </Typography>
                                    <TextField 
                                    type='Number'
                                    className={classNames('min-is-[400px]', { 'is-1/2': isBelowSmScreen })}
                                    value={value.cantidad_punto_regalar}
                                    onChange={e => setValue({...value, cantidad_punto_regalar: Number(e.target.value)})}
                                    >
                                    </TextField>
                            </div>

                            <div className='flex flex-col gap-2'>
                                    <Typography className='font-medium' color='text.primary'>
                                        Puntos por referimiento
                                    </Typography>
                                    <TextField 
                                    type='Number'
                                    className={classNames('min-is-[400px]', { 'is-1/2': isBelowSmScreen })}
                                    value={value?.puntos_referimiento || 0}
                                    onChange={e => setValue({...value, puntos_referimiento:Number(e.target.value)})}
                                    >
                                    </TextField>
                            </div>

                            <div className='flex flex-col gap-2'>
                                    <Typography className='font-medium' color='text.primary'>
                                        Valor de cada punto
                                    </Typography>
                                    <TextField 
                                    type='Number'
                                    className={classNames('min-is-[400px]', { 'is-1/2': isBelowSmScreen })}
                                    value={value?.puntos_valor || 0}
                                    onChange={e => setValue({...value, puntos_referimiento: Number(e.target.value)})}
                                    >
                                    </TextField>
                            </div>

                            <div className='flex flex-col gap-2'>
                                    <Typography className='font-medium' color='text.primary'>
                                        Monto para emitir boletos
                                    </Typography>
                                    <TextField 
                                    type='Number'
                                    className={classNames('min-is-[400px]', { 'is-1/2': isBelowSmScreen })}
                                    value={value.boletos_monto}
                                    onChange={e => setValue({...value, boletos_monto: Number(e.target.value)})}
                                    >
                                    </TextField>
                            </div>

                            <div className='flex flex-col gap-2'>
                                    <Typography className='font-medium' color='text.primary'>
                                        Imprimir Total de puntos
                                    </Typography>
                                    <TextField 
                                    select
                                    className={classNames('min-is-[400px]', { 'is-1/2': isBelowSmScreen })}
                                    value={value?.imprimir_Total_puntos == true ? 'Si' : 'No' || ''}
                                    onChange={e => setValue({...value, imprimir_Total_puntos: e.target.value == 'Si' ? true : false})}
                                    >
                                    <MenuItem value={value.imprimir_Total_puntos == true ? 'Si' : 'Si'} key={value.imprimir_Total_puntos}>
                                    {value.imprimir_Total_puntos == true ? 'Si' : 'Si'}
                                    </MenuItem>
                                    <MenuItem value={value.imprimir_Total_puntos == true ? 'No' : 'No'} key={value.imprimir_Total_puntos}>
                                    {value.imprimir_Total_puntos == true ? 'No' : 'No'}
                                    </MenuItem>
                                    </TextField>
                            </div>

                            <div className='flex flex-col gap-2'>
                                    <Typography className='font-medium' color='text.primary'>
                                        Cantidad de boletos a emitir
                                    </Typography>
                                    <TextField 
                                    type='Number'
                                    className={classNames('min-is-[400px]', { 'is-1/2': isBelowSmScreen })}
                                    value={value.boletos_cantidad}
                                    onChange={e => setValue({...value, boletos_cantidad: Number(e.target.value)})}
                                    >
                                    </TextField>
                            </div>

                            <div className='flex flex-col gap-2'>
                                    <Typography className='font-medium' color='text.primary'>
                                        Fecha para limpiar puntos
                                    </Typography>
                                    <TextField 
                                    type='date'
                                    className={classNames('min-is-[400px]', { 'is-1/2': isBelowSmScreen })}
                                    value={value?.fecha_limpiar_puntos || ''}
                                    onChange={e => setValue({...value, fecha_limpiar_puntos: e.target.value})}
                                    >
                                    </TextField>
                            </div>

                            <div className='flex flex-col gap-2'>
                                    <Typography className='font-medium' color='text.primary'>
                                        Redimir boletos por puntos
                                    </Typography>
                                    <TextField 
                                    select
                                    className={classNames('min-is-[400px]', { 'is-1/2': isBelowSmScreen })}
                                    value={value?.redimir_boletos == true ? 'Si' : 'No' || ''}
                                    onChange={e => setValue({...value, redimir_boletos: e.target.value == 'Si' ? true : false})}
                                    >
                                    <MenuItem value={value.redimir_boletos == true ? 'Si' : 'Si'} key={value.redimir_boletos}>
                                    {value.redimir_boletos == true ? 'Si' : 'Si'}
                                    </MenuItem>
                                    <MenuItem value={value.redimir_boletos == true ? 'No' : 'No'} key={value.redimir_boletos}>
                                    {value.redimir_boletos == true ? 'No' : 'No'}
                                    </MenuItem>
                                    </TextField>
                            </div>

                            <div className='flex flex-col gap-2'>
                                    <Typography className='font-medium' color='text.primary'>
                                        Dias para vencer puntos
                                    </Typography>
                                    <TextField 
                                    type='Number'
                                    className={classNames('min-is-[400px]', { 'is-1/2': isBelowSmScreen })}
                                    value={value?.dias_vencer_puntos || 0}
                                    onChange={e => setValue({...value, dias_vencer_puntos: Number(e.target.value)})}
                                    >
                                    </TextField>
                            </div>

                            <div className='flex flex-col gap-2'>
                                    <Typography className='font-medium' color='text.primary'>
                                        Puntos para generar boletos
                                    </Typography>
                                    <TextField 
                                    type='Number'
                                    className={classNames('min-is-[400px]', { 'is-1/2': isBelowSmScreen })}
                                    value={value?.Generar_boletos_puntos || 0}
                                    onChange={e => setValue({...value, Generar_boletos_puntos: Number(e.target.value)})}
                                    >
                                    </TextField>
                            </div>

                            <div className='flex flex-col gap-2'>
                                    <Typography className='font-medium' color='text.primary'>
                                        Imprimir boletos
                                    </Typography>
                                    <TextField 
                                    select
                                    className={classNames('min-is-[400px]', { 'is-1/2': isBelowSmScreen })}
                                    value={value?.imprime_boletos == true ? 'Si' : 'No' || ''}
                                    onChange={e => setValue({...value, imprime_boletos: e.target.value == 'Si' ? true : false})}
                                    >
                                    <MenuItem value={value.imprime_boletos == true ? 'Si' : 'Si'} key={value.imprime_boletos}>
                                    {value.imprime_boletos == true ? 'Si' : 'Si'}
                                    </MenuItem>
                                    <MenuItem value={value.imprime_boletos == true ? 'No' : 'No'} key={value.imprime_boletos}>
                                    {value.imprime_boletos == true ? 'No' : 'No'}
                                    </MenuItem>
                                    </TextField>
                            </div>

                            <div className='flex flex-col gap-2'>
                            <br/>
                            <ButtonUpdateEmpresa data={value}/>
                            </div>
                        </div>
                    </Grid>
            </CardContent>
        </Card>
    )
}

export default Page;
