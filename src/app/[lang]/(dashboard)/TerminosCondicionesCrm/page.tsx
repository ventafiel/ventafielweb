'use client'

import { Card, CardContent, Typography, Grid } from '@mui/material'

//import { fontWeight, styled } from '@mui/system'

// const CenteredCardContent = styled(CardContent)({
//     display: 'flex',
//     justifyContent: 'center',
//     alignItems: 'center',
//     marginLeft: '20px',
//     marginRight: '20px',
//     marginBottom: '40px',
//     marginTop: '1px'
// })

const TerminosCondicionesCrm = () => {

    //const userInfo = JSON.parse(localStorage.getItem("Values")!)

    //console.log("userInfo: ", userInfo)

    return (
        <div>
            <Card>
                <CardContent><hr /></CardContent>
                <Grid container spacing={6}>
                    <Grid item xs={12} sm={11} md={11} lg={11}>
                        <CardContent className='flex justify-between flex-col items-start md:items-center md:flex-row gap-4'>
                            <Typography variant='h1' fontSize={18} fontWeight='bold' className='font-medium' color='text.primary'>
                                <strong>TÉRMINOS Y CONDICIONES DE PRESTACIÓN DE SERVICIOS DE VENTA FREELANCER</strong>
                            </Typography>
                        </CardContent>
                    </Grid>
                </Grid>
                <CardContent>
                    <Typography variant='h3' fontSize={18} fontWeight='bold' className='font-medium' color='text.primary'>
                        <strong>Última actualización:</strong> 18/10/2024
                    </Typography>

                </CardContent>
                <CardContent>
                    <Typography fontSize={18} fontWeight='bold' className='font-medium' color='text.primary'>
                        Estos <strong>Términos y Condiciones</strong> regulan la relación contractual entre <strong>[Nombre de la Empresa]</strong> (en adelante, &quot;La Empresa&quot;)
                        y <strong>[Nombre del Vendedor]</strong> (en adelante, &quot;El Vendedor&quot;) para la prestación de <strong>servicios de ventas</strong> bajo la modalidad freelance. Al aceptar estos términos, El Vendedor se compromete a cumplir estrictamente con las obligaciones aquí establecidas.
                    </Typography>
                </CardContent>
                <ol>
                    <li>
                        <CardContent>
                            <Typography variant='h2' fontSize={18} fontWeight='bold' className='font-medium' color='text.primary'>
                                <strong>1. OBJETO DE LOS SERVICIOS</strong>
                            </Typography>
                        </CardContent>

                        <CardContent>
                            <Typography fontSize={18} fontWeight='bold' className='font-medium' color='text.primary'>
                                El Vendedor prestará <strong>servicios profesionales de ventas</strong> de forma <strong>independiente</strong> para La Empresa,
                                promocionando y vendiendo sus productos y servicios conforme a las políticas y directrices de La Empresa.
                                Esta relación no establece una subordinación laboral, y El Vendedor reconoce que no tendrá derecho a prestaciones laborales.

                            </Typography>
                        </CardContent>
                    </li>
                    <li>
                        <CardContent>
                            <Typography variant='h2' fontSize={18} fontWeight='bold' className='font-medium' color='text.primary'>
                                <strong>2. NATURALEZA DE LA RELACIÓN</strong>
                            </Typography>
                        </CardContent>

                        <CardContent>
                            <Typography fontSize={18} fontWeight='bold' className='font-medium' color='text.primary'>
                                El Vendedor es un <strong>proveedor independiente de servicios</strong>, sin derechos a vacaciones, prestaciones sociales,
                                ni beneficios laborales de ningún tipo.
                                La Empresa no es responsable de las obligaciones fiscales ni de la seguridad social del Vendedor,
                                siendo responsabilidad exclusiva de este último cumplir con dichas obligaciones conforme a las leyes de la República Dominicana.

                            </Typography>
                        </CardContent>
                    </li>
                    <li>
                        <CardContent>
                            <Typography variant='h2' fontSize={18} fontWeight='bold' className='font-medium' color='text.primary'>
                                <strong>3. ALCANCE DE LOS SERVICIOS</strong>
                            </Typography>
                        </CardContent>
                        <CardContent>
                            <Typography fontSize={18} fontWeight='bold' className='font-medium' color='text.primary'>
                                El Vendedor se compromete a:
                            </Typography>

                            <ul>

                                <Typography fontSize={18} fontWeight='bold' className='font-medium' color='text.primary'>
                                    <li>	Promover activamente y vender productos o servicios de La Empresa a potenciales clientes.</li><br />
                                    <li>	Cumplir con las metas de ventas establecidas por La Empresa.</li><br />
                                    <li>	Informar a La Empresa de manera inmediata sobre cualquier incidente que afecte la reputación o funcionamiento de las ventas.</li><br />
                                    <li>	Utilizar solo las herramientas y recursos autorizados por La Empresa.</li>
                                </Typography>

                            </ul>
                        </CardContent>
                    </li>
                    <li>
                        <CardContent>
                            <Typography variant='h2' fontSize={18} fontWeight='bold' className='font-medium' color='text.primary'>
                                <strong>3.1. Meta mínima de ventas</strong>
                            </Typography>
                        </CardContent>
                        <CardContent>
                            <Typography fontSize={18} fontWeight='bold' className='font-medium' color='text.primary'>
                                Para mantener su cuenta activa, El Vendedor deberá vender un mínimo de <strong>tres (3) aplicaciones</strong> al mes o,
                                en su defecto, un total de <strong>treinta y seis (36) aplicaciones</strong> al año.
                            </Typography>

                            <ul>

                                <Typography fontSize={18} fontWeight='bold' className='font-medium' color='text.primary'>
                                    <li>	<strong>Periodo de gracia:</strong> Los primeros <strong>tres (3) meses</strong> desde la firma del contrato
                                        se considerarán un período de gracia para que El Vendedor alcance la meta mínima de ventas.
                                        Durante este período, no se aplicará la cláusula de terminación por no alcanzar el mínimo de ventas.</li><br />
                                    <li>	Si El Vendedor no alcanza las metas mínimas después del período de gracia,
                                        La Empresa se reserva el derecho de <strong>dar por terminado el contrato de pleno derecho</strong> sin necesidad de previo aviso ni compensación alguna.</li><br />
                                    <li>	La evaluación de este requisito será realizada mensualmente por La Empresa.
                                        La falta de cumplimiento en cualquier mes después del período de gracia podrá ser considerada como incumplimiento del contrato y causará su terminación automática.</li><br />
                                    <li>	La Empresa se reserva el derecho de tomar en consideración situaciones excepcionales que justifiquen una menor producción de ventas,
                                        bajo criterios que serán definidos por La Empresa.</li>
                                </Typography>

                            </ul>
                            <Typography fontSize={18} fontWeight='bold' className='font-medium' color='text.primary'>
                                El Vendedor entiende que cualquier incumplimiento de las metas de ventas establecidas después del período de gracia será motivo de la <strong>terminación inmediata del contrato</strong> sin derecho a reclamo alguno.
                            </Typography>
                        </CardContent>
                    </li>
                    <li>
                        <CardContent>
                            <Typography variant='h2' fontSize={18} fontWeight='bold' className='font-medium' color='text.primary'>
                                <strong>4. HONORARIOS Y COMISIONES</strong>
                            </Typography>
                        </CardContent>
                        <CardContent>
                            <Typography fontSize={18} fontWeight='bold' className='font-medium' color='text.primary'>
                                El Vendedor recibirá una comisión escalonada basada en el número de aplicaciones vendidas durante cada mes:
                            </Typography>

                            <ul>

                                <Typography fontSize={18} fontWeight='bold' className='font-medium' color='text.primary'>
                                    <li>	<strong>De 1 a 4 aplicaciones:</strong> El Vendedor recibirá una comisión del <strong>15%</strong> sobre el valor neto de cada venta cerrada y pagada por el cliente.</li><br />
                                    <li>	<strong>De 5 a 9 aplicaciones:</strong> La comisión será del <strong>20%</strong> sobre el valor neto de cada venta.</li><br />

                                    <li>	<strong>10 o más aplicaciones:</strong> El Vendedor recibirá una comisión del <strong>25%</strong> sobre el valor neto de cada venta.</li>
                                </Typography>

                            </ul>
                            <Typography fontSize={18} fontWeight='bold' className='font-medium' color='text.primary'>
                                Además, El Vendedor recibirá una <strong>comisión de mantenimiento</strong> equivalente al <strong>5%</strong> de la facturación mensual
                                generada por los clientes que haya captado, basada en la cantidad de aplicaciones vendidas por dichos clientes, facturada cada mes.
                            </Typography>
                        </CardContent>
                    </li>
                    <li>
                        <CardContent>
                            <Typography variant='h2' fontSize={18} fontWeight='bold' className='font-medium' color='text.primary'>
                                <strong>4.1. Comisiones por supervisión</strong>
                            </Typography>
                        </CardContent>
                        <CardContent>
                            <Typography fontSize={18} fontWeight='bold' className='font-medium' color='text.primary'>
                                La Empresa se reserva el derecho de otorgar a algunos vendedores la posibilidad de <strong>reclutar y supervisar
                                    hasta cinco (5) vendedores</strong> adicionales.
                                En este caso, el Vendedor Supervisor recibirá:
                            </Typography>

                            <ul>

                                <Typography fontSize={18} fontWeight='bold' className='font-medium' color='text.primary'>
                                    <li>	Un <strong>4%</strong> de las ventas de aplicaciones realizadas por los vendedores que supervisa.</li><br />

                                    <li>	Un <strong>1%</strong> de la facturación mensual generada por usuarios de las aplicaciones de los clientes de los vendedores supervisados.</li>
                                </Typography>

                            </ul>

                        </CardContent>
                    </li>
                    <li>
                        <CardContent>
                            <Typography variant='h2' fontSize={18} fontWeight='bold' className='font-medium' color='text.primary'>
                                <strong>4.2. Retención por falta de factura con valor fiscal</strong>
                            </Typography>
                        </CardContent>
                        <CardContent>
                            <Typography fontSize={18} fontWeight='bold' className='font-medium' color='text.primary'>
                                En caso de que El Vendedor <strong>no presente una factura con valor fiscal</strong> válida
                                que cumpla con los requisitos de la Dirección General de Impuestos Internos (DGII) de la República Dominicana,
                                La Empresa retendrá un <strong>10% de la comisión</strong> como <strong>retención impuestos sobres la Renta; además del 18% de ITBIS.</strong>
                            </Typography>

                            <ul>

                                <Typography fontSize={18} fontWeight='bold' className='font-medium' color='text.primary'>
                                    <li>	La retención del 10% se aplicará únicamente si El Vendedor no entrega una factura con valor fiscal en el tiempo acordado.</li><br />
                                    <li>	Retención del 18% de ITBIS.</li><br />
                                    <li>	La retención se efectuará conforme a las leyes dominicanas que regulan los impuestos sobre servicios profesionales</li><br />
                                    <li>	Esta retención será remitida a la DGII, y La Empresa proporcionará a El Vendedor la documentación que acredite dicha retención en el momento correspondiente.</li>
                                </Typography>

                            </ul>
                            <Typography fontSize={18} fontWeight='bold' className='font-medium' color='text.primary'>
                                En caso de que El Vendedor presente la factura con valor fiscal dentro del plazo previamente establecido, no se aplicará la retención, y la comisión será pagada en su totalidad.
                            </Typography>
                        </CardContent>
                    </li>
                    <li>
                        <CardContent>
                            <Typography variant='h2' fontSize={18} fontWeight='bold' className='font-medium' color='text.primary'>
                                <strong>5. DURACIÓN Y TERMINACIÓN</strong>
                            </Typography>
                        </CardContent>
                        <CardContent>
                            <Typography fontSize={18} fontWeight='bold' className='font-medium' color='text.primary'>
                                Este contrato estará vigente por un período de <strong>[duración]</strong>, a partir de la fecha de aceptación por ambas partes. La Empresa podrá terminar unilateralmente el contrato sin previo aviso en caso de:
                            </Typography>

                            <ul>

                                <Typography fontSize={18} fontWeight='bold' className='font-medium' color='text.primary'>
                                    <li>	Incumplimiento grave por parte del Vendedor.</li><br />
                                    <li>	Violaciones a la confidencialidad.</li><br />
                                    <li>	Uso indebido de la tecnología o la información de La Empresa</li><br />
                                    <li>	Actos fraudulentos o cualquier comportamiento que dañe la reputación o los intereses de La Empresa.</li><br />
                                    <li>	<strong>No alcanzar las metas mínimas de ventas mensuales o anuales</strong> después del período de gracia.</li>
                                </Typography>

                            </ul>
                            <Typography fontSize={18} fontWeight='bold' className='font-medium' color='text.primary'>
                                En caso de terminación por incumplimiento, La Empresa no estará obligada a pagar comisiones por ventas que se encuentren pendientes.
                            </Typography>
                        </CardContent>
                    </li>
                    <li>
                        <CardContent>
                            <Typography variant='h2' fontSize={18} fontWeight='bold' className='font-medium' color='text.primary'>
                                <strong>6. CONFIDENCIALIDAD</strong>
                            </Typography>
                        </CardContent>
                        <CardContent>
                            <Typography fontSize={18} fontWeight='bold' className='font-medium' color='text.primary'>
                                El Vendedor se compromete a mantener en <strong>estricta confidencialidad</strong> toda la información relacionada con La Empresa,
                                sus productos, servicios, clientes, estrategias comerciales y
                                cualquier otro dato sensible al que tenga acceso durante la relación comercial.
                                Cualquier incumplimiento de esta obligación será considerado una violación grave
                                y dará lugar a la <strong>terminación inmediata del contrato</strong>, así como a posibles acciones legales.
                            </Typography>

                            <ul>

                                <Typography fontSize={18} fontWeight='bold' className='font-medium' color='text.primary'>

                                    <li>	El Vendedor <strong>no podrá compartir ni utilizar</strong> dicha información para ningún propósito ajeno a la prestación de los servicios acordados.</li>
                                </Typography>

                            </ul>

                        </CardContent>
                    </li>
                    <li>
                        <CardContent>
                            <Typography variant='h2' fontSize={18} fontWeight='bold' className='font-medium' color='text.primary'>
                                <strong>7. CLÁUSULA DE NO COMPETENCIA</strong>
                            </Typography>
                        </CardContent>
                        <CardContent>
                            <Typography fontSize={18} fontWeight='bold' className='font-medium' color='text.primary'>
                                El Vendedor se compromete a no competir directa o indirectamente con La Empresa durante un período de <strong>cinco (2) años</strong> contados a partir de la fecha de terminación del presente contrato, cualquiera sea la razón de dicha terminación.
                            </Typography>
                            <Typography fontSize={18} fontWeight='bold' className='font-medium' color='text.primary'>
                                <strong>Durante este período, El Vendedor se obliga a:</strong>
                            </Typography>

                            <ul>

                                <Typography fontSize={18} fontWeight='bold' className='font-medium' color='text.primary'>
                                    <li>	No prestar servicios a empresas competidoras de La Empresa que ofrezcan productos o servicios similares.</li><br />
                                    <li>	No desarrollar o participar en actividades comerciales que puedan entrar en competencia directa o indirecta con las operaciones de La Empresa.</li><br />
                                    <li>	No captar ni intentar captar clientes actuales o potenciales de La Empresa para cualquier negocio o proyecto personal o de terceros que compita con La Empresa.</li><br />

                                    <li>	No utilizar la información, estrategias, técnicas o cualquier conocimiento adquirido durante la relación comercial con La Empresa en beneficio propio o de un tercero en perjuicio de La Empresa.</li>
                                </Typography>

                            </ul>
                            <Typography fontSize={18} fontWeight='bold' className='font-medium' color='text.primary'>
                                El incumplimiento de esta cláusula dará lugar a las acciones legales pertinentes
                                y a la posibilidad de exigir una <strong>indemnización por daños y perjuicios</strong> ocasionados a La Empresa.
                            </Typography>
                        </CardContent>
                    </li>
                    <li>
                        <CardContent>
                            <Typography variant='h2' fontSize={18} fontWeight='bold' className='font-medium' color='text.primary'>
                                <strong>8. USO DE TECNOLOGÍAS Y SEGURIDAD INFORMÁTICA</strong>
                            </Typography>
                        </CardContent>
                        <CardContent>
                            <Typography fontSize={18} fontWeight='bold' className='font-medium' color='text.primary'>
                                El Vendedor <strong>debe garantizar la integridad</strong> de la tecnología utilizada para la prestación de servicios,
                                asegurando que los sistemas y dispositivos utilizados estén debidamente protegidos contra accesos no autorizados,
                                virus, malware u otras amenazas.
                            </Typography>
                            <Typography fontSize={18} fontWeight='bold' className='font-medium' color='text.primary'>
                                El Vendedor se compromete a:
                            </Typography>

                            <ul>

                                <Typography fontSize={18} fontWeight='bold' className='font-medium' color='text.primary'>
                                    <li>	<strong>Utilizar únicamente tecnología autorizada</strong> por La Empresa para las actividades de ventas.</li><br />
                                    <li>	Mantener actualizados los dispositivos y programas utilizados, garantizando que cumplen con los estándares de seguridad establecidos por La Empresa.</li><br />

                                    <li>	<strong>Abstenerse de usar software no autorizado, pirata o malicioso</strong> que pueda comprometer la seguridad informática de La Empresa</li>
                                </Typography>

                            </ul>
                            <Typography fontSize={18} fontWeight='bold' className='font-medium' color='text.primary'>
                                Cualquier violación a esta disposición será considerada un incumplimiento grave
                                y dará lugar a la <strong>terminación inmediata del contrato</strong> sin derecho a reclamación de comisiones pendientes.
                            </Typography>
                        </CardContent>
                    </li>
                    <li>
                        <CardContent>
                            <Typography variant='h2' fontSize={18} fontWeight='bold' className='font-medium' color='text.primary'>
                                <strong>9. LEY DE DELITOS Y CRÍMENES TECNOLÓGICOS</strong>
                            </Typography>
                        </CardContent>
                        <CardContent>
                            <Typography fontSize={18} fontWeight='bold' className='font-medium' color='text.primary'>
                                El Vendedor se compromete a <strong>cumplir rigurosamente</strong> con la <strong>Ley No. 53-07</strong> sobre Delitos
                                y Crímenes de Alta Tecnología de la República Dominicana.
                                Cualquier infracción será tratada como un delito grave y podrá dar lugar a acciones legales.
                            </Typography>
                            <Typography fontSize={18} fontWeight='bold' className='font-medium' color='text.primary'>
                                <strong>Bajo esta ley, el Vendedor se obliga a:</strong>
                            </Typography>

                            &emsp; <ol>

                                <Typography fontSize={18} fontWeight='bold' className='font-medium' color='text.primary'>
                                    &emsp; <li>	<strong>Acceso no autorizado:</strong> Queda prohibido acceder sin autorización a los sistemas, redes, bases de datos u otros recursos tecnológicos de La Empresa. Cualquier intento de acceso no autorizado será reportado inmediatamente a las autoridades competentes.</li><br />
                                    <li>	<strong>Manipulación indebida de datos:</strong> Cualquier alteración,
                                        eliminación, copia o distribución no autorizada de datos pertenecientes a La Empresa será considerada una <strong>violación grave</strong>,
                                        con consecuencias legales.</li><br />
                                    <li>	<strong>Fraude y delitos informáticos:</strong> La comisión de actos de suplantación de identidad,
                                        fraude electrónico, alteración de información financiera,
                                        o cualquier otro tipo de delito tecnológico estará sujeto a las sanciones más estrictas de la Ley No. 53-07,
                                        incluyendo <strong>multas y sanciones penales.</strong></li><br />

                                    <li>	<strong>Responsabilidad en caso de incumplimiento:</strong> En caso de que El Vendedor cometa algún delito tecnológico,
                                        La Empresa se reserva el derecho de exigir la <strong>indemnización completa por daños y perjuicios</strong> ocasionados,
                                        así como de proceder con las acciones legales pertinentes.</li>
                                </Typography>

                            </ol>

                        </CardContent>
                    </li>
                    <li>
                        <CardContent>
                            <Typography variant='h2' fontSize={18} fontWeight='bold' className='font-medium' color='text.primary'>
                                <strong>10. OTRAS DISPOSICIONES</strong>
                            </Typography>
                        </CardContent>
                        <CardContent>

                            <ul>

                                <Typography fontSize={18} fontWeight='bold' className='font-medium' color='text.primary'>
                                    <li>	<strong>Modificaciones:</strong> La Empresa se reserva el derecho de modificar estos Términos y Condiciones en cualquier momento, notificando al Vendedor sobre cualquier cambio. El Vendedor deberá aceptar las modificaciones para continuar prestando los servicios.</li><br />
                                    <li>	<strong>Ley Aplicable:</strong> Este contrato se regirá e interpretará de acuerdo con las leyes de la República Dominicana.</li><br />

                                    <li>	<strong>Resolución de Conflictos:</strong> Cualquier conflicto o controversia derivado de este contrato será resuelto por los tribunales competentes de la República Dominicana</li>
                                </Typography>

                            </ul>

                        </CardContent>
                    </li>

                </ol>
                <CardContent><hr /></CardContent>

            </Card>
        </div>
    )
}

export default TerminosCondicionesCrm
