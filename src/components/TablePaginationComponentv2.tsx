// MUI Imports
import Pagination from '@mui/material/Pagination'
import Typography from '@mui/material/Typography'

// Third Party Imports
import type { useReactTable } from '@tanstack/react-table'

const TablePaginationComponentv2 = ({ table, total, onChange, selectedPage }: { table: ReturnType<typeof useReactTable>, total: number, onChange: (value: number) => void, selectedPage: number }) => {
    return (
        <div className='flex justify-between items-center flex-wrap pli-6 border-bs bs-auto plb-[12.5px] gap-2'>
            <Typography color='text.disabled'>
                {`Showing ${table.getFilteredRowModel().rows.length === 0
                    ? 0
                    : table.getState().pagination.pageIndex * table.getState().pagination.pageSize + 1
                    }
        to ${Math.min(
                        (table.getState().pagination.pageIndex + 1) * table.getState().pagination.pageSize,
                        table.getFilteredRowModel().rows.length
                    )} of ${total} entries`}
            </Typography>
            <Pagination
                shape='rounded'
                color='primary'
                variant='tonal'
                count={Math.ceil(total / table.getState().pagination.pageSize)}
                page={selectedPage}
                onChange={(_, page) => {
                    table.setPageIndex(selectedPage)
                    onChange(page)
                }}
                showFirstButton
                showLastButton

            />
        </div>
    )
}

export default TablePaginationComponentv2
