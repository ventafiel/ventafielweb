import CustomTextField from '@/@core/components/mui/TextField';
import { Card, CardContent, CardHeader, Link } from '@mui/material';
import { Controller, useForm } from 'react-hook-form';


type FormValues = {
    name: string
    serial: string
    reference: string
    description: string
}

const Politicas = () => {
    // Hooks
    const {
        control,
    } = useForm<FormValues>({
        defaultValues: {
            name: '',
            serial: '',
            reference: '',
            description: ''
        }
    })


    return (
        <Card>
            <CardHeader
                title='Politicas de renta/cancelacion/devolucion'
                titleTypographyProps={{ fontSize: 16 }}
                action={
                    <Link href='#' underline='hover' fontSize={14}>
                        Add media from URL
                    </Link>
                }
            />
            <CardContent
                className=''
            >
                <Controller
                    name='description'
                    control={control}
                    render={({ field }) => (
                        <CustomTextField
                            {...field}
                            rows={8}
                            fullWidth
                            multiline

                        />
                    )}
                />
            </CardContent>
        </Card>
    );
};

export default Politicas;
