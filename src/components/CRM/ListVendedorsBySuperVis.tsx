import React, { useEffect, useState } from 'react';
import CustomTextField from '@/@core/components/mui/TextField';
import { MenuItem } from '@mui/material';
import { GetSellers } from '@/libs/CRMApi/ProspectosRequestApi';

type Props = {
    getIdVendedor: (Sellerid: string) => void;
    idSupVendedor: String
};

function ListVendedorsBySuperVis({ getIdVendedor, idSupVendedor }: Props) {
    const valor = JSON.parse(localStorage.getItem('Values')!);
    const defaultSellerId = String(valor.sellerId).length === 1 ? `0${valor.sellerId}` : String(valor.sellerId);

    const [firstData, setfirstData] = useState<any[]>([]);
    const [seller, setSeller] = useState(defaultSellerId);

    useEffect(() => {
        GetSellers(valor.sellerId).then(response => {
            if (Array.isArray(response)) {
                setfirstData(response);
            }
        });
    }, [valor.sellerId]);

    useEffect(() => {
        GetSellers(idSupVendedor).then(response => {
            if (Array.isArray(response)) {
                setfirstData(response);
            }
        });
    }, [idSupVendedor]);

    useEffect(() => {
        getIdVendedor(seller)
    }, [seller])

    return (
        <>
            <CustomTextField select value={seller} onChange={e => setSeller(e.target.value)} className='is-[210px]'>
                {/* <MenuItem key={'0'} value="0">
                    Todos los Vendedores
                </MenuItem> */}
                {firstData.map((option, index) => (
                    <MenuItem key={`${option.sellerId}-${index}`} value={option.sellerId}>
                        {option.nombre}
                    </MenuItem>
                ))}
            </CustomTextField>
        </>
    );
}

export default ListVendedorsBySuperVis;
