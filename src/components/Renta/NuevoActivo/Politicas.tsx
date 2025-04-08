import CustomTextField from '@/@core/components/mui/TextField';
import { Card, CardContent, CardHeader } from '@mui/material';
import { useState } from 'react';

interface Props {
    onPoliticasChange: (value: string) => void;
}

const Politicas = ({ onPoliticasChange }: Props) => {
    const [politicas, setPoliticas] = useState<string>('');

    return (
        <Card>
            <CardHeader
                title='Politicas de renta/cancelacion/devolucion'
                titleTypographyProps={{ fontSize: 16 }}
            />
            <CardContent
            >
                <CustomTextField
                    rows={8}
                    fullWidth
                    multiline
                    value={politicas}
                    onChange={(e) => {
                        setPoliticas(e.target.value);
                        onPoliticasChange(String(e.target.value));
                    }}

                />
            </CardContent>
        </Card>
    );
};

export default Politicas;
