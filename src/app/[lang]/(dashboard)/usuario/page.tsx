"use client";

import React from 'react';
import { Grid, Paper, TextField, Typography } from "@mui/material";

const valor = JSON.parse(localStorage.getItem('Values')!)

const usuarios = () => {
    return (
        <Paper elevation={3} sx={{ padding: 3, borderRadius: 2 }}>
            <Typography variant="h4" gutterBottom>
                Información del Usuario
            </Typography>
            <br />
            <Grid container spacing={2}>
                <Grid item xs={12} md={4}>
                    <TextField
                        label="Rol"
                        value={valor.nombreRol}
                        fullWidth
                        InputProps={{ readOnly: true }}
                    />
                </Grid>
                <Grid item xs={12} md={4}>
                    <TextField
                        label="Correo"
                        value={valor.correo}
                        fullWidth
                        InputProps={{ readOnly: true }}
                    />
                </Grid>
                <Grid item xs={12} md={4}>
                    <TextField
                        label="Nombre de Usuario"
                        value={valor.empresaName}
                        fullWidth
                        InputProps={{ readOnly: true }}
                    />
                </Grid>
            </Grid>
        </Paper>
    );
};



export default usuarios;
