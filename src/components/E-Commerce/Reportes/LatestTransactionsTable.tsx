import { Button, Card, CardContent, Typography } from '@mui/material'

type Transaction = {
  monto: number
  fecha: string
  cliente: string
  rncCliente: string
  ordenId: string
  metodoPago: string
  comprobante: string
}

type PaymentMethodView = {
  icon: string
  label: string
}

type Props = {
  transactions: Transaction[]
  onExport: () => void
  formatCurrency: (value: number) => string
  formatDate: (value: string) => string
  getPaymentMethodView: (value: string) => PaymentMethodView
}

// Renderiza la tabla de "Ultimas transacciones".
// La pagina padre filtra/exporta los datos; este componente solo pinta hasta el maximo de filas recibido.
const LatestTransactionsTable = ({
  transactions,
  onExport,
  formatCurrency,
  formatDate,
  getPaymentMethodView
}: Props) => {
  return (
    <Card className='rounded-md shadow-none'>
      <CardContent>
        <div className='mb-4 flex flex-wrap items-center justify-between gap-3'>
          <div>
            <Typography variant='h6'>Ultimas transacciones</Typography>
            <Typography variant='body2' color='text.secondary'>
              Transacciones filtradas con la informacion disponible.
            </Typography>
          </div>
          <Button
            variant='tonal'
            startIcon={<i className='tabler-download' />}
            disabled={transactions.length === 0}
            onClick={onExport}
          >
            Export
          </Button>
        </div>
        <div className='overflow-x-auto'>
          <table className='w-full min-w-[760px] border-collapse'>
            <thead>
              <tr className='border-b text-left'>
                {['Cliente', 'Fecha', 'Comprobante', 'Metodo de pago', 'Monto'].map(header => (
                  <th className='px-4 py-3 text-xs font-semibold uppercase text-textSecondary' key={header}>
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {transactions.length === 0 ? (
                <tr>
                  <td colSpan={5} className='px-4 py-6 text-center text-textSecondary'>
                    No hay transacciones disponibles.
                  </td>
                </tr>
              ) : (
                transactions.map(transaction => {
                  const paymentMethod = getPaymentMethodView(transaction.metodoPago)

                  return (
                    <tr className='border-b last:border-0' key={`${transaction.ordenId}-${transaction.fecha}`}>
                      <td className='px-4 py-3'>{transaction.cliente}</td>
                      <td className='px-4 py-3'>{formatDate(transaction.fecha)}</td>
                      <td className='px-4 py-3'>{transaction.comprobante}</td>
                      <td className='px-4 py-3'>
                        <div className='flex items-center gap-2 text-textSecondary'>
                          <i className={`${paymentMethod.icon} text-base`} />
                          <span>{paymentMethod.label}</span>
                        </div>
                      </td>
                      <td className='px-4 py-3 font-semibold text-textPrimary'>{formatCurrency(transaction.monto)}</td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  )
}

export default LatestTransactionsTable
