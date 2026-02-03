import React from 'react';
import { Grid, MenuItem } from '@mui/material';
import CustomTextField from '@core/components/mui/TextField';
import type { ClientInformation, AppCategory } from '@/types/apps/CRM/AppCRMTypes';
import type { SetStateAction } from 'jotai';

interface AppInfoTabProps {
  clientInformationForm: ClientInformation;
  setclientInformationForm: (update: SetStateAction<ClientInformation>) => void;
  validationErros: Record<string, string>;
  Category: AppCategory[];
  onChangingAppName: (value: string) => void;
  OnInstagramChange: (value: string) => void;
  tipoMarketplace: string;
  setTipoMarketplace: (value: string) => void;
  whatIsThisFor: number;
  TraduccionPages: (params: any) => any;
  params: any;
}

const AppInfoTab: React.FC<AppInfoTabProps> = ({
  clientInformationForm,
  setclientInformationForm,
  validationErros,
  Category,
  onChangingAppName,
  OnInstagramChange,

  tipoMarketplace,
  setTipoMarketplace,
  whatIsThisFor,
  TraduccionPages,
  params
}) => {
  return (
    <>
      <Grid container rowSpacing={5} columnSpacing={{ xs: 2, sm: 4, md: 6 }}>
        {whatIsThisFor !== 6 &&
          <Grid item xs={3}>
            <CustomTextField
              error={!!validationErros.AppName}
              fullWidth
              label={TraduccionPages(params).CRM.FormApp.AppName}
              defaultValue={clientInformationForm.AppName}
              helperText={validationErros.AppName || ''}
              id='validation-error-helper-text'
              value={clientInformationForm.AppName}
              onChange={(e) => onChangingAppName(e.target.value)}
            />
          </Grid>}

        {clientInformationForm.appCreation &&
          <>
            <Grid item xs={3}>
              <CustomTextField
                error={!!validationErros.BusinessEmail}
                fullWidth
                label={'Correo'}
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
                error={!!validationErros.BusinessRNC}
                fullWidth
                label={'RNC de la Empresa'}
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
          </>
        }


        <Grid item xs={3}>
          <CustomTextField
            error={!!validationErros.AppCategory}
            select
            fullWidth
            label={TraduccionPages(params).CRM.FormApp.AppCategory}
            defaultValue={clientInformationForm.AppCategory}
            helperText={validationErros.AppCategory || ''}
            id='validation-error-helper-text'
            value={clientInformationForm.AppCategory}
            onChange={(e) => setclientInformationForm(prevForm => ({
              ...prevForm,
              AppCategory: e.target.value.toString()
            }))}
          >
            {Category.map((cat) => (
              <MenuItem key={cat.id} value={cat.id}>{cat.category}</MenuItem>
            ))}
          </CustomTextField>
        </Grid>

        {/* Este es el campo que envia a UpdateProductos*/}
        <Grid item xs={3}>
          <CustomTextField
            select
            fullWidth
            style={{ width: '100%' }}
            label='Tipo de App'
            size='small'
            defaultValue={clientInformationForm?.ReservationType}
            value={clientInformationForm?.ReservationType}
            onChange={(e) => setclientInformationForm(prevForm => ({
              ...prevForm,
              ReservationType: e.target.value
            }))}
            className='is-[250px]'
          >
            <MenuItem value={'0'} >
              {/* Ventafiel-R */}
              Restaurante
            </MenuItem>
            <MenuItem value={'1'} >
              {/* Ventafiel-PS */}
              Servicios Profesionales
            </MenuItem>
            <MenuItem value={'2'} >
              {/* Ventafiel-ES */}
              Servicios Empresariales
            </MenuItem>
            <MenuItem value={'3'} >
              Industria
            </MenuItem>
            <MenuItem value={'4'} >
              Tienda
            </MenuItem>
          </CustomTextField>
        </Grid>

        <Grid item xs={3}>
          <CustomTextField
            error={!!validationErros.AppWebLink}
            fullWidth
            label={TraduccionPages(params).CRM.FormApp.AppWebLink}
            defaultValue={clientInformationForm.AppWebLink}
            helperText={validationErros.AppWebLink || ''}
            id='validation-error-helper-text'
            value={clientInformationForm.AppWebLink}
            onChange={(e) => setclientInformationForm(prevForm => ({
              ...prevForm,
              AppWebLink: e.target.value
            }))}
          />
        </Grid>

        <Grid item xs={3}>
          <CustomTextField
            select
            fullWidth
            label="Tipo Marketplace"
            value={tipoMarketplace}
            onChange={(e) => setTipoMarketplace(e.target.value)}
          >
            <MenuItem value="">Seleccionar...</MenuItem>
            <MenuItem value="Mall">Mall</MenuItem>
            <MenuItem value="Holding">Holding</MenuItem>
          </CustomTextField>
        </Grid>

        <Grid item xs={6}>
          <CustomTextField
            error={!!validationErros.AppShortDescription}
            fullWidth
            label={TraduccionPages(params).CRM.FormApp.AppShortDescription}
            defaultValue={clientInformationForm.AppShortDescription}
            helperText={validationErros.AppShortDescription || ''}
            id='validation-error-helper-text'
            value={clientInformationForm.AppShortDescription}
            onChange={(e) => setclientInformationForm(prevForm => ({
              ...prevForm,
              AppShortDescription: e.target.value
            }))}
          />
        </Grid>

        <Grid item xs={3}>
          <CustomTextField
            error={!!validationErros.AppInstagram}
            fullWidth
            label={TraduccionPages(params).CRM.FormApp.AppInstagram}
            defaultValue={clientInformationForm.AppInstagram}
            helperText={validationErros.AppInstagram || ''}
            id='validation-error-helper-text'
            value={clientInformationForm.AppInstagram}
            onChange={(e) => OnInstagramChange(e.target.value)}
          />
        </Grid>

        <Grid item xs={3}>
          <CustomTextField
            error={!!validationErros.AppPrivacyPolices}
            fullWidth
            label={TraduccionPages(params).CRM.FormApp.AppPrivacyPolices}
            defaultValue={clientInformationForm.AppPrivacyPolices}
            helperText={validationErros.AppPrivacyPolices || ''}
            id='validation-error-helper-text'
            value={clientInformationForm.AppPrivacyPolices}
            onChange={(e) => setclientInformationForm(prevForm => ({
              ...prevForm,
              AppPrivacyPolices: e.target.value
            }))}
          />
        </Grid>



        <Grid item xs={12}>
          <CustomTextField
            error={!!validationErros.AppDescription}
            fullWidth
            multiline
            rows={5}
            label={TraduccionPages(params).CRM.FormApp.AppDescription}
            defaultValue={clientInformationForm.AppDescription}
            helperText={validationErros.AppDescription || ''}
            id='validation-error-helper-text'
            value={clientInformationForm.AppDescription}
            onChange={(e) => setclientInformationForm(prevForm => ({
              ...prevForm,
              AppDescription: e.target.value
            }))}
          />
        </Grid>
      </Grid>
    </>
  );
};

export default AppInfoTab;
