// Component Imports
import Providers from '@components/Providers'
import BlankLayout from '@layouts/BlankLayout'
import OrdensDetails from '@views/OrdensDetails'

// Util Imports
import {  getSystemMode } from '@core/utils/serverHelpers'

const Ordens = () => {
  // Vars
  const direction = 'ltr'
  const systemMode = getSystemMode()

  return (
    <Providers direction={direction}>
      <BlankLayout systemMode={systemMode}>
        <OrdensDetails />
      </BlankLayout>
    </Providers>
  )
}

export default Ordens
