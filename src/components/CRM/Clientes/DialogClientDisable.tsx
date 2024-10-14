// React Imports
// import { useState } from 'react'

// MUI Imports
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import DialogContentText from '@mui/material/DialogContentText'
import type { ClientesInfo } from '@/types/apps/CRM/ClientesTableTypes'
import { DisableClient } from '@/libs/CRMApi/ClientesRequestApi'

interface props {
    ClientData?: ClientesInfo
    OpenDisableDialog: boolean
    CloseDisableDialog: (val: boolean) => void
}

const DialogClientDisable: React.FC<props> = ({ ClientData, OpenDisableDialog, CloseDisableDialog }: props) => {
    // States
    // const [open, setOpen] = useState<boolean>(false)

    // const handleClickOpen = () => setOpen(true)

    const handleClose = () => {
        //setOpen(false)
        CloseDisableDialog(false)
    }

    const handleConfirm = () => {
        console.log("ClientData: ", ClientData)
        DisableClient({
            ClientCode: ClientData?.clientCode,
            Blocked: 1
        })

        CloseDisableDialog(false)
    }

    return (
        <>
            <Dialog
                open={OpenDisableDialog}
                onClose={handleClose}
                aria-labelledby='alert-dialog-title'
                aria-describedby='alert-dialog-description'
            >
                <DialogTitle id='alert-dialog-title'>¿ Esta seguro que desea Deshabilitar este Cliente ?</DialogTitle>
                <DialogContent>
                    <DialogContentText id='alert-dialog-description'>
                        Al oprimir Deshabilitar esta confirmando a que se bloquee el cliente seleccionado en el sistema navision.
                    </DialogContentText>
                </DialogContent>
                <DialogActions className='dialog-actions-dense'>
                    <Button onClick={handleClose}>Cancelar</Button>
                    <Button onClick={handleConfirm}>Deshabilitar</Button>
                </DialogActions>
            </Dialog>
        </>
    )
}

export default DialogClientDisable
