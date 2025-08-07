import React from 'react';
import { Menu, MenuItem } from '@mui/material';
import type { OrdenRenta } from '@/types/apps/Renta/Clientes';

interface OrderStatusMenuProps {
    anchorEl: HTMLElement | null;
    open: boolean;
    onClose: () => void;
    rowData: OrdenRenta;
    data: OrdenRenta[];
    setData: React.Dispatch<React.SetStateAction<OrdenRenta[]>>;
}

const OrderStatusMenu: React.FC<OrderStatusMenuProps> = ({
    anchorEl,
    open,
    onClose,
    rowData,
    data,
    setData
}) => {
    const updateStatus = (newStatus: string) => {
        const updatedData = data.map(item => {
            if (item === rowData) {
                return { ...item, status: newStatus };
            }

            return item;
        });

        setData(updatedData);
        onClose();
    };

    const statusOptions = [
        {
            status: 'Listo para Recoger',
            className: 'bg-[#d6f4f7] text-[#00bad1]'
        },
        {
            status: 'En salida para Entrega',
            className: 'bg-[#d2dcff] text-[#436cff]'
        },
        {
            status: 'Despachado',
            className: 'bg-[#ffefe1] text-[#ff9f43]'
        },
        {
            status: 'Entregado',
            className: 'bg-[#dcf6e8] text-[#28c76f]'
        }
    ];

    return (
        <Menu 
            anchorEl={anchorEl} 
            open={open} 
            onClose={onClose} 
            onMouseLeave={onClose}
        >
            {statusOptions.map((option) => (
                <MenuItem
                    key={option.status}
                    onClick={() => updateStatus(option.status)}
                    className={option.className}
                >
                    {option.status}
                </MenuItem>
            ))}
        </Menu>
    );
};

export default OrderStatusMenu;
