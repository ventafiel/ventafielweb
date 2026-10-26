
export interface Complaint {
  id: number,
  empresaId: number,
  orderId: number,
  usuarioId: number,
  nombre: string,
  correo: string,
  usuarioImagerUrl: string,
  imageurl: string,
  reasonsForComplaintsId: number,
  reasonType: string,
  description: string,
  creationDate: Date,
  statusId: number,
  statusName: string
}

export interface TotalComplaints {
  total: number
  complaints: Complaint[]
}