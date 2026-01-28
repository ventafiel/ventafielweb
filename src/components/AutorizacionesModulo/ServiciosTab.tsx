import React, { useMemo, useState, useEffect } from 'react';
import { Box, FormControl, InputLabel, Select, MenuItem, TextField, CircularProgress } from '@mui/material';
import Buttonexport from '@/components/utils/Buttonexport';
import OptionMenu from '@/@core/components/option-menu';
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
import type { SolicitudMedicaType } from '@/types/apps/MisReferidosType/MisReferidosType';
import { completarSolicitudMedica } from '@/libs/Autorizaciones/AutorizacionesApi';

const fuzzyFilter: FilterFn<any> = (row, columnId, value, addMeta) => {
  const itemRank = rankItem(row.getValue(columnId), value);

  addMeta({ itemRank });

  return itemRank.passed;
};

export type ServiciosColumnType = SolicitudMedicaType;

interface ServiciosTabProps {
  serviciosData: SolicitudMedicaType[];
  loading?: boolean;
  onRefresh?: () => void;
}

const columnHelper = createColumnHelper<ServiciosColumnType>();

const ServiciosTab: React.FC<ServiciosTabProps> = ({ serviciosData, loading = false, onRefresh }) => {
  const [globalFilter, setGlobalFilter] = useState('');
  const [mesFilter, setMesFilter] = useState('');
  const [anoFilter, setAnoFilter] = useState('');
  const [estadoFilter, setEstadoFilter] = useState('');
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [completingSolicitud, setCompletingSolicitud] = useState<number | null>(null);
  const [data, setData] = useState<SolicitudMedicaType[]>(serviciosData);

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

  // Actualizar datos cuando cambian serviciosData, preservando el estado de completado
  useEffect(() => {
    setData(prevData => {
      // Si hay datos previos, preservar el estado de completado
      if (prevData.length > 0 && serviciosData.length > 0) {
        return serviciosData.map(newItem => {
          const existingItem = prevData.find(item => item.idSolicitudMedica === newItem.idSolicitudMedica);
          // Si el item existía y estaba completado, mantenerlo completado
          if (existingItem && existingItem.completado) {
            return { ...newItem, completado: true };
          }
          return newItem;
        });
      }
      return serviciosData;
    });
  }, [serviciosData]);

  // Función para completar una solicitud
  const handleCompletar = async (solicitudId: number) => {
    setCompletingSolicitud(solicitudId);

    try {
      await completarSolicitudMedica(solicitudId);
      alert('Solicitud completada exitosamente');
      
      // Actualizar el dato local - marcar como completado pero mantenerlo en la tabla
      setData(prevData =>
        prevData.map(item =>
          item.idSolicitudMedica === solicitudId
            ? { ...item, completado: true, estado: 'Completado' }
            : item
        )
      );

      // Recargar datos para obtener la información actualizada del servidor
      if (onRefresh) {
        await onRefresh();
      }
    } catch (error) {
      alert('Error al completar la solicitud');
      console.error('Error al completar solicitud:', error);
    } finally {
      setCompletingSolicitud(null);
    }
  };

  // Filtros básicos
  const filteredData = useMemo(() => {
    return data.filter(row => {
      try {
        const fecha = new Date(row.fechaSolicitud)
        
        // Validar que la fecha sea válida
        if (isNaN(fecha.getTime())) {
          return false
        }
        
        const mes = (fecha.getMonth() + 1).toString()
        const ano = fecha.getFullYear().toString()
        
        // Para el estado, verificar tanto el campo estado como completado
        let estadoMatch = true
        if (estadoFilter) {
          const estado = (row.estado || '').toLowerCase()
          const estadoFilterLower = estadoFilter.toLowerCase()
          
          // Mapear aprobado/pendiente a los valores reales
          if (estadoFilterLower === 'aprobado') {
            // Aprobado puede ser: completado=true, estado='Aprobado', estado='aprobado', etc.
            estadoMatch = row.completado === true || 
                         estado === 'aprobado' || 
                         estado === 'aprobada' ||
                         estado.includes('aprobado')
          } else if (estadoFilterLower === 'pendiente') {
            // Pendiente puede ser: completado=false, estado='Pendiente', estado='pendiente', etc.
            estadoMatch = row.completado === false || 
                         estado === 'pendiente' || 
                         estado.includes('pendiente')
          }
        }
        
        return (
          (mesFilter ? mes === mesFilter : true) &&
          (anoFilter ? ano === anoFilter : true) &&
          estadoMatch
        )
      } catch (error) {
        console.error('Error al filtrar:', error)
        return false
      }
    })
  }, [data, mesFilter, anoFilter, estadoFilter]);

  const columns = useMemo<ColumnDef<ServiciosColumnType, any>[]>(
    () => [
      {
        id: 'Acciones',
        header: 'ACCIONES',
        cell: ({ row }) => {
          const isCompleting = completingSolicitud === row.original.idSolicitudMedica;
          const isCompleted = row.original.completado === true;
          
          if (isCompleting) {
            return <CircularProgress size={20} />;
          }
          
          // Solo mostrar el menú si no está completado
          if (!isCompleted) {
            return (
              <OptionMenu
                iconClassName='text-[22px] text-textSecondary'
                options={[
                  {
                    text: 'Completar',
                    icon: 'tabler-check text-[22px]',
                    menuItemProps: {
                      className: 'flex items-center gap-2 text-success',
                      onClick: (e: React.MouseEvent) => {
                        e.preventDefault();
                        e.stopPropagation();
                        handleCompletar(row.original.idSolicitudMedica);
                      }
                    }
                  }
                ]}
              />
            );
          }
          
          // Si está completado, no mostrar nada o mostrar un indicador
          return null;
        }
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
    [completingSolicitud]
  );

  const table = useReactTable({
    data: filteredData as ServiciosColumnType[],
    columns,
    filterFns: {
      fuzzy: fuzzyFilter
    },
    state: {
      globalFilter
    },
    initialState: {
      pagination: {
        pageSize: 10
      }
    },
    enableRowSelection: false,
    globalFilterFn: fuzzyFilter,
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
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, flexWrap: 'wrap', gap: 2 }}>
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', flexWrap: 'wrap' }}>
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
              <MenuItem value="aprobado">Aprobado</MenuItem>
              <MenuItem value="pendiente">Pendiente</MenuItem>
            </Select>
          </FormControl>
          <Box sx={{ minWidth: 200 }}>
            <TextField size="small" placeholder="Buscar" fullWidth onChange={e => setGlobalFilter(e.target.value)} />
          </Box>
          <FormControl size="small" sx={{ minWidth: 60 }}>
            <Select value={rowsPerPage} onChange={e => setRowsPerPage(Number(e.target.value))} sx={{ '& .MuiSelect-select': { py: 1 } }}>
              <MenuItem value={5}>5</MenuItem>
              <MenuItem value={10}>10</MenuItem>
              <MenuItem value={25}>25</MenuItem>
            </Select>
          </FormControl>
        </Box>
        <Box>
          <Buttonexport data={filteredData} />
        </Box>
      </Box>
      <Box sx={{ maxHeight: '500px', overflowY: 'auto', overflowX: 'auto' }}>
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
                <tr key={row.id}>
                  {row.getVisibleCells().map(cell => (
                    <td key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          )}
        </table>
      </Box>
    </>
  );
};

export default ServiciosTab;
