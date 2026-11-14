'use client'

// React Imports
import { useEffect, useRef, useState } from 'react'

// MUI Imports
import Card from '@mui/material/Card'
import Grid from '@mui/material/Grid'
import Button from '@mui/material/Button'
import CardHeader from '@mui/material/CardHeader'
import CardContent from '@mui/material/CardContent'

import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';

// Third-party Imports
import { toast } from 'react-toastify'
import { Controller, useForm } from 'react-hook-form'
import { valibotResolver } from '@hookform/resolvers/valibot'
import { object, minLength, string, pipe, nonEmpty, number, minValue } from 'valibot'
import type { InferInput } from 'valibot'

// Components Imports
import CustomTextField from '@core/components/mui/TextField'
import MenuItem from '@mui/material/MenuItem';
import {GetDirections, GetDepartments, GetServiceRequestTypes, addNewInternalServiceRequest} from '@/libs/CRMApi/NegotiationsRequests'

type FormData = InferInput<typeof schema>

const schema = object({
  Direction: pipe(
    number(),
    minValue(1, 'This field is required')
  ),
  Department: pipe(
    number(),

    // minValue(1, 'This field is required')
  ),
  ServiceRequestType: pipe(
    number(),
    minValue(1, 'This field is required')
  ),
  Description: pipe(string(), nonEmpty('This field is required'), minLength(3, 'This field is required')),
  Details: pipe(
    string(),
    nonEmpty('This field is required'),
    minLength(10, 'This field is required')
  )
})

interface NewInternalServiceRequestFormProps {
  internalRequestFormDialogOpen: boolean;
  DealId: number|undefined;
  sellerId: string;
  setInternalRequestFormDialogOpen: (open: boolean) => void;
  resetTableData: () => void;
}

const NewInternalServiceRequestForm = ({ internalRequestFormDialogOpen, DealId, sellerId, setInternalRequestFormDialogOpen, resetTableData }: NewInternalServiceRequestFormProps) => {

  // States
  const [open, setOpen] = useState<boolean>(false);
  const isFirstRun = useRef(true);
  const [directions, setDirections] = useState<any[]>([]);
  const [departments, setDepartments] = useState<any[]>([]);
  const [serviceRequestTypes, setServiceRequestTypes] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  useEffect(() => {
    obtainDirections();
    obtainDepartments();
    obtainServiceRequestTypes();

  },[])

   useEffect(() => {

      if (isFirstRun.current) {
        isFirstRun.current = false;

        return; // ⛔ evita ejecutar en el montaje
      }


      setOpen(internalRequestFormDialogOpen);
    }, [internalRequestFormDialogOpen]);

    const obtainDirections = async () => {
      await GetDirections().then(data => {

              setDirections(data);

      });
    }

    const obtainDepartments = async (dir: number = 0) => {
      await GetDepartments(dir).then(data => {

              setDepartments(data);

      });
    }

    const obtainServiceRequestTypes = async (dir: number = 0, dept: number = 0) => {
      await GetServiceRequestTypes(dir, dept).then(data => {

              setServiceRequestTypes(data);

      });
    }

  const handleClose = () => {
    reset();
    setOpen(false);
    setInternalRequestFormDialogOpen(false);
  };

  // Hooks
  const {
    control,
    reset,
    handleSubmit,
    setValue,
    getValues,
    formState: { errors }
  } = useForm<FormData>({
    resolver: valibotResolver(schema),
    defaultValues: {
      Direction: 0,
      Department: 0,
      ServiceRequestType: 0,
      Description: '',
      Details: ''
    }
  })

  const onSubmit = async (data: FormData) => {
    await sendingInternalServiceRequest(data)
    toast.success('Form Submitted')
  }

  const sendingInternalServiceRequest = async (data: FormData) => {

    setIsLoading(true);

    // const valor = JSON.parse(localStorage.getItem('Values') || '{}')

    // const sellerId = Number(valor.sellerId) || 0

    const params = {
            Descripcion: data.Details,
            Tipo: data.ServiceRequestType,
            Responsable: 0,
            Status: 0,
            Supervisor: 0,
            Valoracion: 0,
            Company: 'TB',
            UserCreator: sellerId,
            sellerCode: sellerId,
            from: 'VF',
            Attachment: null,
            DescriptionShort: data.Description,
            PaymentDate: null,
            DirectionsTI: 0,
            DirecctionID: data.Direction,
            DepartmentId: data.Department,
            NegotiationId: DealId

            // UploadedFiles: this.fileListUploadFiles.Url
          };

         await addNewInternalServiceRequest(params).then(() => {
            toast.success('Internal service request added successfully');
            reset();
            resetTableData();
            handleClose();
          }).catch((error) => {
            console.error('Error adding internal service request:', error);
            toast.error('Error adding internal service request');
          })
          .finally(() => {
            setIsLoading(false);
          });
  }

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      aria-labelledby="alert-dialog-title"
      aria-describedby="alert-dialog-description"
      fullWidth
      maxWidth="lg"
    >

      <DialogContent>
        <Card>
          <CardHeader title='Solicitud #' />
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)}>
              <Grid container spacing={6}>
                <Grid item xs={4}>
                  <Controller
                    name='Direction'
                    control={control}
                    rules={{ required: true }}
                    render={({ field }) => (
                      <CustomTextField
                        {...field}
                        value={field.value ?? 0}
                        fullWidth
                        select
                        label='Gerencia'
                        placeholder='Gerencia'
                        onChange={async e => {
                          const value = Number(e.target.value)

                          field.onChange(value)
                          setValue('Department', 0)
                          setValue('ServiceRequestType', 0)

                          await obtainDepartments(value)
                          await obtainServiceRequestTypes(value, 0)
                        }}
                        {...(errors.Direction && { error: true, helperText: errors.Direction.message })}
                      >
                        {
                          directions.map((direction: any) => (
                            <MenuItem key={direction.id} value={Number(direction.id)}>{direction.name}</MenuItem>
                          ))
                        }
                      </CustomTextField>
                    )}
                  />
                </Grid>
                <Grid item xs={4}>
                  <Controller
                    name='Department'
                    control={control}
                    rules={{ required: true }}
                    render={({ field }) => (
                      <CustomTextField
                        {...field}
                        value={field.value ?? 0}
                        fullWidth
                        select
                        label='Departamento'
                        placeholder='Doe'
                        onChange={async e => {
                          const value = Number(e.target.value)
                          const direction = Number(getValues('Direction'))

                          field.onChange(value)
                          setValue('ServiceRequestType', 0)

                          await obtainServiceRequestTypes(direction, value)
                        }}
                        {...(errors.Department && { error: true, helperText: errors.Department.message })}
                      >
                        {
                          departments.map((department: any) => (
                            <MenuItem key={department.id} value={Number(department.id)}>{department.name}</MenuItem>
                          ))
                        }
                      </CustomTextField>
                    )}
                  />
                </Grid>
                <Grid item xs={4}>
                  <Controller
                    name='ServiceRequestType'
                    control={control}
                    rules={{ required: true }}
                    render={({ field }) => (
                      <CustomTextField
                        {...field}
                        value={field.value ?? 0}
                        fullWidth
                        select
                        label='Tipo de Solicitud'
                        placeholder='Tipo de Solicitud'
                        disabled={getValues('Department') === 0 || serviceRequestTypes.length === 0}
                        onChange={e => {
                          field.onChange(Number(e.target.value))
                        }}
                        {...(errors.ServiceRequestType && { error: true, helperText: errors.ServiceRequestType.message })}
                      >
                        {
                          serviceRequestTypes.map((serviceRequestType: any) => (
                            <MenuItem key={serviceRequestType.id} value={Number(serviceRequestType.id)}>{serviceRequestType.description}</MenuItem>
                          ))
                        }
                      </CustomTextField>
                    )}
                  />
                </Grid>
                <Grid item xs={12}>
                  <Controller
                    name='Description'
                    control={control}
                    rules={{ required: true }}
                    render={({ field }) => (
                      <CustomTextField
                        {...field}
                        fullWidth
                        label='Descripción'
                        placeholder='Descripción'
                        {...(errors.Description && { error: true, helperText: errors.Description.message })}
                      />
                    )}
                  />
                </Grid>
                <Grid item xs={12}>
                  <Controller
                    name='Details'
                    control={control}
                    rules={{ required: true }}
                    render={({ field }) => (
                      <CustomTextField
                        {...field}
                        fullWidth
                        label='Detalles'
                        placeholder='Detalles'
                        id='form-validation-scheme-password'
                        multiline
                        rows={4}
                        {...(errors.Details && { error: true, helperText: errors.Details.message })}
                      />
                    )}
                  />
                </Grid>
                <Grid item xs={12} className='flex gap-4 justify-end'>
                  <Button variant='tonal' color='secondary' type='reset' onClick={() => handleClose()} disabled={isLoading}>
                    Cancelar
                  </Button>
                  <Button variant='contained' type='submit' disabled={isLoading}>
                    Guardar
                  </Button>
                </Grid>
              </Grid>
            </form>
          </CardContent>
        </Card>
      </DialogContent>

      {/* <DialogActions>
        <Button onClick={handleClose}>Disagree</Button>
        <Button onClick={handleClose} autoFocus>
          Agree
        </Button>
      </DialogActions> */}
    </Dialog>
  )
};

export default NewInternalServiceRequestForm;
