'use client'

import React, { useState } from 'react'
import TarjetaCards from './TarjetaCards'
import TarjetaTable from './TarjetaTable'
import Navigation from './Navigation'
import type { SystemMode } from '@/@core/types'


const Tarjetas = ({ serverMode }: { serverMode: SystemMode }) => {
    const [visible, setVisible] = useState<boolean>(true)

    return (
        (visible) ?
            <>
                <TarjetaCards />
                <TarjetaTable visible={setVisible} />
            </>
            :
            <>
                <div className='mt-5'>
                    <Navigation serverMode={serverMode} />
                </div>
            </>
    )
}

export default Tarjetas;
