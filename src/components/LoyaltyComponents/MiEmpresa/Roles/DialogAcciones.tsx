import DialogCloseButton from '@/components/utils/DialogCloseButton'
import type { Acciones } from '@/types/apps/MiEmpresa/RolesTypes'
import { Box, CardContent, Checkbox, Dialog, DialogTitle, Typography } from '@mui/material'
import React from 'react'

type Props = {
    open: boolean
    handleClose: () => void
    acciones: Acciones[]
    setAcciones: (acciones: Acciones[]) => void
}

const DialogConfigRoles = ({ open, handleClose, acciones, setAcciones }: Props) => {
    const handleCheck = (accionId: number) => {
        const updatedAcciones = acciones.map(accion =>
            accion.accionid === accionId ? { ...accion, isActive: !accion.isActive } : accion
        );

        setAcciones(updatedAcciones);
    };

    return (
        <Dialog onClose={handleClose} open={open} maxWidth="md" sx={{ '& .MuiDialog-paper': { overflowX: 'hidden', overflowY: 'hidden' } }}>
            <DialogTitle>
                <Typography variant="h5" align="center">
                    Acciones del acceso
                </Typography>
                <DialogCloseButton onClick={handleClose} />
            </DialogTitle>
            <CardContent>
                {acciones.length > 0 ? (
                    acciones.map((accion) => (
                        <Box key={accion.accionid} sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                            <Typography variant="h6" sx={{ marginRight: '8px' }}>
                                {accion.nombre}
                            </Typography>
                            <Checkbox
                                size="small"
                                checked={accion.isActive}
                                onChange={() => handleCheck(accion.accionid)}
                            />
                        </Box>
                    ))
                ) : (
                    <Box sx={{ padding: '16px', textAlign: 'center' }}>
                        <Typography variant="body1">No hay acciones disponibles</Typography>
                    </Box>
                )}
            </CardContent>
        </Dialog>
    )
}

export default DialogConfigRoles
