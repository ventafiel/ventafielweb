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
import { createArchivoMedico, updateArchivoMedico, deleteArchivoMedico } from '@/libs/Autorizaciones/AutorizacionesApi';
import { NotificationSendUser } from '@/libs/Notifications/NotificationMain';
import { imageUploadRoutes } from '@/libs/imageUploadRoutes'

interface IndicacionesType {
  id: number;
  titulo: string;
  fecha: string;
  urlArchivo?: string;
  archivoMedicoId?: number;
  pacienteId?: number;
  medicoId?: number;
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
  pacienteId?: number;
  IdProfile?: number;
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
  onRefresh: () => void;
}

const columnHelper = createColumnHelper<IndicacionesColumnType>();

const IndicacionesTab: React.FC<IndicacionesTabProps> = ({
  indicacionesData,
  pacienteId,
  IdProfile,
  mesFilter,
  setMesFilter,
  anoFilter,
  setAnoFilter,

  rowsPerPage,
  setRowsPerPage,
  onRefresh
}) => {
  const [globalFilter, setGlobalFilter] = useState('');
  const [openSubirArchivo, setOpenSubirArchivo] = useState(false);
  const [editData, setEditData] = useState<IndicacionesType | null>(null);
  const [loading, setLoading] = useState(false);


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
                text: 'Editar',
                icon: 'tabler-edit text-[22px]',
                menuItemProps: {
                  className: 'flex items-center gap-2 text-textSecondary',
                  onClick: (e: React.MouseEvent) => {
                    e.preventDefault()
                    e.stopPropagation()
                    setEditData(row.original)
                    setOpenSubirArchivo(true)
                  }
                }
              },
              {
                text: 'Eliminar',
                icon: 'tabler-trash text-[22px]',
                menuItemProps: {
                  className: 'flex items-center gap-2 text-error',
                  onClick: async (e: React.MouseEvent) => {
                    e.preventDefault()
                    e.stopPropagation()

                    if (window.confirm(`¿Está seguro de que desea eliminar la indicación "${row.original.titulo}"?`)) {
                      setLoading(true)

                      try {
                        const id = row.original.archivoMedicoId || row.original.id
                        const result = await deleteArchivoMedico(id)

                        if (result) {
                          onRefresh()
                        } else {
                          alert('Error al eliminar la indicación')
                        }
                      } catch (error) {
                        alert('Error al eliminar la indicación')
                      } finally {
                        setLoading(false)
                      }
                    }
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
      columnHelper.accessor('fecha', {
        header: 'FECHA',
        cell: ({ cell }) => {
          const fechaValue = cell.getValue() as string;

          if (!fechaValue) return 'N/A';

          try {
            const fecha = new Date(fechaValue);

            return fecha.toLocaleDateString('es-ES');
          } catch {
            return fechaValue;
          }
        }
      })
    ],
    []
  );

  // Filtrar datos por mes y año
  const filteredData = useMemo(() => {
    return indicacionesData.filter(row => {
      try {
        const fecha = new Date(row.fecha)

        // Validar que la fecha sea válida
        if (isNaN(fecha.getTime())) {
          return false
        }

        const mes = (fecha.getMonth() + 1).toString()
        const ano = fecha.getFullYear().toString()

        return (
          (mesFilter ? mes === mesFilter : true) &&
          (anoFilter ? ano === anoFilter : true)
        );
      } catch (error) {
        console.error('Error al filtrar:', error);

        return false;
      }
    })
  }, [indicacionesData, mesFilter, anoFilter])

  const table = useReactTable({
    data: filteredData as IndicacionesColumnType[],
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
        <Box sx={{ minWidth: 200 }}>
          <TextField
            size="small"
            placeholder="Buscar"
            fullWidth
            value={globalFilter}
            onChange={(e) => setGlobalFilter(e.target.value)}
          />
        </Box>
        <FormControl size="small" sx={{ minWidth: 60 }}>
          <Select value={rowsPerPage} onChange={e => setRowsPerPage(Number(e.target.value))} sx={{ '& .MuiSelect-select': { py: 1 } }}>
            <MenuItem value={5}>5</MenuItem>
            <MenuItem value={10}>10</MenuItem>
            <MenuItem value={25}>25</MenuItem>
          </Select>
        </FormControl>
        <Box sx={{ display: 'flex', gap: 1, ml: 'auto' }}>
          <Buttonexport data={indicacionesData}/>
           <DialogoSubirArchivo
          open={openSubirArchivo}
          onClose={() => {
            setOpenSubirArchivo(false)
            setEditData(null)
          }}
          editData={editData}
          pacienteId={pacienteId}
          onGuardar={async (titulo, archivo, medicoId) => {
            if (!pacienteId) return

            setLoading(true)

            try {
              // Subir archivo si hay uno nuevo
              let urlArchivo = editData?.urlArchivo || ''

              if (archivo) {
                const formData = new FormData()

                formData.append('file', archivo)

                const uploadResponse = await fetch(imageUploadRoutes.Empresa, {
                  method: 'POST',
                  body: formData
                })

                if (uploadResponse.ok) {
                  const uploadResult = await uploadResponse.json()

                  urlArchivo = uploadResult?.url || uploadResult
                } else {
                  throw new Error('Error al subir el archivo')
                }
              }

              const archivoData = {
                pacienteId: pacienteId || 0,
                titulo: titulo || '',
                urlArchivo: urlArchivo || '',
                tipo: 2, // Tipo 2 para Indicaciones
                medicoId: medicoId || 0
              }

              let result

              if (editData && editData.archivoMedicoId) {
                // Modo edición
                result = await updateArchivoMedico(editData.archivoMedicoId, archivoData)
              } else {
                // Modo creación
                result = await createArchivoMedico(archivoData)
              }

              if (result) {
                // Enviar notificación al usuario

                if (IdProfile) {
                  try {
                    const values = localStorage.getItem('Values');
                    const empresaId = values ? JSON.parse(values).empresaId : 0;


                    await NotificationSendUser({
                      empresaId: empresaId || 0,
                      usuarioId: IdProfile,
                      title: 'Nueva Indicación Médica',
                      body: editData
                        ? `Se ha actualizado la indicación: "${titulo}"`
                        : `Se ha subido una nueva indicación médica: "${titulo}"`,
                      imageUrl: ''
                    });

                  } catch (error) {
                    console.error('Error al enviar notificación:', error);

                    // No mostrar error al usuario, solo loguear
                  }
                } else {
                  console.warn('No se envió notificación porque IdProfile es:', IdProfile);
                }

                onRefresh()
                setOpenSubirArchivo(false)
                setEditData(null)
              } else {
                alert(editData ? 'Error al actualizar la indicación' : 'Error al crear la indicación')
              }
            } catch (error) {
              alert(editData ? 'Error al actualizar la indicación' : 'Error al crear la indicación')
            } finally {
              setLoading(false)
            }
          }}
        />
           <Button
            variant='contained'
            onClick={() => {
              setEditData(null)
              setOpenSubirArchivo(true)
            }}
            disabled={loading}
          >
            Subir Indicaciones
          </Button>
        </Box>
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
                <tr key={row.id}>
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
