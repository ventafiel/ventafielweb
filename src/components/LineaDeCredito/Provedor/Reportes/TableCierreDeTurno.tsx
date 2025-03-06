import React from 'react'

// MUI
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import Paper from '@mui/material/Paper'

export interface CierreDeTurnoData {
  id: number
  fecha: string
  rnc: string
  empresa: string
  operador: string
  estacion: string
  consumos: number
  nfc: string
  tickets: number
}

interface TableCierreDeTurnoProps {
  data: CierreDeTurnoData[]
  globalFilter: string
  setGlobalFilter: (filter: string) => void
  params: {
    rows: number
    page: number
    total: string
  }
  setParams: (params: any) => void
}

const TableCierreDeTurno: React.FC<TableCierreDeTurnoProps> = ({
  data
}) => {
  return (
    <TableContainer component={Paper}>
      <Table aria-label='cierre-de-turno-table'>
        <TableHead>
          <TableRow>
            <TableCell>ID</TableCell>
            <TableCell>FECHA</TableCell>
            <TableCell>RNC</TableCell>
            <TableCell>EMPRESA</TableCell>
            <TableCell>OPERADOR</TableCell>
            <TableCell>ESTACIÓN</TableCell>
            <TableCell>CONSUMOS</TableCell>
            <TableCell>NFC</TableCell>
            <TableCell>TICKETS</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {data.map(row => (
            <TableRow key={row.id}>
              <TableCell>{row.id}</TableCell>
              <TableCell>{row.fecha}</TableCell>
              <TableCell>{row.rnc}</TableCell>
              <TableCell>{row.empresa}</TableCell>
              <TableCell>{row.operador}</TableCell>
              <TableCell>{row.estacion}</TableCell>
              <TableCell>{row.consumos}</TableCell>
              <TableCell>{row.nfc}</TableCell>
              <TableCell>{row.tickets}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  )
}

export default TableCierreDeTurno
