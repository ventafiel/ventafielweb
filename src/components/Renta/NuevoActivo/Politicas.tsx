import CustomTextField from '@/@core/components/mui/TextField';
import { Card, CardContent, CardHeader } from '@mui/material';
import { useState } from 'react';

interface Props {
    onPoliticasChange: (value: string) => void;
    readOnly?: boolean;
}

const Politicas = ({ onPoliticasChange, readOnly = false }: Props) => {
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
                    disabled={readOnly}
                />
            </CardContent>
        </Card>
    );
};

export default Politicas;
