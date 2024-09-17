'use client'

// React Imports
import type { ReactElement } from 'react'

// Type Imports
import type { SystemMode } from '@core/types'

// Hook Imports
import { useSettings } from '@core/hooks/useSettings'
import useLayoutInit from '@core/hooks/useLayoutInit'

type LayoutWrapperCrmProps = {
  systemMode: SystemMode
  horizontalLayout: ReactElement
}

const LayoutWrapperCrm = (props: LayoutWrapperCrmProps) => {
  // Props
  const { systemMode, horizontalLayout } = props

  // Hooks
  const { settings } = useSettings()

  useLayoutInit(systemMode)

  // Return the layout based on the layout context
  return (
    <div className='flex flex-col flex-auto' data-skin={settings.skin}>
      { horizontalLayout }
    </div>
  )
}

export default LayoutWrapperCrm
