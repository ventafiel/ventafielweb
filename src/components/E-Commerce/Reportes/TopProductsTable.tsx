import { Avatar, Card, CardContent, MenuItem, Select, Typography } from '@mui/material'
import type { SelectChangeEvent } from '@mui/material/Select'

type BranchOption = {
  value: string
  label: string
}

type TopProduct = {
  productId: number
  product: string
  category: string
  imageUrl: string
  quantity: number
  sales: number
  branchId: number
}

type Props = {
  products: TopProduct[]
  selectedBranch: string
  branchOptions: BranchOption[]
  onBranchChange: (value: string) => void
  formatCurrency: (value: number) => string
  showBranchFilter?: boolean
}

// Renderiza la seccion "Productos mas vendidos".
// La pagina padre calcula los productos y sucursales; este componente solo muestra la tabla y emite el cambio de sucursal.
const TopProductsTable = ({ products, selectedBranch, branchOptions, onBranchChange, formatCurrency, showBranchFilter = true }: Props) => {
  return (
    <Card className='rounded-md shadow-none'>
      <CardContent>
        <div className='mb-4 flex flex-wrap items-center justify-between gap-3'>
          <div>
            <Typography variant='h6'>Productos mas vendidos</Typography>
            <Typography variant='body2' color='text.secondary'>
              Productos con mayor volumen de ventas en el periodo seleccionado.
            </Typography>
          </div>
          {showBranchFilter && (
            <Select
              size='small'
              value={selectedBranch}
              onChange={(event: SelectChangeEvent) => {
                onBranchChange(event.target.value)
              }}
            >
              <MenuItem value='todas'>Todas las sucursales</MenuItem>
              {branchOptions.map(sucursal => (
                <MenuItem key={sucursal.value} value={sucursal.value}>
                  {sucursal.label}
                </MenuItem>
              ))}
            </Select>
          )}
        </div>
        <div className='overflow-x-auto'>
          <table className='w-full min-w-[640px] border-collapse'>
            <thead>
              <tr className='border-b text-left'>
                {['#', 'Producto', 'Categoria', 'Cant.', 'Ventas'].map(header => (
                  <th className='px-4 py-3 text-xs font-semibold uppercase text-textSecondary' key={header}>
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {products.length === 0 ? (
                <tr>
                  <td colSpan={5} className='px-4 py-6 text-center text-textSecondary'>
                    No hay productos vendidos para esta sucursal.
                  </td>
                </tr>
              ) : (
                products.map((product, index) => (
                  <tr className='border-b last:border-0' key={`${product.productId}-${product.branchId}-${index}`}>
                    <td className='px-4 py-3'>{index + 1}</td>
                    <td className='px-4 py-3'>
                      <div className='flex items-center gap-3'>
                        <Avatar
                          src={product.imageUrl || undefined}
                          alt={product.product}
                          variant='rounded'
                          className='size-9 shrink-0'
                          sx={{ bgcolor: 'action.selected' }}
                        >
                          <i className='tabler-package text-lg' />
                        </Avatar>
                        <Typography variant='body2' color='text.primary' className='font-medium'>
                          {product.product}
                        </Typography>
                      </div>
                    </td>
                    <td className='px-4 py-3'>{product.category}</td>
                    <td className='px-4 py-3'>{product.quantity}</td>
                    <td className='px-4 py-3'>{formatCurrency(product.sales)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  )
}

export default TopProductsTable
