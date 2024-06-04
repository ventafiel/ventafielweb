import TableBoletosAuto from '@/components/Sorteo/TableBoletosAuto'

const boletos: any[] = [
  {
    BoletoId: 11111111111,
    FechaCreacion: '2024-06-01T10:30:00',
    est: 'active',
    nombre: 'Juan Perez',
    cedula: '001-1234567-8',
    telefono: '809-555-1234',
    celular: '829-555-1234',
    direccion: 'Calle Principal #123, Santo Domingo',
    terminal: 'Terminal A',
    operario: 'Operario 1'
  },
  {
    BoletoId: 222222,
    FechaCreacion: '2024-06-02T11:45:00',
    est: 'inactive',
    nombre: 'Maria Lopez',
    cedula: '002-9876543-2',
    telefono: '809-555-5678',
    celular: '829-555-5678',
    direccion: 'Avenida Secundaria #456, Santiago',
    terminal: 'Terminal B',
    operario: 'Operario 2'
  },
  {
    BoletoId: 3,
    FechaCreacion: '2024-06-03T14:00:00',
    est: 'active',
    nombre: 'Carlos Garcia',
    cedula: '003-2468135-6',
    telefono: '809-555-9101',
    celular: '829-555-9101',
    direccion: 'Boulevard Central #789, La Vega',
    terminal: 'Terminal C',
    operario: 'Operario 3'
  }
]

export default function BoletosAuto() {
  return (
    <div>
      <TableBoletosAuto BoletosData={boletos} />
    </div>
  )
}
