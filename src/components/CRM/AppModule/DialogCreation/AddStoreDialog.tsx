'use client'
import { 
  Dialog,
  styled, 
  Box
} from '@mui/material'
import React, { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import CloseIcon from '@mui/icons-material/Close'
import { GetAppsList, AddEmpresaTienda } from '@/libs/CRMApi/AppsRequests'
import type { AppCRMTypes } from '@/types/apps/CRM/AppCRMTypes'
import GeneralesTab from './GeneralesTab'
import SeleccionarEmpresasTab from './SeleccionarEmpresasTab'

//import type { ProspectosTableTypes } from '../../../types/apps/CRM/ProspectosTableTypes';
//import { FormDataType } from '../../../types/apps/CRM/ClientesTableTypes';

const BootstrapDialog = styled(Dialog)(({ theme }) => ({
  '& .MuiDialogContent-root': {
    padding: theme.spacing(2),
  },
  '& .MuiDialogActions-root': {
    padding: theme.spacing(1),
  },
}))

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      {...other}
    >
      {value === index && (
        <Box sx={{ pt: 2 }}>
          {children}
        </Box>
      )}
    </div>
  )
}



type FormDataType = {
    companyName?: string;
    sellerId?: string;
    imageUrl?: string;
    firstName?: string;
    surName?: string;
    tipoMarketplace?: string;
    vatRegistrationNumber?: string;
    address?: string;
    SucursalesAmount?: number;
    daily_transactions?: number;
    email?: string;
    phoneNumber?: string;
}

type Props = {
  open: boolean;
  handleClose: () => void;
  handlerUpdateOrInsert?: (prospecto: any) => void;
  handlerCloseUpdate?: () => void;
  prospeInfo?: FormDataType;
  marketplaceId?: number;
}

const AddStoreDialog = ({ open, handleClose, handlerUpdateOrInsert, marketplaceId }: Props) => {
  const [tabValue, setTabValue] = useState(0)
  const [tipoMarketplace, setTipoMarketplace] = useState<string>('Mall')
  const [searchTerm, setSearchTerm] = useState('')
  const [sharedInfo, setSharedInfo] = useState(true)
  const [empresas, setEmpresas] = useState<AppCRMTypes[]>([])
  const [selectedEmpresas, setSelectedEmpresas] = useState<number[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [isSaving, setIsSaving] = useState(false)

  // Cargar lista de empresas cuando se abre el dialog
  useEffect(() => {
    if (open) {
      loadEmpresas()
    }
  }, [open])

  const loadEmpresas = async () => {
    setIsLoading(true)

    try {
      const response = await GetAppsList({
        AppStatus: 10, // Todos
        CreatorId: 0,
        ResponsibleId: 0,
        AllMonths: true,
        MonthAndYear: null
      })

      setEmpresas(response)
    } catch (error) {
      console.error('Error loading empresas:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleToggleEmpresa = (empresaId: number | undefined) => {
    if (!empresaId) return
    
    setSelectedEmpresas(prev => {
      if (prev.includes(empresaId)) {
        return prev.filter(id => id !== empresaId)
      } else {
        return [...prev, empresaId]
      }
    })
  }

  const getAvatarColor = (name: string) => {
    const colors = ['#f44336', '#4caf50', '#ff9800', '#2196f3', '#9c27b0', '#e91e63']
    const index = name.charCodeAt(0) % colors.length

    return colors[index]
  }

  const {
    control,
    handleSubmit,
  } = useForm<FormDataType>({
    defaultValues: {
      companyName: '',
      vatRegistrationNumber: '',
      address: '',
    },
  });

  const onSubmit = async (data: FormDataType) => {
    setIsSaving(true)

    try {
      if (selectedEmpresas.length > 0 && marketplaceId) {

        const promises = selectedEmpresas.map(empresaId => {
          const empresa = empresas.find(e => e.empresaid === empresaId)
          
          return AddEmpresaTienda({
            EmpresaIdMarketplace: marketplaceId,
            Cliente_tiendaID: empresaId,
            photoNegocio: empresa?.clientName || '',
            Nombre: empresa?.clientName || ''
          })
        })

        await Promise.all(promises)

      }

      const params = {
        ...data,
        tipoMarketplace: tipoMarketplace,
      }

      if (handlerUpdateOrInsert) {
        await handlerUpdateOrInsert(params)
      }

      // Limpiar selección y cerrar
      setSelectedEmpresas([])
      handleClose()
    } catch (error) {
      console.error('Error al guardar las tiendas:', error)
    } finally {
      setIsSaving(false)
    }
  }



  return (
    <BootstrapDialog
      onClose={handleClose}
      aria-labelledby="add-store-dialog-title"
      open={open}
      maxWidth="md"
      fullWidth
      PaperProps={{
        className: 'rounded-lg shadow-[0px_4px_18px_0px_rgba(47,43,61,0.16)] flex flex-col max-h-[90vh]'
      }}
    >
      {/* Header - Sticky */}
      <div className="sticky top-0 z-10 bg-white self-stretch px-16 pt-9 pb-6 relative flex flex-col justify-center items-center gap-3 rounded-t-lg">
        <button
          onClick={handleClose}
          className="w-[30px] h-[30px] right-2 top-2 absolute bg-white rounded shadow-[0px_1px_6px_0px_rgba(47,43,61,0.10)] hover:bg-gray-100 flex items-center justify-center z-20"
        >
          <CloseIcon sx={{ fontSize: 20 }} />
        </button>

        <div className="self-stretch flex flex-col justify-start items-center gap-2">
          <div className="self-stretch text-center text-2xl font-medium leading-9">
            Crear Cliente Marketplace
          </div>
        </div>

        <div className="border-b border-gray-200 inline-flex justify-start items-start">
          <div
            onClick={() => setTabValue(0)}
            className={`inline-flex flex-col justify-center items-center cursor-pointer ${
              tabValue === 0 ? 'border-b-2 border-[#436CFF]' : ''
            }`}
          >
            <div className="self-stretch px-5 py-2 inline-flex justify-center items-center gap-1.5">
              <div
                className={`text-center text-base font-medium capitalize leading-snug ${
                  tabValue === 0 ? 'text-[#436CFF]' : 'text-gray-900'
                }`}
              >
                Generales
              </div>
            </div>
          </div>
          <div
            onClick={() => setTabValue(1)}
            className={`inline-flex flex-col justify-center items-center cursor-pointer ${
              tabValue === 1 ? 'border-b-2 border-[#436CFF]' : ''
            }`}
          >
            <div className="self-stretch px-5 py-2 inline-flex justify-center items-center gap-1.5">
              <div
                className={`text-center text-base font-medium capitalize leading-snug ${
                  tabValue === 1 ? 'text-[#436CFF]' : 'text-gray-900'
                }`}
              >
                Seleccionar Empresas
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Content - Scrollable */}
      <div className="flex-1 overflow-y-auto pb-6 flex justify-center">
        <div className="w-full max-w-[540px] px-4">
          <TabPanel value={tabValue} index={0}>
            <GeneralesTab 
              control={control}
              tipoMarketplace={tipoMarketplace}
              setTipoMarketplace={setTipoMarketplace}
            />
          </TabPanel>

          <TabPanel value={tabValue} index={1}>
            <SeleccionarEmpresasTab
              searchTerm={searchTerm}
              setSearchTerm={setSearchTerm}
              sharedInfo={sharedInfo}
              setSharedInfo={setSharedInfo}
              isLoading={isLoading}
              empresas={empresas}
              selectedEmpresas={selectedEmpresas}
              handleToggleEmpresa={handleToggleEmpresa}
              getAvatarColor={getAvatarColor}
            />
          </TabPanel>
        </div>
      </div>

      {/* Footer - Sticky */}
      <div className="sticky bottom-0 z-10 bg-white self-stretch px-16 pt-4 pb-6 inline-flex justify-center items-start gap-4 border-t border-gray-100 rounded-b-lg">
        <button
          onClick={handleClose}
          disabled={isSaving}
          className="bg-gray-200 hover:bg-gray-300 disabled:bg-gray-100 rounded-md inline-flex flex-col justify-center items-center overflow-hidden"
        >
          <div className="px-5 py-2 inline-flex justify-center items-center gap-2 overflow-hidden">
            <span className="text-gray-600 text-base font-medium capitalize leading-snug">
              Cancelar
            </span>
          </div>
        </button>
        <button
          onClick={handleSubmit(onSubmit)}
          disabled={isSaving || selectedEmpresas.length === 0}
          className="bg-[#436CFF] hover:bg-[#3b5fe5] disabled:bg-gray-300 disabled:text-gray-500 rounded-md shadow-[0px_2px_6px_0px_rgba(115,103,240,0.30)] inline-flex flex-col justify-center items-center overflow-hidden"
        >
          <div className="px-5 py-2 inline-flex justify-center items-center gap-2 overflow-hidden">
            <span className="text-white text-base font-medium capitalize leading-snug">
              {isSaving ? 'Guardando...' : `Guardar${selectedEmpresas.length > 0 ? ` (${selectedEmpresas.length})` : ''}`}
            </span>
          </div>
        </button>
      </div>
    </BootstrapDialog>
  )
}

export default AddStoreDialog
