'use client'
import ButtonUpdateSorteo from "@/components/Comprobantes/ButtonUpdateSorteo";
import UseFidelizacionHook from "@/hooks/UseFidelizacionRequestApi";
import AppReactDatepicker from "@/libs/styles/AppReactDatepicker";
import { Card, CardContent, Grid, MenuItem, TextField, Typography, useMediaQuery } from "@mui/material";
import {GetParametrosInfo} from "@/libs/Sorteo/ParametrosRequest"
import type { Theme } from '@mui/material/styles'
import classNames from "classnames";
import { useEffect, useState } from "react";

type ParametrosType = {
    empresaid?: number;
    fecha_limite_sorteo_boletos?: Date;
    fecha_limite_sorteo_instantaneo?: Date;
    monto_minimo_instantaneo?: number;
    secuencia_premio_actual?: number;
    secuencia_premio_instantaneo?: number;
    sorteo_imprime_boletos?: boolean;
    sorteo_mensaje_ganador1?: string;
    sorteo_mensaje_ganador2?: string;
    sorteo_mensaje_ganador3?: string;
    sorteo_mensaje_ganador4?: string;
    sorteo_mensaje_ganador5?: string;
    sorteo_mensaje_perdedor1?: string;
    sorteo_mensaje_perdedor2?: string;
    sorteo_mensaje_perdedor3?: string;
    sorteo_mensaje_perdedor4?: string;
    sorteo_mensaje_perdedor5?: string;
  };

export default function Parametros() {
    const valor = JSON.parse(localStorage.getItem('Values')!)
    const DataRequest = UseFidelizacionHook(GetParametrosInfo, valor.empresaId)

    const [data] = useState({
            empresaid: 0,
            fecha_limite_sorteo_boletos: new Date(),
            fecha_limite_sorteo_instantaneo: new Date(),
            monto_minimo_instantaneo: 0,
            secuencia_premio_actual: 0,
            secuencia_premio_instantaneo: 0,
            sorteo_imprime_boletos: true,
            sorteo_mensaje_ganador1: '',
            sorteo_mensaje_ganador2: '',
            sorteo_mensaje_ganador3: '',
            sorteo_mensaje_ganador4: '',
            sorteo_mensaje_ganador5: '',
            sorteo_mensaje_perdedor1: '',
            sorteo_mensaje_perdedor2: '',
            sorteo_mensaje_perdedor3: '',
            sorteo_mensaje_perdedor4: '',
            sorteo_mensaje_perdedor5: '',
      })

      type AddGeneralsDataProps = {
        data?:ParametrosType
      }
    
      const initialgenearlData: AddGeneralsDataProps['data'] = {
        empresaid: data.empresaid,
        fecha_limite_sorteo_boletos: data.fecha_limite_sorteo_boletos,
        fecha_limite_sorteo_instantaneo: data.fecha_limite_sorteo_instantaneo,
        monto_minimo_instantaneo: data.monto_minimo_instantaneo,
        secuencia_premio_actual: data.secuencia_premio_actual,
        secuencia_premio_instantaneo: data.secuencia_premio_instantaneo,
        sorteo_imprime_boletos: data.sorteo_imprime_boletos,
        sorteo_mensaje_ganador1: data.sorteo_mensaje_ganador1,
        sorteo_mensaje_ganador2: data.sorteo_mensaje_ganador2,
        sorteo_mensaje_ganador3: data.sorteo_mensaje_ganador3,
        sorteo_mensaje_ganador4: data.sorteo_mensaje_ganador4,
        sorteo_mensaje_ganador5: data.sorteo_mensaje_ganador5,
        sorteo_mensaje_perdedor1: data.sorteo_mensaje_perdedor1,
        sorteo_mensaje_perdedor2: data.sorteo_mensaje_perdedor2,
        sorteo_mensaje_perdedor3: data.sorteo_mensaje_perdedor3,
        sorteo_mensaje_perdedor4: data.sorteo_mensaje_perdedor4,
        sorteo_mensaje_perdedor5: data.sorteo_mensaje_perdedor5,
      }

    const [value, setValue] = useState<ParametrosType>(initialgenearlData)
    const [dateCreate, setDateCreate] = useState<Date | null | undefined>(null)
    const isBelowSmScreen = useMediaQuery((theme: Theme) => theme.breakpoints.down('sm'))

    useEffect(()=> {
        if (DataRequest.data && typeof DataRequest.data === 'object') {
            setValue(x => ({ ...x, ...DataRequest.data[0] as ParametrosType }))
        }
    }, [DataRequest.data])


    return (
        <Card>
            <CardContent className='sm:!p-12'>
                <Grid>
                    <h1 style={{color:'orangered'}}>Parámetros de Sorteo</h1>
                </Grid>
                <br/>
                <Grid item xs={12}>
                <div className='flex justify-between flex-col gap-4 flex-wrap sm:flex-row'>
                    <div className='flex flex-col gap-2'>
                        <Typography className='font-medium' color='text.primary'>
                            Compañia
                        </Typography>
                        <TextField
                            select
                            className={classNames('min-is-[400px]', { 'is-1/2': isBelowSmScreen })}
                            value={valor.empresaName || ''}
                            disabled>
                            <MenuItem value={valor.empresaName} key={valor.empresaName}>
                                    {valor.empresaName}
                            </MenuItem>
                        </TextField>
                    </div>
                    <div className="flex flex-col gap-2">
                        <Typography className='font-medium' color='text.primary'>
                            Sec. premios instantaneos:
                            </Typography>
                            <TextField
                            type='Number'
                            className={classNames('min-is-[400px]', { 'is-1/2': isBelowSmScreen })}
                            value={value.secuencia_premio_instantaneo}
                            name='monto_calcular_puntos'
                            onChange={e => setValue({ ...value, secuencia_premio_instantaneo: Number(e.target.value) })}
                        />
                    </div>
                    <div className="flex flex-col gap-2">
                        <Typography className='font-medium' color='text.primary'>
                        Secuencia instantanea actual:
                            </Typography>
                            <TextField
                            type='Number'
                            className={classNames('min-is-[400px]', { 'is-1/2': isBelowSmScreen })}
                            value={value.secuencia_premio_actual}
                            name='monto_calcular_puntos'
                            onChange={e => setValue({ ...value, secuencia_premio_actual: Number(e.target.value) })}
                        />
                    </div>
                    <div className="flex flex-col gap-2">
                        <Typography className='font-medium' color='text.primary'>
                        Límite sorteo instantaneo:
                            </Typography>
                            <AppReactDatepicker
                            boxProps={{ className: 'is-full' }}
                            selected={value.fecha_limite_sorteo_instantaneo}
                            placeholderText='YYYY-MM-DD'
                            dateFormat={'yyyy-MM-dd'}
                            onChange={(date: Date) => setValue({...value, fecha_limite_sorteo_instantaneo: date})}
                            customInput={<TextField  className={classNames('min-is-[400px]', { 'is-1/2': isBelowSmScreen })}/>}
                            />
                    </div>
                    <div className="flex flex-col gap-2">
                        <Typography className='font-medium' color='text.primary'>
                        Fecha límite generar boletos:
                            </Typography>
                            <AppReactDatepicker
                            boxProps={{ className: 'is-full' }}
                            selected={value.fecha_limite_sorteo_boletos}
                            placeholderText='YYYY-MM-DD'
                            dateFormat={'yyyy-MM-dd'}
                            onChange={(date: Date) => setValue({...value, fecha_limite_sorteo_boletos: date})}
                            customInput={<TextField  className={classNames('min-is-[400px]', { 'is-1/2': isBelowSmScreen })}/>}
                            />
                    </div>
                    <div className="flex flex-col gap-2">
                        <Typography className='font-medium' color='text.primary'>
                        Monto mínimo generar premio:
                            </Typography>
                            <TextField
                            type='Number'
                            className={classNames('min-is-[400px]', { 'is-1/2': isBelowSmScreen })}
                            value={value.monto_minimo_instantaneo}
                            name='monto_calcular_puntos'
                            onChange={e => setValue({ ...value, monto_minimo_instantaneo: Number(e.target.value) })}
                        />
                    </div>
                    <div className="flex flex-col gap-2">
                        <Typography className='font-medium' color='text.primary'>
                        Linea de Mensaje 1:
                            </Typography>
                            <TextField
                            type='Text'
                            className={classNames('min-is-[400px]', { 'is-1/2': isBelowSmScreen })}
                            value={''||''}
                            name='monto_calcular_puntos'
                            //onChange={e => setValue({ ...value, monto_calcular_puntos: Number(e.target.value) })}
                        />
                    </div>
                    <div className="flex flex-col gap-2">
                        <Typography className='font-medium' color='text.primary'>
                        Linea de Mensaje 2:
                            </Typography>
                            <TextField
                            type='Text'
                            className={classNames('min-is-[400px]', { 'is-1/2': isBelowSmScreen })}
                            value={''||''}
                            name='monto_calcular_puntos'
                        //onChange={e => setValue({ ...value, monto_calcular_puntos: Number(e.target.value) })}
                        />
                    </div>
                    <div className="flex flex-col gap-2">
                        <Typography className='font-medium' color='text.primary'>
                        Linea de Mensaje 3:
                            </Typography>
                            <TextField
                            type='Text'
                            className={classNames('min-is-[400px]', { 'is-1/2': isBelowSmScreen })}
                            value={''||''}
                            name='monto_calcular_puntos'
                        //onChange={e => setValue({ ...value, monto_calcular_puntos: Number(e.target.value) })}
                        />
                    </div>
                    <div className="flex flex-col gap-2">
                        <Typography className='font-medium' color='text.primary'>
                        Linea de Mensaje 4:
                            </Typography>
                            <TextField
                            type='Text'
                            className={classNames('min-is-[400px]', { 'is-1/2': isBelowSmScreen })}
                            value={''||''}
                            name='monto_calcular_puntos'
                        //onChange={e => setValue({ ...value, monto_calcular_puntos: Number(e.target.value) })}
                        />
                    </div>
                    <div className="flex flex-col gap-2">
                        <Typography className='font-medium' color='text.primary'>
                        Linea de Mensaje 5:
                            </Typography>
                            <TextField
                            type='Text'
                            className={classNames('min-is-[400px]', { 'is-1/2': isBelowSmScreen })}
                            value={''||''}
                            name='monto_calcular_puntos'
                        //onChange={e => setValue({ ...value, monto_calcular_puntos: Number(e.target.value) })}
                        />
                    </div>
                    <div className="flex flex-col gap-2">
                        <Typography className='font-medium' color='text.primary'>
                        Linea Ganador 1:
                            </Typography>
                            <TextField
                            type='Text'
                            className={classNames('min-is-[400px]', { 'is-1/2': isBelowSmScreen })}
                            value={value.sorteo_mensaje_ganador1 ||''}
                            name='sorteo_mensaje_ganador1'
                           onChange={e => setValue({ ...value, sorteo_mensaje_ganador1: e.target.value })}
                        />
                    </div>
                    <div className="flex flex-col gap-2">
                        <Typography className='font-medium' color='text.primary'>
                        Linea Ganador 2:
                            </Typography>
                            <TextField
                            type='Text'
                            className={classNames('min-is-[400px]', { 'is-1/2': isBelowSmScreen })}
                            value={value.sorteo_mensaje_ganador2||''}
                            name='sorteo_mensaje_ganador2'
                        onChange={e => setValue({ ...value, sorteo_mensaje_ganador2: e.target.value})}
                        />
                    </div>
                    <div className="flex flex-col gap-2">
                        <Typography className='font-medium' color='text.primary'>
                        Linea Ganador 3:
                            </Typography>
                            <TextField
                            type='Text'
                            className={classNames('min-is-[400px]', { 'is-1/2': isBelowSmScreen })}
                            value={value.sorteo_mensaje_ganador3 ||''}
                            name='sorteo_mensaje_ganador3'
                        onChange={e => setValue({ ...value, sorteo_mensaje_ganador3: e.target.value })}
                        />
                    </div>
                    <div className="flex flex-col gap-2">
                        <Typography className='font-medium' color='text.primary'>
                        Linea Ganador 4:
                            </Typography>
                            <TextField
                            type='Text'
                            className={classNames('min-is-[400px]', { 'is-1/2': isBelowSmScreen })}
                            value={value.sorteo_mensaje_ganador4||''}
                            name='sorteo_mensaje_ganador4'
                            onChange={e => setValue({ ...value, sorteo_mensaje_ganador4: e.target.value })}
                        />
                    </div>
                    <div className="flex flex-col gap-2">
                        <Typography className='font-medium' color='text.primary'>
                        Linea Ganador 5:
                            </Typography>
                            <TextField
                            type='Text'
                            className={classNames('min-is-[400px]', { 'is-1/2': isBelowSmScreen })}
                            value={value.sorteo_mensaje_ganador5||''}
                            name='sorteo_mensaje_ganador4'
                            onChange={e => setValue({ ...value, sorteo_mensaje_ganador5: e.target.value })}
                        />
                    </div>
                    <div className="flex flex-col gap-2">
                        <Typography className='font-medium' color='text.primary'>
                        Linea Perdedor 1:
                            </Typography>
                            <TextField
                            type='Text'
                            className={classNames('min-is-[400px]', { 'is-1/2': isBelowSmScreen })}
                            value={value.sorteo_mensaje_perdedor1||''}
                            name='sorteo_mensaje_perdedor1'
                        onChange={e => setValue({ ...value, sorteo_mensaje_perdedor1: e.target.value })}
                        />
                    </div>
                    <div className="flex flex-col gap-2">
                        <Typography className='font-medium' color='text.primary'>
                        Linea Perdedor 2:
                            </Typography>
                            <TextField
                            type='Text'
                            className={classNames('min-is-[400px]', { 'is-1/2': isBelowSmScreen })}
                            value={value.sorteo_mensaje_perdedor2||''}
                            name='sorteo_mensaje_perdedor2'
                            onChange={e => setValue({ ...value, sorteo_mensaje_perdedor2: e.target.value })}
                        />
                    </div>
                    <div className="flex flex-col gap-2">
                        <Typography className='font-medium' color='text.primary'>
                        Linea Perdedor 3:
                            </Typography>
                            <TextField
                            type='Text'
                            className={classNames('min-is-[400px]', { 'is-1/2': isBelowSmScreen })}
                            value={value.sorteo_mensaje_perdedor3||''}
                            name='sorteo_mensaje_perdedor3'
                            onChange={e => setValue({ ...value, sorteo_mensaje_perdedor3: e.target.value })}
                        />
                    </div>
                    <div className="flex flex-col gap-2">
                        <Typography className='font-medium' color='text.primary'>
                        Linea Perdedor 4:
                            </Typography>
                            <TextField
                            type='Text'
                            className={classNames('min-is-[400px]', { 'is-1/2': isBelowSmScreen })}
                            value={value.sorteo_mensaje_perdedor4||''}
                            name='sorteo_mensaje_perdedor4'
                            onChange={e => setValue({ ...value, sorteo_mensaje_perdedor4: e.target.value })}
                        />
                    </div>
                    <div className="flex flex-col gap-2">
                        <Typography className='font-medium' color='text.primary'>
                        Linea Perdedor 5:
                            </Typography>
                            <TextField
                            type='Text'
                            className={classNames('min-is-[400px]', { 'is-1/2': isBelowSmScreen })}
                            value={value.sorteo_mensaje_perdedor5||''}
                            name='sorteo_mensaje_perdedor5'
                            onChange={e => setValue({ ...value, sorteo_mensaje_perdedor5: e.target.value })}
                        />
                    </div>
                    <div className='flex flex-col gap-2'>
              <Typography className='font-medium' color='text.primary'>
              Imprimir los boletos: 
              </Typography>
              <TextField
                select
                className={classNames('min-is-[400px]', { 'is-1/2': isBelowSmScreen })}
                value={value.sorteo_imprime_boletos == true ? 'Si' : 'No' || ''}
                onChange={e => setValue({ ...value, sorteo_imprime_boletos: e.target.value == 'Si' ? true : false })}
              >
                <MenuItem
                  value={value.sorteo_imprime_boletos == true ? 'Si' : 'Si'}
                  key={String(value.sorteo_imprime_boletos)}
                >
                  {value.sorteo_imprime_boletos == true ? 'Si' : 'Si'}
                </MenuItem>
                <MenuItem
                  value={value.sorteo_imprime_boletos == true ? 'No' : 'No'}
                  key={String(value.sorteo_imprime_boletos)}
                >
                  {value.sorteo_imprime_boletos == true ? 'No' : 'No'}
                </MenuItem>
              </TextField>
            </div>
            <div className='flex flex-col gap-2'>
              <br />
              <ButtonUpdateSorteo data={value != null ? value : []} />
            </div>
                </div>
                </Grid>
            </CardContent>
        </Card>
    )
}
