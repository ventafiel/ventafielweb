import React from 'react';
import { Grid } from '@mui/material';
import CustomTextField from '@core/components/mui/TextField';
import type { ClientInformation } from '@/types/apps/CRM/AppCRMTypes';
import type { SetStateAction } from 'jotai';

interface ContactInfoTabProps {
  clientInformationForm: ClientInformation;
  setclientInformationForm: (update: SetStateAction<ClientInformation>) => void;
  validationErros: Record<string, string>;
  whatIsThisFor: number;
  TraduccionPages: (params: any) => any;
  params: any;
}

const ContactInfoTab: React.FC<ContactInfoTabProps> = ({
  clientInformationForm,
  setclientInformationForm,
  validationErros,
  whatIsThisFor,
  TraduccionPages,
  params
}) => {
  return (
    <>
      <Grid container rowSpacing={5} columnSpacing={{ xs: 2, sm: 4, md: 6 }}>
        {whatIsThisFor !== 6 && (
          <Grid item xs={4}>
            <CustomTextField
              error={!!validationErros.ContactName}
              fullWidth
              label={TraduccionPages(params).CRM.FormContactos.ContactName}
              defaultValue={clientInformationForm.ContactName}
              helperText={validationErros.ContactName || ''}
              id='validation-error-helper-text'
              value={clientInformationForm.ContactName}
              onChange={(e) => setclientInformationForm(prevForm => ({
                ...prevForm,
                ContactName: e.target.value
              }))}
            />
          </Grid>
        )}

        {whatIsThisFor !== 6 && (
          <Grid item xs={4}>
            <CustomTextField
              error={!!validationErros.ContactPhone}
              fullWidth
              label={TraduccionPages(params).CRM.FormContactos.ContactPhone}
              helperText={validationErros.ContactPhone || ''}
              id='validation-error-helper-text'
              value={clientInformationForm.ContactPhone}
              onChange={(e) => setclientInformationForm(prevForm => ({
                ...prevForm,
                ContactPhone: e.target.value
              }))}
            />
          </Grid>
        )}
        
        <Grid item xs={4}>
          <CustomTextField
            error={!!validationErros.ContactEmail}
            fullWidth
            label={TraduccionPages(params).CRM.FormContactos.ContactEmail}
            defaultValue={clientInformationForm.ContactEmail}
            helperText={validationErros.ContactEmail || ''}
            id='validation-error-helper-text'
            value={clientInformationForm.ContactEmail}
            onChange={(e) => setclientInformationForm(prevForm => ({
              ...prevForm,
              ContactEmail: e.target.value
            }))}
          />
        </Grid>
      </Grid>
    </>
  );
};

export default ContactInfoTab;
