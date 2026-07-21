'use client'
import CustomTextField from '@/@core/components/mui/TextField'
import {
  Avatar,
  Checkbox,
  InputAdornment,
  Switch,
  CircularProgress
} from '@mui/material'
import React, { useState } from 'react'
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

const EMPRESAS_PER_PAGE = 50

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
  const [visibleCount, setVisibleCount] = useState(EMPRESAS_PER_PAGE)
  const normalizedSearchTerm = (searchTerm || '').toLowerCase().trim()

  const filteredEmpresas = empresas
    .filter(empresa =>
      empresa.appName?.toLowerCase().includes(normalizedSearchTerm) ||
      empresa.clientName?.toLowerCase().includes(normalizedSearchTerm) ||
      empresa.empresaUserEmail?.toLowerCase().includes(normalizedSearchTerm)
    )
    .sort((a, b) =>
      (a.appName || a.clientName || '').localeCompare(b.appName || b.clientName || '', 'es', {
        sensitivity: 'base'
      })
    )

  const visibleEmpresas = filteredEmpresas.slice(0, visibleCount)

  const handleSearchInput = (event: React.FormEvent<HTMLInputElement>) => {
    setVisibleCount(EMPRESAS_PER_PAGE)
    setSearchTerm((event.target as HTMLInputElement).value || '')
  }

  return (
    <div className="w-full max-w-[540px] flex flex-col gap-6">
      {/* Buscar Empresa */}
      <div className="self-stretch flex flex-col gap-1">
        <div className="text-xs leading-none">
          Buscar Empresa
        </div>
        <CustomTextField
          fullWidth
          value={searchTerm || ''}
          onInput={handleSearchInput}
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
          {visibleEmpresas.map((empresa, index) => (
              <div
                key={[
                  empresa.empresaid,
                  empresa.id,
                  empresa.appName,
                  empresa.empresaUserEmail,
                  index
                ].filter(value => value !== undefined).join('-')}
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
                  <div className="text-base font-medium leading-snug inline-flex items-center gap-2">
                    <span>{empresa.appName || 'Sin nombre'}</span>
                    {empresa.empresaid !== undefined && (
                      <span className="text-xs font-normal text-gray-500">
                        ID: {empresa.empresaid}
                      </span>
                    )}
                  </div>
                  <div className="text-xs leading-tight text-gray-600">
                    {empresa.empresaUserEmail || 'Sin email'}
                  </div>
                </div>
              </div>
            ))}
          {visibleCount < filteredEmpresas.length && (
            <button
              type="button"
              onClick={() => setVisibleCount(count => count + EMPRESAS_PER_PAGE)}
              className="self-center px-4 py-2 text-sm font-medium text-[#436CFF] hover:bg-gray-50 rounded-md"
            >
              Mostrar más
            </button>
          )}
          {filteredEmpresas.length === 0 && (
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
