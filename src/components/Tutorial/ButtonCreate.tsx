import { Button } from "@mui/material"

const ButtonCreate = ({ handleOpenDrawer }: { handleOpenDrawer: () => void }) => {
    const valor = JSON.parse(localStorage.getItem('Userinfo')!)

    return (
        <>
            {
                valor.correo == "abalaguer@tennosbusiness.com" || valor.correo == "pruebaproveerdor@magycorp.com" ? (
                    <Button
                        variant='contained'
                        startIcon={<i className='tabler-plus' />}
                        className='w-[360px] mt-6'
                        onClick={() => {
                            handleOpenDrawer()
                        }}
                    >
                        Agregar un tutorial
                    </Button>
                ) : (
                    <></>
                )
            }

        </>
    )
}

export default ButtonCreate
