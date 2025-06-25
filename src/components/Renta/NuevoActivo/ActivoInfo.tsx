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
import { EditorState, ContentState } from 'draft-js'

// ✅ Agregar props iniciales
type props = {
    initialName?: string
    initialSerial?: string
    initialReference?: string
    initialDescription?: string
    onNameChange: (value: string) => void
    onSerialChange: (value: string) => void
    onReferenceChange: (value: string) => void
    onDescriptionChange: (value: string) => void
    readOnly?: boolean
}

const ActivoInfo = ({ 
    initialName = '',
    initialSerial = '',
    initialReference = '',
    initialDescription = '',
    onNameChange, 
    onSerialChange, 
    onReferenceChange, 
    onDescriptionChange,
    readOnly = false
}: props) => {
    
    const [name, setName] = useState(initialName)
    const [serial, setSerial] = useState(initialSerial)
    const [reference, setReference] = useState(initialReference)
    

    const [descriptionValue, setDescriptionValue] = useState(() => {
        if (initialDescription) {
            return EditorState.createWithContent(ContentState.createFromText(initialDescription))
        }

        return EditorState.createEmpty()
    })

    useEffect(() => {
        setName(initialName)
    }, [initialName])

    useEffect(() => {
        setSerial(initialSerial)
    }, [initialSerial])

    useEffect(() => {
        setReference(initialReference)
    }, [initialReference])

    useEffect(() => {
        if (initialDescription) {
            setDescriptionValue(EditorState.createWithContent(ContentState.createFromText(initialDescription)))
        }
    }, [initialDescription])

  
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
                            disabled={readOnly}
                        />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                        <CustomTextField
                            fullWidth
                            label='Serial/Codigo de Barra'
                            placeholder='0123-4567'
                            value={serial}
                            onChange={(e) => setSerial(e.target.value)}
                            disabled={readOnly}
                        />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                        <CustomTextField
                            fullWidth
                            label='Referencia/Placa/Numero'
                            placeholder='Product Title'
                            value={reference}
                            onChange={(e) => setReference(e.target.value)}
                            disabled={readOnly}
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
                                    readOnly={readOnly}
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