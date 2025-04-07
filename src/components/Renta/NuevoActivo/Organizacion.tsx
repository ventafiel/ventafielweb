'use client'

// React Imports
import { useState } from 'react'

// MUI Imports
import Card from '@mui/material/Card'
import Grid from '@mui/material/Grid'
import CardHeader from '@mui/material/CardHeader'
import CardContent from '@mui/material/CardContent'
import IconButton from '@mui/material/IconButton'
import AddIcon from '@mui/icons-material/Add'

// Components Imports
import CustomTextField from '@core/components/mui/TextField'

// Styled Component Imports
import { MenuItem, Typography } from '@mui/material'

interface Props {
    onCategoriaChange: (value: number) => void
}

const Organizacion = ({ onCategoriaChange }: Props) => {
    const [categoria, setCategoria] = useState(0)

    return (
        <Card>
            <CardHeader title='Organización' titleTypographyProps={{ fontSize: 16 }} />
            <CardContent>
                <Grid container spacing={2} alignItems="center">

                    <Grid item xs={12} sm={12}>
                        <Typography variant="h6" fontSize={14}>Categoría</Typography>
                    </Grid>
                    <Grid item xs={10} sm={10} display="flex" alignItems="center">

                        <CustomTextField
                            fullWidth
                            select
                            placeholder="Select Category"
                            value={categoria}
                            onChange={(e) => {
                                setCategoria(Number(e.target.value));
                                onCategoriaChange(Number(e.target.value))
                            }}
                        >
                            <MenuItem value={0}>Seleccione una categoría</MenuItem>

                        </CustomTextField>

                    </Grid>
                    <Grid item xs={2} sm={2} display="flex" justifyContent="center" alignItems="center">
                        <IconButton
                            sx={{
                                backgroundColor: "#E3E7FF",
                                color: "#6371F7",
                                "&:hover": { backgroundColor: "#D0D8FF" },
                                borderRadius: 1,
                                width: 40,
                                height: 40,
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                            }}
                        >
                            <AddIcon />
                        </IconButton>
                    </Grid>
                </Grid>

            </CardContent>
        </Card>
    )
}

export default Organizacion
