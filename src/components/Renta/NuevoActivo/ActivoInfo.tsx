'use client'

// React Imports

// MUI Imports
import Card from '@mui/material/Card'
import CardHeader from '@mui/material/CardHeader'
import CardContent from '@mui/material/CardContent'
import Grid from '@mui/material/Grid'

// Third-party Imports
import { toast } from 'react-toastify'
import { useForm, Controller } from 'react-hook-form'

// Components Imports
import CustomTextField from '@core/components/mui/TextField'
import { InputLabel } from '@mui/material'
import AppReactDraftWysiwyg from '@/libs/styles/AppReactDraftWysiwyg'
import { useState } from 'react'
import { EditorState } from 'draft-js'

// Styled Component Imports

type FormValues = {
    name: string
    serial: string
    reference: string
    description: string
}

const ActivoInfo = () => {
    // Hooks
    const {
        control,
        handleSubmit,
        formState: { errors }
    } = useForm<FormValues>({
        defaultValues: {
            name: '',
            serial: '',
            reference: '',
            description: ''
        }
    })

    const onSubmit = () => toast.success('Form Submitted')
    const [descriptionValue,] = useState(EditorState.createEmpty())

    return (
        <Card>
            <CardHeader title='Informacion del activo' titleTypographyProps={{ fontSize: 16 }} />
            <CardContent>
                <form onSubmit={handleSubmit(onSubmit)}>
                    <Grid container spacing={6}>
                        <Grid item xs={12} sm={6}>
                            <Controller
                                name='name'
                                control={control}
                                rules={{ required: true }}
                                render={({ field }) => (
                                    <CustomTextField
                                        {...field}
                                        fullWidth
                                        label='Nombre'
                                        placeholder='Product Title'
                                        {...(errors.name && { error: true, helperText: 'Este campo es obligatorio.' })}
                                    />
                                )}
                            />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <Controller
                                name='serial'
                                control={control}
                                rules={{ required: true }}
                                render={({ field }) => (
                                    <CustomTextField
                                        {...field}
                                        fullWidth
                                        label='Serial/Codigo de Barra'
                                        placeholder='0123-4567'
                                        {...(errors.serial && { error: true, helperText: 'Este campo es obligatorio.' })}
                                    />
                                )}
                            />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <Controller
                                name='reference'
                                control={control}
                                rules={{ required: true }}
                                render={({ field }) => (
                                    <CustomTextField
                                        {...field}
                                        fullWidth
                                        label='Referencia/Placa/Numero'
                                        placeholder='Product Title'
                                        {...(errors.reference && { error: true, helperText: 'Este campo es obligatorio.' })}
                                    />
                                )}
                            />
                        </Grid>
                        <Grid item xs={12}>
                            <div className='flex items-center justify-between'>
                                <div className='flex flex-col gap-2'>
                                    <InputLabel htmlFor='invoice-note' className='inline-flex mbe-1 text-textPrimary'>
                                        {`Description (Optional)`}
                                    </InputLabel>
                                    <AppReactDraftWysiwyg
                                        editorState={descriptionValue}
                                        onEditorStateChange={() => { }}
                                    />
                                </div>
                            </div>
                        </Grid>
                    </Grid>
                </form>
            </CardContent>
        </Card>
    )
}

export default ActivoInfo
