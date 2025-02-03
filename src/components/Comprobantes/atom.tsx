import { atom } from 'jotai'

export type resFiltro = {
    rnc?: {
        rnc: string,
        allSelected: boolean
    },
    mes?: string
    anio?: string,
    operario?: {
        operario: string,
        allSelected: boolean
    },
    terminal?: {
        terminal: string,
        allSelected: boolean
    },
    producto?: {
        producto: string,
        allSelected: boolean
    },
    tiposFacturas?: {
        tipos?: {
            nombre: string,
            tipo: string,
            allSelected: boolean
        },
    },
    nombre_cliente?: {
        nombre_cliente: string,
        allSelected: boolean
    }
    metodoPago?: formasPago,
    rows: number,
    page: number
}


export type formasPago = {
    valor: string,
    metodo: string,
    allSelected: boolean
}

export const ResValoresFiltro = atom<resFiltro>({
    rnc: {
        rnc: '',
        allSelected: false
    },
    mes: /*String((new Date).getMonth() + 1)*/ '8',
    anio: /*String((new Date).getFullYear())*/'2024',
    operario: {
        operario: '',
        allSelected: false
    },
    terminal: {
        terminal: '',
        allSelected: false
    },
    producto: {
        producto: '',
        allSelected: false
    },
    tiposFacturas: {
        tipos: {
            nombre: '',
            tipo: '',
            allSelected: false
        }
    },
    nombre_cliente: {
        nombre_cliente: '',
        allSelected: false
    },
    metodoPago: {
        valor: '',
        metodo: '',
        allSelected: false
    },
    rows: 10,
    page: 1
});
