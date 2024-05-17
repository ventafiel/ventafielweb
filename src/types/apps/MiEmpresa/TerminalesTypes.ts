export type TipoTerminal = {
    terminalid: number;
    rnc?: string;
    terminal?: string;
    Serie_Walk?: string;
    modelo?: string;
    status?: string;
    asignacion?: boolean;
    direccion1?: string;
    direccion2?: string;
    direccion3?: string;
    nombre?: string;
    realiza_sorteos?: number;
    latitud?: string;
    longitud?: string;
    zona?: string;
    grupo?: string;
    sucursal?: string;
    pais?: string;
    estado?: string;
    ciudad?: string;
};

export type  TerminalCards = {
    countServiciosActivos?: number ,
    terminalesActivas?: number,
    porcentajeActivas?: number,
    terminalesInactivas?: number,
    porcentajeInactivas?: number,
    totalTerminales?: number
}
