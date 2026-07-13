import type { FacturaType } from '@/types/apps/Comprobantes/ComprobantesTypes'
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

export const FacturaComprobante = atom<FacturaType>({
    tipoFactura: '',
    telefono: '',
    usuario: '',
    numero: '',
    fecha: '',
    rnc: '',
    rnc_cliente: '',
    referencia: null,
    nombre_cliente: '',
    tarjetaHabiente: null,
    identificacion: null,
    producto: '',
    tarjetaid: '',
    cantidad: 0,
    monto: 0,
    impuesto: 0,
    total: 0,
    terminal: '',
    operario: '',
    grupo: null,
    kilometraje: null,
    rendimiento: null,
    estado: '',
    propina: null,
    fecha_vence: null,
    formapago: null,
    nombreEmpresa: null,
    direccion1: null,
    direccion2: null,
    direccion3: null,
    ncf: null,
    encfTracker: null,
    StatusDgii: null,
    ncfModificado: null,
    fechaModificado: null
});

export const ResValoresFiltro = atom<resFiltro>({
    rnc: {
        rnc: '',
        allSelected: false
    },
    mes: String((new Date).getMonth() + 1),
    anio: String((new Date).getFullYear()),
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
