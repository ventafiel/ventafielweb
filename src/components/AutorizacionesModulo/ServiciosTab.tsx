import React, { useMemo, useState, useEffect } from 'react';
import { Box, FormControl, InputLabel, Select, MenuItem, TextField, CircularProgress } from '@mui/material';
import {
  useReactTable,
  getCoreRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  getPaginationRowModel,
  flexRender,
  createColumnHelper,
  getFacetedRowModel,
  getFacetedUniqueValues,
  getFacetedMinMaxValues
} from '@tanstack/react-table';
import type { ColumnDef, FilterFn } from '@tanstack/react-table';
import classnames from 'classnames';
import tableStyles from '@core/styles/table.module.css';
import { rankItem } from '@tanstack/match-sorter-utils';
import OptionMenu from '@/@core/components/option-menu';
import type { SolicitudMedicaType } from '@/types/apps/MisReferidosType/MisReferidosType';

const fuzzyFilter: FilterFn<any> = (row, columnId, value, addMeta) => {
  const itemRank = rankItem(row.getValue(columnId), value);

  addMeta({ itemRank });

  return itemRank.passed;
};

export type ServiciosColumnType = SolicitudMedicaType;

interface ServiciosTabProps {
  serviciosData: SolicitudMedicaType[];
  loading?: boolean;
}

const columnHelper = createColumnHelper<ServiciosColumnType>();

const ServiciosTab: React.FC<ServiciosTabProps> = ({ serviciosData, loading = false }) => {
  const [rowSelection, setRowSelection] = useState({});
  const [globalFilter, setGlobalFilter] = useState('');
  const [mesFilter, setMesFilter] = useState('');
  const [anoFilter, setAnoFilter] = useState('');
  const [estadoFilter, setEstadoFilter] = useState('');
  const [tipoFilter, setTipoFilter] = useState('');
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const months = [
    { value: '1', label: 'Enero' },
    { value: '2', label: 'Febrero' },
    { value: '3', label: 'Marzo' },
    { value: '4', label: 'Abril' },
    { value: '5', label: 'Mayo' },
    { value: '6', label: 'Junio' },
    { value: '7', label: 'Julio' },
    { value: '8', label: 'Agosto' },
    { value: '9', label: 'Septiembre' },
    { value: '10', label: 'Octubre' },
    { value: '11', label: 'Noviembre' },
    { value: '12', label: 'Diciembre' }
  ];

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 10 }, (_, i) => currentYear - i);

  // Filtros básicos
  const filteredData = useMemo(() => {
    return serviciosData.filter(row => {
      const fecha = new Date(row.fechaSolicitud)
      const mes = (fecha.getMonth() + 1).toString()
      const ano = fecha.getFullYear().toString()
      const estado = row.estado || ''
      const tipo = row.nombreSolicitud || ''

      return (
        (mesFilter ? mes === mesFilter : true) &&
        (anoFilter ? ano === anoFilter : true) &&
        (estadoFilter ? estado.toLowerCase().includes(estadoFilter.toLowerCase()) : true) &&
        (tipoFilter ? tipo.toLowerCase().includes(tipoFilter.toLowerCase()) : true)
      )
    })
  }, [serviciosData, mesFilter, anoFilter, estadoFilter, tipoFilter]);

  const columns = useMemo<ColumnDef<ServiciosColumnType, any>[]>(
    () => [
      {
        id: 'Acciones',
        header: 'Acciones',
        cell: ({ row }) => (
          <OptionMenu
            iconClassName='text-[22px] text-textSecondary'
            options={[
              {
                text: 'Ver Detalle',
                icon: 'tabler-eye text-[22px]',
                linkProps: {
                  className: 'flex items-center is-full plb-2 pli-4 gap-2 text-textSecondary'
                },
                menuItemProps: {
                  disabled: false,
                  onClick: () => {
                    console.log('Ver detalle de:', row.original)
                  }
                }
              }
            ]}
          />
        )
      },
      columnHelper.accessor('nombreSolicitud', {
        header: 'NOMBRE DE SOLICITUD',
        cell: ({ row }) => (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            {row.original.nombreSolicitud}
          </Box>
        )
      }),
      columnHelper.accessor('estado', {
        header: 'ESTADO',
        cell: ({ row }) => row.original.estado || 'N/A'
      }),
      columnHelper.accessor('fechaSolicitud', {
        header: 'FECHA',
        cell: ({ row }) => {
          const fecha = new Date(row.original.fechaSolicitud)
          
          return fecha.toLocaleDateString('es-ES')
        }
      }),
      columnHelper.accessor('completado', {
        header: 'COMPLETADO',
        cell: ({ row }) => (
          <span className={row.original.completado ? 'text-success' : 'text-warning'}>
            {row.original.completado ? 'Sí' : 'No'}
          </span>
        )
      })
    ],
    []
  );

  const table = useReactTable({
    data: filteredData as ServiciosColumnType[],
    columns,
    filterFns: {
      fuzzy: fuzzyFilter
    },
    state: {
      rowSelection,
      globalFilter
    },
    initialState: {
      pagination: {
        pageSize: 10
      }
    },
    enableRowSelection: true,
    globalFilterFn: fuzzyFilter,
    onRowSelectionChange: setRowSelection,
    getCoreRowModel: getCoreRowModel(),
    onGlobalFilterChange: setGlobalFilter,
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getFacetedRowModel: getFacetedRowModel(),
    getFacetedUniqueValues: getFacetedUniqueValues(),
    getFacetedMinMaxValues: getFacetedMinMaxValues()
  });

  useEffect(() => {
    table.setPageSize(rowsPerPage);
  }, [rowsPerPage, table]);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
        <CircularProgress />
      </Box>
    )
  }

  return (
    <>
      {/* Filtros y barra de acciones */}
      <Box sx={{ display: 'flex', gap: 2, mb: 3, alignItems: 'center', flexWrap: 'wrap' }}>
        <FormControl size="small" sx={{ minWidth: 100 }}>
          <InputLabel>Mes</InputLabel>
          <Select value={mesFilter} label="Mes" onChange={e => setMesFilter(e.target.value)}>
            <MenuItem value="">Mes</MenuItem>
            {months.map(month => (
              <MenuItem key={month.value} value={month.value}>{month.label}</MenuItem>
            ))}
          </Select>
        </FormControl>
        <FormControl size="small" sx={{ minWidth: 100 }}>
          <InputLabel>Año</InputLabel>
          <Select value={anoFilter} label="Año" onChange={e => setAnoFilter(e.target.value)}>
            <MenuItem value="">Año</MenuItem>
            {years.map(year => (
              <MenuItem key={year} value={year}>{year}</MenuItem>
            ))}
          </Select>
        </FormControl>
        <FormControl size="small" sx={{ minWidth: 120 }}>
          <InputLabel>Estado</InputLabel>
          <Select value={estadoFilter} label="Estado" onChange={e => setEstadoFilter(e.target.value)}>
            <MenuItem value="">Estado</MenuItem>
            <MenuItem value="activa">Activa</MenuItem>
            <MenuItem value="completada">Completada</MenuItem>
          </Select>
        </FormControl>
        <FormControl size="small" sx={{ minWidth: 120 }}>
          <InputLabel>Tipo</InputLabel>
          <Select value={tipoFilter} label="Tipo" onChange={e => setTipoFilter(e.target.value)}>
            <MenuItem value="">Tipo</MenuItem>
            <MenuItem value="consulta">Consulta</MenuItem>
            <MenuItem value="seguimiento">Seguimiento</MenuItem>
          </Select>
        </FormControl>
        <Box sx={{ minWidth: 200, ml: 2 }}>
          <TextField size="small" placeholder="Buscar" fullWidth onChange={e => setGlobalFilter(e.target.value)} />
        </Box>
      </Box>
      {/* Selector de filas por página */}
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
        <FormControl size="small" sx={{ minWidth: 60 }}>
          <Select value={rowsPerPage} onChange={e => setRowsPerPage(Number(e.target.value))} sx={{ '& .MuiSelect-select': { py: 1 } }}>
            <MenuItem value={5}>5</MenuItem>
            <MenuItem value={10}>10</MenuItem>
            <MenuItem value={25}>25</MenuItem>
          </Select>
        </FormControl>
      </Box>
      <div className="overflow-x-auto">
        <table className={tableStyles.table}>
          <thead>
            {table.getHeaderGroups().map(headerGroup => (
              <tr key={headerGroup.id}>
                {headerGroup.headers.map(header => (
                  <th key={header.id}>
                    {header.isPlaceholder ? null : (
                      <>
                        <div
                          className={classnames({
                            'flex items-center': header.column.getIsSorted(),
                            'cursor-pointer select-none': header.column.getCanSort()
                          })}
                          onClick={header.column.getToggleSortingHandler()}
                        >
                          {flexRender(header.column.columnDef.header, header.getContext())}
                          {{
                            asc: <i className='tabler-chevron-up text-xl' />,
                            desc: <i className='tabler-chevron-down text-xl' />
                          }[header.column.getIsSorted() as 'asc' | 'desc'] ?? null}
                        </div>
                      </>
                    )}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          {table.getFilteredRowModel().rows.length === 0 ? (
            <tbody>
              <tr>
                <td colSpan={table.getVisibleFlatColumns().length} className='text-center'>
                  No data available
                </td>
              </tr>
            </tbody>
          ) : (
            <tbody>
              {table.getRowModel().rows.slice(0, table.getState().pagination.pageSize).map(row => (
                <tr key={row.id} className={classnames({ selected: row.getIsSelected() })}>
                  {row.getVisibleCells().map(cell => (
                    <td key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          )}
        </table>
      </div>
    </>
  );
};

export default ServiciosTab;
