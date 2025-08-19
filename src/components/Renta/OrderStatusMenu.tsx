import React from 'react';
import { Menu, MenuItem } from '@mui/material';
import type { OrdenRenta } from '@/types/apps/Renta/Clientes';
import { UpdateOrder } from '@/libs/Renta/ordenes';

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
    const valor = JSON.parse(localStorage.getItem('Values')!)

    const updateStatus = async (newStatus: string) => {
        try {

            const statusMap: { [key: string]: number } = {
                'RESERVADA': 1,
                'PENDIENTE': 2,
                'PROCESO': 3,
                'CANCELADA': 4,
                'TERMINADA': 5
            };


            const updateData = {
                activoId: rowData.activoId,
                clienteId: rowData.clienteId,
                empresaId: rowData.empresaId || 0,
                fecha: rowData.fecha,
                monto: rowData.monto,
                descuento: rowData.descuento,
                desde: rowData.desde || new Date().toISOString(),
                hasta: rowData.hasta || new Date().toISOString(),
                factura: rowData.factura,
                status: statusMap[newStatus] || 0,
                notes: rowData.notes,
                usuarioid: valor.usuarioid
            };

            await UpdateOrder(rowData.id, updateData);


            const updatedData = data.map(item => {
                if (item === rowData) {
                    return { ...item, status: statusMap[newStatus] };
                }

                return item;
            });

            setData(updatedData);
            onClose();
            window.location.reload();
        } catch (error) {
            console.error('Error updating order status:', error);

            onClose();
        }
    };

    const statusOptions = [
        {
            status: 'RESERVADA',
            className: 'bg-[#d6f4f7] text-[#00bad1]'
        },
        {
            status: 'PENDIENTE',
            className: 'bg-[#d2dcff] text-[#436cff]'
        },
        {
            status: 'PROCESO',
            className: 'bg-[#ffefe1] text-[#ff9f43]'
        },
        {
            status: 'CANCELADA',
            className: 'bg-[#f0f0f0] text-[#888888]'
        },
        {
            status: 'TERMINADA',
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
