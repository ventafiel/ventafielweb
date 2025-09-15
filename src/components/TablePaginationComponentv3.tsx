// MUI Imports
import Pagination from '@mui/material/Pagination'
import Typography from '@mui/material/Typography'

// Third Party Imports
import type { useReactTable } from '@tanstack/react-table'

const TablePaginationComponentv3 = ({ table, currentPage, pageSize, hasNextPage, onChange }: { table: ReturnType<typeof useReactTable>, currentPage: number, pageSize: number, hasNextPage: boolean, onChange: (value: number) => void }) => {
    const start = table.getFilteredRowModel().rows.length === 0 ? 0 : (currentPage - 1) * pageSize + 1
    const end = (currentPage - 1) * pageSize + table.getFilteredRowModel().rows.length

    // Sin total conocido, calculamos la cantidad de páginas visibles como la página actual + 1 si hay siguiente
    const totalPages = Math.max(1, currentPage + (hasNextPage ? 1 : 0))

    return (
        <div className='flex justify-between items-center flex-wrap pli-6 border-bs bs-auto plb-[12.5px] gap-2'>
            <Typography color='text.disabled'>
                {`Mostrando ${start} a ${end}`}
            </Typography>
            <Pagination
                shape='rounded'
                color='primary'
                variant='tonal'
                count={totalPages}
                page={currentPage}
                onChange={(_, page) => {
                    table.setPageIndex(page - 1)
                    onChange(page)
                }}
                showFirstButton
                showLastButton
            />
        </div>
    )
}

export default TablePaginationComponentv3
