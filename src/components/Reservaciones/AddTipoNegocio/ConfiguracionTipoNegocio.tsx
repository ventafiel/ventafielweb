'use client'
import { InsertTipoNegocio } from "@/libs/ReservacionesApi/ReservacionesRequest"
import {  Button, Card, CardContent, CardHeader, Grid, MenuItem, Typography } from "@mui/material"
import { useState } from "react"
import swal from 'sweetalert2'
import { useParams } from 'next/navigation'
import { TraduccionPages } from '@/utils/TraduccionPages'


type Style = {
    color: any,
    border: any
}

type TipoNegocio = {
    negocio: number
    empresaid: number
}

const ConfiguracionTipoNegocio = () => {

    const params = useParams()
    const t = TraduccionPages(params)?.Reseervaciones?.ConfiguracionTipoNegocio
    const swalText = TraduccionPages(params)?.Reseervaciones?.Swal

    const userInfo = JSON.parse(localStorage.getItem("Values")!)

    const listado: Record<'Negocio1' | 'Negocio2' | 'Negocio3', string[]> = {
        Negocio1: [
            "Restaurantes",
            "Bares",
            "Discotecas",
            "Cafeterias",
            "Bodegas",
            "Clubes"
        ],
        Negocio2: [
            "Entrenadores Profesionales",
            "Nutricionistas",
            "Psicólogos Privados",
            "Asesores Financieros",
            "Tutorías Académicas",
            "Cosmetólogos"
        ],
        Negocio3: [
            "Consultorios Médicos",
            "Salones de Belleza",
            "Barberías",
            "Servicios de consultoría",
            "Despachos de abogados",
            "Clínicas dentales"
        ]
    }

    const alertComponent = () => {
        swal.fire({
            title: swalText?.confirmacion ?? "Confirmacion",
            text: "Estas seguro de elegir este Tipo de Negocio?",
            showCancelButton: true,
            showConfirmButton: true,
            confirmButtonText: "si, estoy seguro",
            icon: "warning",
            preConfirm: () => {
                InsertTipoNegocio(TypeBusiness).then(() => {
                        swal.fire({
                            icon: "success",
                            text: swalText?.tipoNegocioSeleccionado ?? "Tipo de Negocio Seleccionado con éxito",
                            preConfirm: () => {
                                location.reload()
                            }
                        })
                    }
                )

            }
        })
    }

    const initalData: Style = {
        color : "tonal",
        border: "",
    }


    const initalDataBusiness: TipoNegocio = {
        negocio : 0,
        empresaid: userInfo.empresaId,
    }

    const [TypeBusiness, SetTypeBusiness] = useState<TipoNegocio>(initalDataBusiness)
    const [btn1, setbtn1] = useState<Style>(initalData)
    const [btn2, setbtn2] = useState<Style>(initalData)
    const [btn3, setbtn3] = useState<Style>(initalData)

    const handlerOnclick = (btn:number) => {
        switch(btn){
            case 0:
                SetTypeBusiness({...TypeBusiness, negocio: 0})
                setbtn1({...btn1, color: "contained", border: "solid 0.8px #436CFF"})
                setbtn2({...btn1, color: "tonal", border: ""})
                setbtn3({...btn1, color: "tonal", border: ""})
                break
            case 1:
                SetTypeBusiness({...TypeBusiness, negocio: 1})
                setbtn1({...btn1, color: "tonal", border: ""})
                setbtn2({...btn1, color: "contained", border: "solid 0.8px #436CFF"})
                setbtn3({...btn1, color: "tonal", border: ""})
                break
            case 2:
                SetTypeBusiness({...TypeBusiness, negocio: 2})
                setbtn1({...btn1, color: "tonal", border: ""})
                setbtn2({...btn1, color: "tonal", border: ""})
                setbtn3({...btn1, color: "contained", border: "solid 0.8px #436CFF"})
                break


            }

         alertComponent()

    }


    return (
        <div>
            <Grid container spacing={{xs: 2, md:3}} alignItems={'center'}>
                <Grid item xs={2} sm={4} md={4} >
                <Card style={{border: btn1.border}}>
                    <CardHeader title={t?.restaurante?.titulo ?? 'Restaurante'} conten={"contained"} color="background: var(--Main-Color-myPrimaryColor, #436CFF);" />
                    <CardContent>
                        <Typography variant="inherit">
                                                {(t?.restaurante?.descripcion ?? [
                          "Facilita la gestión eficiente de reservaciones de  ",
                          "mesas y horarios, optimizando la experiencia del",
                          "cliente y la operación del negocio."
                                                ]).map((line: string) => <p key={line}>{line}</p>)}
                        </Typography>
                        <br/>
                        <Typography>
                            {t?.restaurante?.idealPara ?? 'Ideal para:'}
                        </Typography>
                        <br/>
                       {
                        (t?.restaurante?.lista ?? listado.Negocio1)?.map((x: string) =>
                             <MenuItem key={x} value={x}>
                         <div className='flex items-center gap-4' style={{padding: '5px'}}>
                            <i className="tabler-check" content="tonal" color='secondary'
                            style={{borderRadius: '30px', backgroundColor: 'black', width: '16px', height:'16px'}}/>
                            <Typography>
                                {x}
                            </Typography>
                         </div>
                            </MenuItem>
                        )
                       }
                       <br/>
                       <div>
                        <Button
                        variant={btn1.color}
                        onClick={ () =>  handlerOnclick(0)} fullWidth>
                        {t?.seleccionar ?? 'Seleccionar'}
                        </Button>
                       </div>
                    </CardContent>
                </Card>
                </Grid>
                <Grid item xs={2} sm={4} md={4}>
                <Card style={{border: btn2.border}}>
                    <CardHeader title={t?.serviciosProfesionales?.titulo ?? 'Servicios Profesionales'} conten color="background: var(--Main-Color-myPrimaryColor, #436CFF);" />
                    <CardContent>
                        <Typography variant="inherit">
                        {(t?.serviciosProfesionales?.descripcion ?? [
                          "Facilita la agenda de profesionales individuales,",
                          "permitiendo la reserva eficiente de citas y ",
                          "servicios personalizados."
                        ]).map((line: string) => <p key={line}>{line}</p>)}
                        </Typography>
                        <br/>
                        <Typography>
                            {t?.serviciosProfesionales?.idealPara ?? 'Ideal para:'}
                        </Typography>
                        <br/>
                       {
                        (t?.serviciosProfesionales?.lista ?? listado.Negocio2).map((x: string) =>
                             <MenuItem key={x} value={x}>
                         <div className='flex items-center gap-4' style={{padding: '5px'}}>
                            <i className="tabler-check" content="tonal" color='secondary'
                            style={{borderRadius: '30px', backgroundColor: 'black', width: '16px', height:'16px'}}/>
                            <Typography>
                                {x}
                            </Typography>
                         </div>
                            </MenuItem>
                        )
                       }
                       <br/>
                       <div>
                        <Button variant={btn2.color} onClick={()=> handlerOnclick(1)} fullWidth>
                        {t?.seleccionar ?? 'Seleccionar'}
                        </Button>
                       </div>
                    </CardContent>
                </Card>
                </Grid>
                <Grid item xs={2} sm={4} md={4}>
                <Card style={{border: btn3.border}}>
                    <CardHeader
                    title={t?.empresaServicios?.titulo ?? 'Empresa de Servicios'}
                    />
                    <CardContent>
                        <Typography variant="inherit">
                       {(t?.empresaServicios?.descripcion ?? [
                         "Optimiza la programación de citas y servicios ",
                         "profesionales, facilitando la gestión eficiente del ",
                         "tiempo y mejorando la experiencia del cliente."
                       ]).map((line: string) => <p key={line}>{line}</p>)}

                        </Typography>
                        <br/>
                        <Typography>
                            {t?.empresaServicios?.idealPara ?? 'Ideal para:'}
                        </Typography>
                        <br/>
                       {
                        (t?.empresaServicios?.lista ?? listado.Negocio3).map((x: string) =>
                            <MenuItem key={x} value={x}>
                         <div className='flex items-center gap-4' style={{padding: '5px'}}>
                            <i className="tabler-check" content="tonal" color='secondary'
                            style={{borderRadius: '30px', backgroundColor: 'black', width: '16px', height:'16px'}}/>

                            <Typography>
                                {x}
                            </Typography>
                         </div>
                            </MenuItem>
                        )
                       }
                       <br/>
                       <div>
                        <Button variant={btn3.color ?? "tonal"} onClick={()=> handlerOnclick(2)} fullWidth>
                                {t?.seleccionar ?? 'Seleccionar'}
                        </Button>
                       </div>
                    </CardContent>
                </Card>
                </Grid>
            </Grid>
        </div>
    )
 }

 export default ConfiguracionTipoNegocio
