'use client'

import { TraduccionPages } from '@/utils/TraduccionPages'
import { Button } from '@mui/material'
import { useParams } from 'next/navigation'
import * as XLSX from 'xlsx'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { useParams } from 'next/navigation'

type Props = {
  data: object[]
}

const exportToExcel = (data: object[]) => {
  const worksheet = XLSX.utils.json_to_sheet(data)

  const workbook = XLSX.utils.book_new()

  XLSX.utils.book_append_sheet(workbook, worksheet, 'Datos')

  const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' })

  const blob = new Blob([excelBuffer], { type: 'application/octet-stream' })

  const url = URL.createObjectURL(blob)

  const link = document.createElement('a')

  link.href = url
  link.setAttribute('download', 'datos.xlsx')
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

const Buttonexport = ({ data }: Props) => {
  return (
    <Button
      variant='contained'
      startIcon={<i className='tabler-upload' />}
      className='is-full sm:is-auto'
      onClick={() => exportToExcel(data)}
      color='inherit'
    >
      {TraduccionPages(useParams())!.Empresa.EmpresaSubMenu.Funciones.Exportar}
    </Button>
  )
}

export default Buttonexport
