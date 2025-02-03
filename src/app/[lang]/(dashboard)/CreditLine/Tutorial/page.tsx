
'use client'

import FormValidationBasic from '@/components/LineaDeCredito/Provedor/Cliente/FormValidationBasic'
import Navigation from '@/components/LineaDeCredito/Provedor/Cliente/Navigation'

export default function CreditLine() {
    return (
        <div>
            <FormValidationBasic />
            <div className='mt-5'>
                <Navigation />
            </div>
        </div>
    )
}

