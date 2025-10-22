'use client'
import CustomTextField from '@/@core/components/mui/TextField'
import { 
  Avatar, 
  Checkbox,
  InputAdornment,
  Switch,
  CircularProgress
} from '@mui/material'
import React from 'react'
import SearchIcon from '@mui/icons-material/Search'
import type { AppCRMTypes } from '@/types/apps/CRM/AppCRMTypes'

type Props = {
  searchTerm: string;
  setSearchTerm: (value: string) => void;
  sharedInfo: boolean;
  setSharedInfo: (value: boolean) => void;
  isLoading: boolean;
  empresas: AppCRMTypes[];
  selectedEmpresas: number[];
  handleToggleEmpresa: (empresaId: number | undefined) => void;
  getAvatarColor: (name: string) => string;
}

const SeleccionarEmpresasTab = ({ 
  searchTerm, 
  setSearchTerm, 
  sharedInfo, 
  setSharedInfo, 
  isLoading, 
  empresas, 
  selectedEmpresas, 
  handleToggleEmpresa,
  getAvatarColor
}: Props) => {
  return (
    <div className="w-full max-w-[540px] flex flex-col gap-6">
      {/* Buscar Empresa */}
      <div className="self-stretch flex flex-col gap-1">
        <div className="text-xs leading-none">
          Buscar Empresa
        </div>
        <CustomTextField
          fullWidth
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Buscar empresa por nombre..."
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
              </InputAdornment>
            ),
          }}
        />
        
        {/* Switch de Informaciones Compartidas */}
        <div className="inline-flex items-center mt-1">
          <Switch 
            checked={sharedInfo} 
            onChange={(e) => setSharedInfo(e.target.checked)}
            color="primary"
          />
          <span className="text-base leading-snug">
            Informaciones Compartidas
          </span>
        </div>
      </div>

      {/* Lista de Empresas */}
      {isLoading ? (
        <div className="flex justify-center p-3">
          <CircularProgress />
        </div>
      ) : (
        <div className="self-stretch flex flex-col gap-2">
          {empresas
            .filter(empresa => 
              empresa.appName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
              empresa.empresaUserEmail?.toLowerCase().includes(searchTerm.toLowerCase())
            )
            .map((empresa) => (
              <div
                key={empresa.empresaid}
                onClick={() => handleToggleEmpresa(empresa.empresaid)}
                className="self-stretch h-12 py-4 inline-flex items-center gap-3 cursor-pointer hover:bg-gray-50"
              >
                <Checkbox 
                  checked={selectedEmpresas.includes(empresa.empresaid || 0)}
                  sx={{
                    '&.Mui-checked': {
                      color: '#436CFF'
                    }
                  }}
                />
                <Avatar 
                  sx={{ 
                    width: 34, 
                    height: 34,
                    bgcolor: empresa.photoApp ? 'transparent' : getAvatarColor(empresa.appName || ''),
                    border: '1px solid',
                    borderColor: 'divider'
                  }}
                >
                  {empresa.photoApp ? (
                    <img 
                      src={empresa.photoApp} 
                      alt={empresa.appName || 'Empresa'} 
                      style={{ 
                        width: '100%', 
                        height: '100%', 
                        objectFit: 'cover',
                        borderRadius: 'inherit'
                      }} 
                    />
                  ) : (
                    empresa.appName?.charAt(0)?.toUpperCase() || <i className='tabler-building' />
                  )}
                </Avatar>
                <div className="inline-flex flex-col">
                  <div className="text-base font-medium leading-snug">
                    {empresa.appName || 'Sin nombre'}
                  </div>
                  <div className="text-xs leading-tight text-gray-600">
                    {empresa.empresaUserEmail || 'Sin email'}
                  </div>
                </div>
              </div>
            ))}
          {empresas.filter(empresa => 
            empresa.appName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            empresa.empresaUserEmail?.toLowerCase().includes(searchTerm.toLowerCase())
          ).length === 0 && (
            <div className="p-3 text-center">
              <span className="text-sm text-gray-600">
                No se encontraron empresas
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default SeleccionarEmpresasTab
