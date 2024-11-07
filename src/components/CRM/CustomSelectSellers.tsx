import React, { useEffect, useState } from 'react'
import { GetFilterVendedorBySupervisorId } from '@/libs/CRMApi/VendedoresRequest'
import type { SellerType } from '@/types/apps/CRM/VendedoresTableTypes'
import CustomTextField from '@/@core/components/mui/TextField'
import { MenuItem } from '@mui/material'
import CustomAvatar from '@/@core/components/mui/Avatar'



function CustomSelectSellers({ supervisor, onSellerSelect, sellerIprop }: { supervisor: number, onSellerSelect: (sellerId: string) => void, sellerIprop: any }) {
    const [data, setData] = useState<Array<SellerType>>([])
    const [sellerId, setSellerId] = useState<string>(sellerIprop)

    const getFilterAvatar = (params: Pick<any, 'avatar'>) => {
        const { avatar } = params

        return <CustomAvatar src={avatar} size={22} />
    }

    useEffect(() => {
        setSellerId("todos")
        GetFilterVendedorBySupervisorId(supervisor)
            .then(response => {
                if (Array.isArray(response)) {
                    setData(response)
                }
            })
    }, [supervisor])

    useEffect(() => {
        setSellerId(sellerIprop)
    }, [sellerIprop])


    const handleSellerChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const selectedSellerId = e.target.value

        setSellerId(selectedSellerId)
        const sellerId = String(selectedSellerId).length == 1 ? `0${selectedSellerId}` : String(selectedSellerId)

        if (sellerId != "todos") {

            onSellerSelect(sellerId)

        } else {

            onSellerSelect("0")

        }
    }


    return (
        <>
            <CustomTextField select value={sellerId} onChange={handleSellerChange} className='is-[250px]'>
                {/* <MenuItem value="todos">
                    Todos los Vendedores
                </MenuItem> */}
                {data.map(option => (
                    <MenuItem key={option.usuarioid} value={option.sellerId}>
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
    )
}

export default CustomSelectSellers
