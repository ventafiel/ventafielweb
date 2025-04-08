'use client'

// React Imports

// MUI Imports
import Card from '@mui/material/Card'
import CardHeader from '@mui/material/CardHeader'
import CardContent from '@mui/material/CardContent'
import Grid from '@mui/material/Grid'

// Components Imports
import CustomTextField from '@core/components/mui/TextField'
import { InputLabel } from '@mui/material'
import AppReactDraftWysiwyg from '@/libs/styles/AppReactDraftWysiwyg'
import { useState, useEffect } from 'react'
import { EditorState } from 'draft-js'

// Styled Component Imports

type props = {
    onNameChange: (value: string) => void
    onSerialChange: (value: string) => void
    onReferenceChange: (value: string) => void
    onDescriptionChange: (value: string) => void
}

const ActivoInfo = ({ onNameChange, onSerialChange, onReferenceChange, onDescriptionChange }: props) => {
    // Hooks
    const [name, setName] = useState('')
    const [serial, setSerial] = useState('')
    const [reference, setReference] = useState('')
    const [descriptionValue, setDescriptionValue] = useState(EditorState.createEmpty())

    useEffect(() => {
        onNameChange(name)
    }, [name, onNameChange])

    useEffect(() => {
        onSerialChange(serial)
    }, [serial, onSerialChange])

    useEffect(() => {
        onReferenceChange(reference)
    }, [reference, onReferenceChange])

    useEffect(() => {
        onDescriptionChange(descriptionValue.getCurrentContent().getPlainText())
    }, [descriptionValue, onDescriptionChange])


    return (
        <Card>
            <CardHeader title='Informacion del activo' titleTypographyProps={{ fontSize: 16 }} />
            <CardContent>
                <Grid container spacing={6}>
                    <Grid item xs={12} sm={6}>
                        <CustomTextField
                            fullWidth
                            label='Nombre'
                            placeholder='Product Title'
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                        />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                        <CustomTextField
                            fullWidth
                            label='Serial/Codigo de Barra'
                            placeholder='0123-4567'
                            value={serial}
                            onChange={(e) => setSerial(e.target.value)}
                        />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                        <CustomTextField
                            fullWidth
                            label='Referencia/Placa/Numero'
                            placeholder='Product Title'
                            value={reference}
                            onChange={(e) => setReference(e.target.value)}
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
                                    onEditorStateChange={setDescriptionValue}
                                />
                            </div>
                        </div>
                    </Grid>
                </Grid>
            </CardContent>
        </Card>
    )
}

export default ActivoInfo
