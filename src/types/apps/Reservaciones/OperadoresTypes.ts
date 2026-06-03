export type OperadoresType = {
  Id: number
  Nombre: string
  Cedula: string
  Correo: string
  Telefono: string
  Titulo: string
  empresaId: number
  EmpresaId?: number
  SucursalId?: number
  FechaCreacion: string
  isEnable: boolean
  Image_Url: string
  Servicio: Array<number>
}

export type Servicios = {
  EmpresaId: number
  OperadorId: number
  ServicioId: number
  Nombre: string
}


export interface IReservacionHorarios {
  horario:        Horarios[];
  disponibilidad: Disponibilidad[];
}


export type Disponibilidad = {
  Lunes: boolean
  Martes: boolean
  Miercoles: boolean
  Jueves: boolean
  Viernes: boolean
  Sabado: boolean
  Domingo: boolean
}

export type Horarios = {
  HoraInicio_Lunes: string
  HoraFin_Lunes: string
  HoraInicio_Martes: string
  HoraFin_Martes: string
  HoraInicio_Miercoles: string
  HoraFin_Miercoles: string
  HoraInicio_Jueves: string
  HoraFin_Jueves: string
  HoraInicio_Viernes: string
  HoraFin_Viernes: string
  HoraInicio_Sabado: string
  HoraFin_Sabado: string
  HoraInicio_Domingo: string
  HoraFin_Domingo: string
}


export interface IDisponibilidadIntervalo {
  intervaloMinutos: number;
  horaInicio:       Date;
  horaFin:          Date;
}


export interface IGetMesaDisponible {
  horarioDisponible: HorarioDisponible[];
}

export interface HorarioDisponible {
  Id:         number;
  MesaId:     number;
  EmpresaId:  number;
  Hora:       string;
  StatusMesa: string;
}
