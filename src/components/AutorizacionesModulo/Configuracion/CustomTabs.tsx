'use client'

import React from 'react'
import { Box } from '@mui/material'

interface CustomTabsProps {
  tabs: string[]
  activeTab: number
  onChange: (index: number) => void
}

const CustomTabs: React.FC<CustomTabsProps> = ({ tabs, activeTab, onChange }) => {
  return (
    <Box
      sx={{
        width: '100%',
        boxShadow: '0px 2px 6px rgba(115, 103, 240, 0.30)',
        overflow: 'hidden',
        borderRadius: '6px',
        display: 'inline-flex',
        justifyContent: 'flex-start',
        alignItems: 'center',
        mb: 3
      }}
    >
      {tabs.map((tab, index) => (
        <React.Fragment key={index}>
          <Box
            onClick={() => onChange(index)}
            sx={{
              background:
                activeTab === index
                  ? 'linear-gradient(0deg, rgba(0, 0, 0, 0.20) 0%, rgba(0, 0, 0, 0.20) 100%), var(--Main-Color-myPrimaryColor, #436CFF)'
                  : '#436CFF',
              overflow: 'hidden',
              display: 'inline-flex',
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'center',
              cursor: 'pointer',
              transition: 'all 0.3s ease',
              borderRadius: index === 0 ? '6px 0 0 6px' : index === tabs.length - 1 ? '0 6px 6px 0' : '0',
              '&:hover': {
                background:
                  activeTab === index
                    ? 'linear-gradient(0deg, rgba(0, 0, 0, 0.20) 0%, rgba(0, 0, 0, 0.20) 100%), var(--Main-Color-myPrimaryColor, #436CFF)'
                    : 'linear-gradient(0deg, rgba(0, 0, 0, 0.10) 0%, rgba(0, 0, 0, 0.10) 100%), #436CFF'
              }
            }}
          >
            <Box
              sx={{
                px: activeTab === index ? '19.5px' : '20px',
                py: activeTab === index ? '7.5px' : '8px',
                overflow: 'hidden',
                display: 'inline-flex',
                justifyContent: 'center',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              <Box
                component="span"
                sx={{
                  color: 'var(--Misc-bg-white, white)',
                  fontSize: '15px',
                  fontFamily: 'Public Sans',
                  fontWeight: '500',
                  textTransform: 'capitalize',
                  lineHeight: '22px',
                  wordWrap: 'break-word'
                }}
              >
                {tab}
              </Box>
            </Box>
          </Box>

          {/* Separador entre tabs */}
          {index < tabs.length - 1 && (
            <Box
              sx={{
                width: '1px',
                height: '38px',
                background: 'var(--Main-Color-myPrimaryColor, #436CFF)',
                outline: '1px var(--Main-Color-myPrimaryColor, #436CFF) solid',
                outlineOffset: '-0.50px'
              }}
            />
          )}
        </React.Fragment>
      ))}
    </Box>
  )
}

export default CustomTabs
