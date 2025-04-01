import Tarjetas from '@/components/LineaDeCredito/Cliente/Tarjetas/Tarjetas'

import { getServerMode } from '@/@core/utils/serverHelpers'

export default function CreditLine() {
    const serverMode = getServerMode();

    return (
        <>
            <Tarjetas serverMode={serverMode} />
        </>
    )
}
