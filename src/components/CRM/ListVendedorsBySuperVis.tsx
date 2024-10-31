import React, { useEffect, useState } from 'react';
import CustomTextField from '@/@core/components/mui/TextField';
import { MenuItem } from '@mui/material';

//import { GetSellers } from '@/libs/CRMApi/ProspectosRequestApi';

import CustomAvatar from '@/@core/components/mui/Avatar';
import { GetFilterVendedorBySupervisorId } from '@/libs/CRMApi/VendedoresRequest';

type Props = {
    getIdVendedor: (Sellerid: string) => void;
    idSupVendedor: String
};

function ListVendedorsBySuperVis({ getIdVendedor, idSupVendedor }: Props) {
    const valor = JSON.parse(localStorage.getItem('Values')!);

    //const defaultSellerId = String(valor.sellerId).length === 1 ? `0${valor.sellerId}` : String(valor.sellerId);

    const [firstData, setfirstData] = useState<any[]>([]);
    const [seller, setSeller] = useState('0');
    const userInfo = JSON.parse(localStorage.getItem("Values")!)

    useEffect(() => {
        GetFilterVendedorBySupervisorId(valor.sellerId).then(response => {
            if (Array.isArray(response)) {
                setfirstData(response);
            }
        });
    }, [valor.sellerId]);

    useEffect(() => {

        setSeller('0')

        GetFilterVendedorBySupervisorId(idSupVendedor).then(response => {
            if (Array.isArray(response)) {
                setfirstData(response);
            }
        });
    }, [idSupVendedor]);

    useEffect(() => {
        getIdVendedor(seller)
    }, [seller])

    const getFilterAvatar = (params: Pick<any, 'avatar'>) => {
        const { avatar } = params

        return <CustomAvatar src={avatar} size={22} />
    }

    return (
        <>
            <CustomTextField select value={seller} onChange={e => setSeller(e.target.value)} className='is-[210px]'>
                {userInfo.correo == "abalaguer@tennosbusiness.com" &&
                    <MenuItem key={'0'} value="0">
                        Todos los Vendedores
                    </MenuItem>}
                {firstData.map((option, index) => (
                    <MenuItem key={`${option.sellerId}-${index}`} value={option.sellerId}>
                        <div className='flex items-center'>
                            <div className='mr-2'>
                                {getFilterAvatar({ avatar: option.foto })}
                            </div>
                            <span>{option.nombre}</span>
                        </div>
                    </MenuItem>
                ))}
            </CustomTextField>
        </>
    );
}

export default ListVendedorsBySuperVis;
