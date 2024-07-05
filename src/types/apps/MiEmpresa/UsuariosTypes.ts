export type Usuario = {
    usuarioid: number;
    nombre: string;
    correo: string;
    estado: string;
    status: string;
    rol: string;
    siteadmin: string;
}

export type ProductoType = {
    productos?:     
        {
            ProductoID: number;
            nombre: string;
            link: string;
            perfil: string;
            Acceso: number;
        } []
}

export type ModuloType = {
    modulos? :{
        ProductoID: number;
        moduloid: number;
        nombre: string;
        link: string;
        Acceso: number;
    } []
}

export type PermisosType = {
    permisos?: {
        ProductoID: number;
        moduloid: number;
        PermisoID: number;
        nombre: string;
        link: string;
        Acceso: number;
    } []
}
