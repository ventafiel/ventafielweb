'use client'
import CustomTextField from '@/@core/components/mui/TextField'
import { 
  Grid, 
  Typography, 
  MenuItem, 
  Checkbox,
  FormControlLabel
} from '@mui/material'
import React from 'react'
import { Controller, type Control } from 'react-hook-form'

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
  control: Control<FormDataType>;
  tipoMarketplace: string;
  setTipoMarketplace: (value: string) => void;
}

const GeneralesTab = ({ control, tipoMarketplace, setTipoMarketplace }: Props) => {
  return (
    <div className="px-4 py-3">
      <Grid container spacing={3}>
        {/* Seleccionar Cliente Dropdown */}
        <Grid item xs={12}>
          <Typography variant="body2" color="text.secondary" gutterBottom>
            Seleccione Cliente
          </Typography>
          <Controller
            name='companyName'
            control={control}
            render={({ field }) => (
              <CustomTextField
                {...field}
                select
                fullWidth
                placeholder="Seleccione un cliente"
              >
                <MenuItem value="">Seleccionar...</MenuItem>
              </CustomTextField>
            )}
          />
        </Grid>

        {/* Tipo y Nombre de la Tienda */}
        <Grid item xs={12} sm={6}>
          <Typography variant="body2" color="text.secondary" gutterBottom>
            Tipo
          </Typography>
          <CustomTextField
            select
            fullWidth
            value={tipoMarketplace}
            onChange={(e) => setTipoMarketplace(e.target.value)}
            placeholder="Mall"
          >
            <MenuItem value="Mall">Mall</MenuItem>
            <MenuItem value="Holding">Holding</MenuItem>
          </CustomTextField>
        </Grid>

        <Grid item xs={12} sm={6}>
          <Typography variant="body2" color="text.secondary" gutterBottom>
            Nombre de la Tienda
          </Typography>
          <Controller
            name='companyName'
            control={control}
            render={({ field }) => (
              <CustomTextField
                {...field}
                fullWidth
                placeholder="Nombre de la tienda"
              />
            )}
          />
        </Grid>

        {/* Estado Checkbox */}
        <Grid item xs={12}>
          <FormControlLabel
            control={<Checkbox />}
            label="Estado"
          />
        </Grid>
      </Grid>
    </div>
  )
}

export default GeneralesTab
