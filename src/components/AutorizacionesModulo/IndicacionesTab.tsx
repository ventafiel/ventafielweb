import React, { useMemo, useState } from 'react';
import { Box, FormControl, InputLabel, Select, MenuItem, Button, TextField } from '@mui/material';
import FileDownloadIcon from '@mui/icons-material/FileDownload';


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
import Buttonexport from '../utils/Buttonexport';
import DialogoSubirArchivo from './DialogoSubirArchivo';

interface IndicacionesType {
  id: number;
  titulo: string;
  tipo: string;
  fecha: string;
}


const fuzzyFilter: FilterFn<any> = (row, columnId, value, addMeta) => {
  // Rank the item
  const itemRank = rankItem(row.getValue(columnId), value)

  // Store the itemRank info
  addMeta({
    itemRank
  })

  // Return if the item should be filtered in/out
  return itemRank.passed
}

// Nuevo type para las columnas de la tabla
export type IndicacionesColumnType = IndicacionesType;

interface IndicacionesTabProps {
  indicacionesData: IndicacionesType[];
  mesFilter: string;
  setMesFilter: (v: string) => void;
  anoFilter: string;
  setAnoFilter: (v: string) => void;
  estadoFilter: string;
  setEstadoFilter: (v: string) => void;
  tipoFilter: string;
  setTipoFilter: (v: string) => void;
  rowsPerPage: number;
  setRowsPerPage: (v: number) => void;
}

const columnHelper = createColumnHelper<IndicacionesColumnType>();

const IndicacionesTab: React.FC<IndicacionesTabProps> = ({
  indicacionesData,
  mesFilter,
  setMesFilter,
  anoFilter,
  setAnoFilter,
  estadoFilter,
  setEstadoFilter,
  tipoFilter,
  setTipoFilter,
  rowsPerPage,
  setRowsPerPage
}) => {
  const [rowSelection, setRowSelection] = useState({});
  const [globalFilter, setGlobalFilter] = useState('');
  const [openSubirArchivo, setOpenSubirArchivo] = useState(false);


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

  const columns = useMemo<ColumnDef<IndicacionesColumnType, any>[]>(
    () => [
      {
        id: 'Acciones',
        header: 'Acciones',
        cell: ({ row }) => (
          <OptionMenu
            iconClassName='text-[22px] text-textSecondary'
            options={[
              {
                text: 'Descargar archivo',
                icon: 'tabler-download',
                linkProps: {
                  className: 'flex items-center is-full plb-2 pli-4 gap-2 text-textSecondary'
                },
                menuItemProps: {
                  disabled: false,
                  onClick: () => {
                    {row}
                    
                    // Aquí puedes agregar la lógica de descarga
                    // Por ejemplo: descargarArchivo(row.original)
                  }
                }
              }
            ]}
          />
        )
      },
      columnHelper.accessor('titulo', {
        header: 'NOMBRE DEL ARCHIVO O TÍTULO',
        cell: ({ row }) => (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Box sx={{ width: 24, height: 24, backgroundColor: '#f5f5f5', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <FileDownloadIcon sx={{ fontSize: 16, color: '#757575' }} />
            </Box>
            {row.original.titulo}
          </Box>
        )
      }),
      columnHelper.accessor('tipo', {
        header: 'TIPO',
        cell: ({ cell }) => cell.getValue()
      }),
      columnHelper.accessor('fecha', {
        header: 'FECHA',
        cell: ({ cell }) => cell.getValue()
      })
    ],
    []
  );

  const table = useReactTable({
    data: indicacionesData as IndicacionesColumnType[],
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
    enableRowSelection: true, //enable row selection for all rows
    // enableRowSelection: row => row.original.age > 18, // or enable row selection conditionally per row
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
  })

  // Sync table pageSize with rowsPerPage selector
  React.useEffect(() => {
    table.setPageSize(rowsPerPage);
  }, [rowsPerPage, table]);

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
            <MenuItem value="medicamento">Medicamento</MenuItem>
            <MenuItem value="dieta">Dieta</MenuItem>
          </Select>
        </FormControl>
        <Box sx={{ minWidth: 200, ml: 2 }}>
          <TextField size="small" placeholder="Buscar" fullWidth />
        </Box>
        <Box sx={{ display: 'flex', gap: 1, ml: 'auto' }}>
          <Buttonexport data={indicacionesData}/>
           <DialogoSubirArchivo
          open={openSubirArchivo}
          onClose={() => setOpenSubirArchivo(false)}
          
          //eslint-disaBless-next-line es para poder compilar sin errores hasta que se agregue la logica de subir archivo 

          // eslint-disable-next-line @typescript-eslint/no-unused-vars
          onGuardar={(titulo, archivo) => {
            //console.log('Título:', titulo);
            //console.log('Archivo:', archivo);

            // Logica para manejar el archivo subido
          }}
        />
           <Button 
            variant='contained'
            onClick={() => setOpenSubirArchivo(true)}
          >
            Subir Indicaciones
          </Button>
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

export default IndicacionesTab;
