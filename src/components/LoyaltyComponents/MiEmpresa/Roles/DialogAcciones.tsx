import DialogCloseButton from '@/components/utils/DialogCloseButton'
import type { Acciones } from '@/types/apps/MiEmpresa/RolesTypes'
import { Box, CardContent, Checkbox, Dialog, DialogTitle, TableCell, TableRow, Typography } from '@mui/material'
import React, { } from 'react'

type Props = {
    open: boolean
    handleClose: () => void
    acciones: Acciones[]
}


const DialogConfigRoles = ({ open, handleClose, acciones }: Props) => {

    return (
        <Dialog onClose={handleClose} open={open} maxWidth="md" sx={{ '& .MuiDialog-paper': { overflowX: 'hidden', overflowY: 'hidden' } }}>
            <DialogTitle>
                <Typography variant="h4" align="center">
                    Acciones del acceso
                </Typography>
                <DialogCloseButton onClick={handleClose} />
            </DialogTitle>
            <CardContent>
                <TableRow>
                    {acciones.length > 0 ? (
                        acciones.map((accion) => (
                            <TableCell key={accion.accionid} sx={{ padding: '4px', textAlign: 'center' }}>
                                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <Typography variant="h6" sx={{ marginRight: '8px' }}>
                                        {accion.nombre}
                                    </Typography>
                                    <Checkbox
                                        size="small"
                                        checked={accion.isActive}
                                        onChange={() => { }}
                                    />
                                </Box>
                            </TableCell>
                        ))
                    ) : (
                        <Box sx={{ padding: '16px', textAlign: 'center' }}>
                            <Typography variant="body1">No hay acciones disponibles</Typography>
                        </Box>
                    )}
                </TableRow>
            </CardContent>
        </Dialog >
    )
}

export default DialogConfigRoles
