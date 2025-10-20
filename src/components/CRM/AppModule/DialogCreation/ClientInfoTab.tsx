import React from 'react';
import { Grid, MenuItem, TextField } from '@mui/material';
import CustomTextField from '@core/components/mui/TextField';
import type { ClientInformation } from '@/types/apps/CRM/AppCRMTypes';

interface ClientInfoTabProps {
  clientInformationForm: ClientInformation;
  setclientInformationForm: (value: (prevForm: ClientInformation) => ClientInformation) => void;
  validationErros: Record<string, string>;
  formData: any;
  setFormData: (value: any) => void;
  searchTerm: string;
  setSearchTerm: (value: string) => void;
  filteredProspects: any[];
  disableProspectSelector: boolean;
  pais: any[];
  setPaisId: (value: number) => void;
  TraduccionPages: (params: any) => any;
  params: any;
}

const ClientInfoTab: React.FC<ClientInfoTabProps> = ({
  clientInformationForm,
  setclientInformationForm,
  validationErros,
  formData,
  setFormData,
  searchTerm,
  setSearchTerm,
  filteredProspects,
  disableProspectSelector,
  pais,
  setPaisId,
  TraduccionPages,
  params
}) => {
  return (
    <>
      <Grid container rowSpacing={5} columnSpacing={{ xs: 2, sm: 4, md: 6 }}>
        <Grid item xs={3}>
          <CustomTextField
            error={!!validationErros.BusinessName}
            fullWidth
            label={TraduccionPages(params).CRM.FormClientes.BusinessName}
            defaultValue={clientInformationForm.BusinessName}
            helperText={validationErros.BusinessName || ''}
            id='validation-error-helper-text'
            value={clientInformationForm.BusinessName}
            onChange={(e) => setclientInformationForm(prevForm => ({
              ...prevForm,
              BusinessName: e.target.value
            }))}
          />
        </Grid>
        
        <Grid item xs={3}>
          <CustomTextField
            error={!!validationErros.BusinessEmail}
            fullWidth
            label={TraduccionPages(params).CRM.FormClientes.BusinessEmail}
            defaultValue={clientInformationForm.BusinessEmail}
            helperText={validationErros.BusinessEmail || ''}
            id='validation-error-helper-text'
            value={clientInformationForm.BusinessEmail}
            onChange={(e) => setclientInformationForm(prevForm => ({
              ...prevForm,
              BusinessEmail: e.target.value
            }))}
          />
        </Grid>
        
        <Grid item xs={3}>
          <CustomTextField
            error={!!validationErros.BusinessPhone}
            fullWidth
            label={TraduccionPages(params).CRM.FormClientes.BusinessPhone}
            helperText={validationErros.BusinessPhone || ''}
            id='validation-error-helper-text'
            value={clientInformationForm.BusinessPhone}
            onChange={(e) => setclientInformationForm(prevForm => ({
              ...prevForm,
              BusinessPhone: e.target.value
            }))}
          />
        </Grid>
        
        <Grid item xs={3}>
          <CustomTextField
            error={!!validationErros.BusinessRNC}
            fullWidth
            label={TraduccionPages(params).CRM.FormClientes.BusinessRNC}
            defaultValue={clientInformationForm.BusinessRNC}
            helperText={validationErros.BusinessRNC || ''}
            id='validation-error-helper-text'
            value={clientInformationForm.BusinessRNC}
            onChange={(e) => setclientInformationForm(prevForm => ({
              ...prevForm,
              BusinessRNC: e.target.value
            }))}
          />
        </Grid>
        
        <Grid item xs={9}>
          <CustomTextField
            error={!!validationErros.BusinessAdress}
            fullWidth
            label={TraduccionPages(params).CRM.FormClientes.BusinessAdress}
            defaultValue={clientInformationForm.BusinessAdress}
            helperText={validationErros.BusinessAdress || ''}
            id='validation-error-helper-text'
            value={clientInformationForm.BusinessAdress}
            onChange={(e) => setclientInformationForm(prevForm => ({
              ...prevForm,
              BusinessAdress: e.target.value
            }))}
          />
        </Grid>
        
        <Grid item xs={3}>
          <CustomTextField
            select
            label={'Prospecto'}
            size='small'
            style={{ width: '100%' }}
            fullWidth
            defaultValue={formData.prospectCode}
            value={formData.prospectCode}
            onChange={e => setFormData({ ...formData, prospectCode: e.target.value })}
            onInput={e => e.stopPropagation()}
            onKeyDown={e => e.stopPropagation()}
            onKeyDownCapture={e => e.stopPropagation()}
            onKeyUp={e => e.stopPropagation()}
            onKeyUpCapture={e => e.stopPropagation()}
            className='is-[250px]'
            disabled={disableProspectSelector}
            SelectProps={{
              MenuProps: { disableAutoFocusItem: true }
            }}
          >
            <MenuItem>
              <TextField
                autoFocus
                placeholder="Buscar..."
                size="small"
                fullWidth
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                onClick={e => e.stopPropagation()}
                onMouseDown={e => e.stopPropagation()}
              />
            </MenuItem>

            {filteredProspects.map((prospect) => (
              <MenuItem key={prospect.contactCode} value={prospect.contactCode}>
                {prospect.companyName}
              </MenuItem>
            ))}
          </CustomTextField>
        </Grid>
        
        <Grid item xs={3}>
          <CustomTextField
            error={!!validationErros.BusinessCountry}
            select
            fullWidth
            label={TraduccionPages(params).CRM.FormClientes.BusinessCountry}
            defaultValue={clientInformationForm.BusinessCountry}
            helperText={validationErros.BusinessCountry || ''}
            id='validation-error-helper-text'
            value={clientInformationForm.BusinessCountry}
            onChange={(e) => setclientInformationForm(prevForm => ({
              ...prevForm,
              BusinessCountry: e.target.value
            }))}
          >
            {pais?.map(option => (
              <MenuItem
                key={option.paisid}
                value={option.nombre}
                onClick={() => {
                  setPaisId(option.paisid)
                }}
              >
                {option.nombre}
              </MenuItem>
            ))}
          </CustomTextField>
        </Grid>
        
        <Grid item xs={3}>
          <CustomTextField
            error={!!validationErros.BusinessState}
            fullWidth
            label={TraduccionPages(params).CRM.FormClientes.BusinessState}
            defaultValue={clientInformationForm.BusinessState}
            helperText={validationErros.BusinessState || ''}
            id='validation-error-helper-text'
            value={clientInformationForm.BusinessState}
            onChange={(e) => setclientInformationForm(prevForm => ({
              ...prevForm,
              BusinessState: e.target.value
            }))}
          />
        </Grid>
        
        <Grid item xs={3}>
          <CustomTextField
            error={!!validationErros.BusinessCity}
            fullWidth
            label={TraduccionPages(params).CRM.FormClientes.BusinessCity}
            defaultValue={clientInformationForm.BusinessCity}
            helperText={validationErros.BusinessCity || ''}
            id='validation-error-helper-text'
            value={clientInformationForm.BusinessCity}
            onChange={(e) => setclientInformationForm(prevForm => ({
              ...prevForm,
              BusinessCity: e.target.value
            }))}
          />
        </Grid>
{/* 
        <Grid item xs={3}> //TODO: habilitar si es necesario que este en la tabla empresa
          <CustomTextField
            select
            error={!!validationErros.TipoEmpresaMarketplace}
            fullWidth
            label="Tipo de Empresa (Marketplace)"
            defaultValue={clientInformationForm.TipoEmpresaMarketplace}
            helperText={validationErros.TipoEmpresaMarketplace || ''}
            id='validation-error-helper-text'
            value={clientInformationForm.TipoEmpresaMarketplace}
            onChange={(e) => setclientInformationForm(prevForm => ({
              ...prevForm,
              TipoEmpresaMarketplace: e.target.value
            }))}
          >
            <MenuItem value="">Seleccionar...</MenuItem>
            <MenuItem value="Mall">Mall</MenuItem>
            <MenuItem value="Holding">Holding</MenuItem>
          </CustomTextField>
        </Grid> */}

        <Grid item xs={3}>
          <CustomTextField
            error={!!validationErros.ClientType}
            select
            fullWidth
            label={TraduccionPages(params).CRM.FormClientes.ClientType}
            defaultValue={clientInformationForm.ClientType}
            helperText={validationErros.ClientType || ''}
            id='validation-error-helper-text'
            value={clientInformationForm.ClientType}
            onChange={(e) => setclientInformationForm(prevForm => ({
              ...prevForm,
              ClientType: isNaN(Number(e.target.value)) ? 0 : Number(e.target.value)
            }))}
          >
            <MenuItem value={1}>Venta con transferencia</MenuItem>
            <MenuItem value={6}>Implementación, mensualidad y transacciones</MenuItem>
            <MenuItem value={7}>Implementación y mensualidad</MenuItem>
            <MenuItem value={8}>Implementación y transacciones</MenuItem>
            <MenuItem value={9}>Mensualidad y transacciones</MenuItem>
            <MenuItem value={5}>Solo transacciones</MenuItem>
            <MenuItem value={11}>Intercambio total – implementación, mensualidad y transacción</MenuItem>
            <MenuItem value={12}>Intercambio - implementación y mensualidad</MenuItem>
          </CustomTextField>
        </Grid>
      </Grid>
    </>
  );
};

export default ClientInfoTab;
