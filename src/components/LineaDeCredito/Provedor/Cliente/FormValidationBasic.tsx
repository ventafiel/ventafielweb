'use client'

// React Imports
import { useState } from 'react'

// MUI Imports
import Card from '@mui/material/Card'
import CardHeader from '@mui/material/CardHeader'
import CardContent from '@mui/material/CardContent'
import Grid from '@mui/material/Grid'
import Radio from '@mui/material/Radio'
import RadioGroup from '@mui/material/RadioGroup'
import FormControlLabel from '@mui/material/FormControlLabel'
import Button from '@mui/material/Button'
import Checkbox from '@mui/material/Checkbox'
import FormLabel from '@mui/material/FormLabel'
import FormHelperText from '@mui/material/FormHelperText'
import MenuItem from '@mui/material/MenuItem'
import FormControl from '@mui/material/FormControl'
import InputAdornment from '@mui/material/InputAdornment'
import IconButton from '@mui/material/IconButton'

// Third-party Imports
import { toast } from 'react-toastify'
import { useForm, Controller } from 'react-hook-form'

// Components Imports
import CustomTextField from '@core/components/mui/TextField'

// Styled Component Imports
import AppReactDatepicker from '@/libs/styles/AppReactDatepicker'
import { Switch } from '@mui/material'

type FormValues = {
  cliente: string
  lastName: string
  email: string
  password: string
  dob: Date | null | undefined
  select: string
  textarea: string
  radio: boolean
  checkbox: boolean
}

const FormValidationBasic = () => {
  // States
  const [isPasswordShown, setIsPasswordShown] = useState(false)

  // Hooks
  const {
    control,
    reset,
    handleSubmit,
    formState: { errors }
  } = useForm<FormValues>({
    defaultValues: {
      cliente: '',
      lastName: '',
      email: '',
      password: '',
      dob: null,
      select: '',
      textarea: '',
      radio: false,
      checkbox: false
    }
  })

  const handleClickShowPassword = () => setIsPasswordShown(show => !show)

  const onSubmit = () => toast.success('Form Submitted')

  return (
    <Card>
      <div className='flex justify-between'>
        <CardHeader title='Información General' />
        <Switch defaultChecked className='mt-6' />
        <div className='m-4'>
          <Button variant='contained' size='large' className='mr-2 px-1'>
            <i className='tabler-crown text-[26px]'></i>
          </Button>
          <Button variant='contained' size='large' className='mr-2 px-1'>
            <i className='tabler-info-circle text-[26px]'></i>
          </Button>
          <Button variant='tonal' size='large' className='px-1'>
            <i className='tabler-arrow-bar-to-up text-[26px]'></i>
          </Button>
        </div>
      </div>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)}>
          <Grid container spacing={4}>
            <Grid item xs={6}>
              <CustomTextField
                fullWidth
                label='Cliente'
                placeholder='Business name'
                {...(errors.cliente && { error: true, helperText: 'This field is required.' })}
              />
            </Grid>
            <Grid item xs={3}>
              <CustomTextField
                fullWidth
                label='RNC (ID)'
                placeholder='PIN Code'
                {...(errors.lastName && { error: true, helperText: 'This field is required.' })}
              />
            </Grid>
            <Grid item xs={3}>
              <CustomTextField
                fullWidth
                label='Codigo de Cliente'
                placeholder='PIN Code'
                {...(errors.email && { error: true, helperText: 'This field is required.' })}
              />
            </Grid>
            <Grid item xs={6}>
              <CustomTextField
                fullWidth
                type='email'
                label='Correo Electronico'
                placeholder='Address'
                {...(errors.email && { error: true, helperText: 'This field is required.' })}
              />
            </Grid>
            <Grid item xs={6}>
              <CustomTextField
                fullWidth
                label='Telefono'
                placeholder='Phone Number'
                {...(errors.email && { error: true, helperText: 'This field is required.' })}
              />
            </Grid>
            <Grid item xs={4}>
              <CustomTextField
                fullWidth
                select
                label='Terminos'
                {...(errors.email && { error: true, helperText: 'This field is required.' })}
              />
            </Grid>
            <Grid item xs={4}>
              <CustomTextField
                fullWidth
                label='Grupo de Cliente'
                {...(errors.email && { error: true, helperText: 'This field is required.' })}
              />
            </Grid>
            <Grid item xs={4}>
              <CustomTextField
                fullWidth
                label='Tipo de Cliente'
                {...(errors.email && { error: true, helperText: 'This field is required.' })}
              />
            </Grid>
            <Grid item xs={6}>
              <CustomTextField
                fullWidth
                label='Limite de Credito'
                {...(errors.email && { error: true, helperText: 'This field is required.' })}
              />
            </Grid>
            <Grid item xs={6}>
              <CustomTextField
                fullWidth
                label='Fecha Limite de Credito'
                {...(errors.email && { error: true, helperText: 'This field is required.' })}
              />
            </Grid>
            <Grid item xs={12} className='flex justify-between'>
              <RadioGroup
                row
                aria-labelledby='demo-form-control-label-placement'
                name='position'
                defaultValue='Generar NCF al Consumir'
              >
                <FormControlLabel
                  control={<Radio />}
                  value='Generar NCF al Consumir'
                  name='radio-buttons'
                  label='Generar NCF al Consumir'
                />
                <FormControlLabel
                  control={<Radio />}
                  value='Activar Limite de Credito'
                  name='radio-buttons'
                  label='Activar Limite de Credito'
                />
              </RadioGroup>
              <Button variant='contained' size='large'>
                Guardar
              </Button>
            </Grid>
          </Grid>
          {/* <Grid container spacing={2}></Grid>
            
            <Grid item xs={12} sm={6}>
              <Controller
                name='password'
                control={control}
                rules={{ required: true }}
                render={({ field }) => (
                  <CustomTextField
                    {...field}
                    fullWidth
                    label='Password'
                    placeholder='············'
                    id='form-validation-basic-password'
                    type={isPasswordShown ? 'text' : 'password'}
                    InputProps={{
                      endAdornment: (
                        <InputAdornment position='end'>
                          <IconButton
                            edge='end'
                            onClick={handleClickShowPassword}
                            onMouseDown={e => e.preventDefault()}
                            aria-label='toggle password visibility'
                          >
                            <i className={isPasswordShown ? 'tabler-eye-off' : 'tabler-eye'} />
                          </IconButton>
                        </InputAdornment>
                      )
                    }}
                    {...(errors.password && { error: true, helperText: 'This field is required.' })}
                  />
                )}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <Controller
                name='dob'
                control={control}
                rules={{ required: true }}
                render={({ field: { value, onChange } }) => (
                  <AppReactDatepicker
                    selected={value}
                    showYearDropdown
                    showMonthDropdown
                    onChange={onChange}
                    placeholderText='MM/DD/YYYY'
                    customInput={
                      <CustomTextField
                        value={value}
                        onChange={onChange}
                        fullWidth
                        label='Date Of Birth'
                        {...(errors.dob && { error: true, helperText: 'This field is required.' })}
                      />
                    }
                  />
                )}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <Controller
                name='select'
                control={control}
                rules={{ required: true }}
                render={({ field }) => (
                  <CustomTextField select fullWidth label='Country' {...field} error={Boolean(errors.select)}>
                    <MenuItem value=''>Select Country</MenuItem>
                    <MenuItem value='UK'>UK</MenuItem>
                    <MenuItem value='USA'>USA</MenuItem>
                    <MenuItem value='Australia'>Australia</MenuItem>
                    <MenuItem value='Germany'>Germany</MenuItem>
                  </CustomTextField>
                )}
              />
              {errors.select && <FormHelperText error>This field is required.</FormHelperText>}
            </Grid>
            <Grid item xs={12}>
              <Controller
                name='textarea'
                control={control}
                rules={{ required: true }}
                render={({ field }) => (
                  <CustomTextField
                    {...field}
                    rows={4}
                    fullWidth
                    multiline
                    label='Bio'
                    {...(errors.textarea && { error: true, helperText: 'This field is required.' })}
                  />
                )}
              />
            </Grid>
            <Grid item xs={12}>
              <FormControl error={Boolean(errors.radio)}>
                <FormLabel>Gender</FormLabel>
                <Controller
                  name='radio'
                  control={control}
                  rules={{ required: true }}
                  render={({ field }) => (
                    <RadioGroup row {...field} name='radio-buttons-group'>
                      <FormControlLabel value='female' control={<Radio />} label='Female' />
                      <FormControlLabel value='male' control={<Radio />} label='Male' />
                      <FormControlLabel value='other' control={<Radio />} label='Other' />
                    </RadioGroup>
                  )}
                />
                {errors.radio && <FormHelperText error>This field is required.</FormHelperText>}
              </FormControl>
            </Grid>
            <Grid item xs={12}>
              <FormControl error={Boolean(errors.checkbox)}>
                <Controller
                  name='checkbox'
                  control={control}
                  rules={{ required: true }}
                  render={({ field }) => (
                    <FormControlLabel control={<Checkbox {...field} />} label='Agree to our terms and conditions' />
                  )}
                />
                {errors.checkbox && <FormHelperText error>This field is required.</FormHelperText>}
              </FormControl>
            </Grid>
            <Grid item xs={12} className='flex gap-4'>
              <Button variant='contained' type='submit'>
                Submit
              </Button>
              <Button variant='tonal' color='secondary' type='reset' onClick={() => reset()}>
                Reset
              </Button>
            </Grid>
          </Grid> */}
        </form>
      </CardContent>
    </Card>
  )
}

export default FormValidationBasic
