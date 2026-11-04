'use client'

import { useState } from 'react'

import Box from '@mui/material/Box'
import Tab from '@mui/material/Tab'
import Tabs from '@mui/material/Tabs'

import BannerTable from './BannerPage'
import OnboardingTable from './OnboardingTable'

// Agrupa Banner y Onboarding dentro de la misma opcion del menu.
export default function BannerNavigation() {
  const [tab, setTab] = useState('banner')

  return (
    <Box>
      <Tabs
        value={tab}
        onChange={(_, value: string) => setTab(value)}
        aria-label='Contenido promocional'
        sx={{ borderBottom: 1, borderColor: 'divider', mb: 5 }}
      >
        <Tab value='banner' label='Banner' id='banner-tab' aria-controls='banner-panel' />
        <Tab value='onboarding' label='Onboarding' id='onboarding-tab' aria-controls='onboarding-panel' />
      </Tabs>
      <Box role='tabpanel' id='banner-panel' aria-labelledby='banner-tab' hidden={tab !== 'banner'}>
        <BannerTable />
      </Box>
      {tab === 'onboarding' && (
        <Box role='tabpanel' id='onboarding-panel' aria-labelledby='onboarding-tab'>
          <OnboardingTable />
        </Box>
      )}
    </Box>
  )
}
