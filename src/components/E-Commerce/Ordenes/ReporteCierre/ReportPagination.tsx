import Pagination from '@mui/material/Pagination'
import Typography from '@mui/material/Typography'

type Props = {
  currentRows: number
  total: number
  pageNumber: number
  pageSize: number
  onChange: (page: number) => void
}

const ReportPagination = ({ currentRows, total, pageNumber, pageSize, onChange }: Props) => {
  const firstEntry = currentRows === 0 ? 0 : (pageNumber - 1) * pageSize + 1
  const lastEntry = currentRows === 0 ? 0 : Math.min(firstEntry + currentRows - 1, total)
  const totalPages = Math.ceil(total / pageSize)

  return (
    <div className='flex justify-between items-center flex-wrap pli-6 border-bs bs-auto plb-[12.5px] gap-2'>
      <Typography color='text.disabled'>
        {`Showing ${firstEntry} to ${lastEntry} of ${total} entries`}
      </Typography>
      <Pagination
        shape='rounded'
        color='primary'
        variant='tonal'
        count={totalPages}
        page={totalPages === 0 ? 1 : Math.min(pageNumber, totalPages)}
        onChange={(_, page) => onChange(page)}
        showFirstButton
        showLastButton
      />
    </div>
  )
}

export default ReportPagination
