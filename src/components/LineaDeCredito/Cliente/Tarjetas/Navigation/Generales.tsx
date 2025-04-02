import React from 'react'
import FormValidationBasic from '../FormValidationBasic'

import type { SystemMode } from '@/@core/types'

const Generales = ({ serverMode }: { serverMode: SystemMode }) => {
    return (
        <>
            <FormValidationBasic serverMode={serverMode} />
        </>
    )
}

export default Generales
