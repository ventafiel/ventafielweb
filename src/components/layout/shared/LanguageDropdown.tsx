'use client'

// React Imports
import { useRef, useState, useEffect } from 'react'

// Next Imports
import Link from 'next/link'
import { usePathname, useParams, useSearchParams } from 'next/navigation'

// MUI Imports
import IconButton from '@mui/material/IconButton'
import Popper from '@mui/material/Popper'
import Fade from '@mui/material/Fade'
import Paper from '@mui/material/Paper'
import ClickAwayListener from '@mui/material/ClickAwayListener'
import MenuList from '@mui/material/MenuList'
import MenuItem from '@mui/material/MenuItem'

// Type Imports
import type { Locale } from '@configs/i18n'

// Hook Imports
import { useSettings } from '@core/hooks/useSettings'
import Cookies from 'js-cookie'

type LanguageDataType = {
  langCode: Locale
  langName: string
  flagIcon: string // Path to the flag icon
}

const getLocalePath = (pathName: string, locale: string, queryString?: string) => {
  if (!pathName) return '/'
  const segments = pathName.split('/')

  segments[1] = locale

  const localizedPath = segments.join('/')

  return queryString ? `${localizedPath}?${queryString}` : localizedPath
}

// Vars
const languageData: LanguageDataType[] = [
  {
    langCode: 'es',
    langName: 'Español',
    flagIcon: 'https://flagcdn.com/w320/es.png'
  },
  {
    langCode: 'en',
    langName: 'English',
    flagIcon: 'https://flagcdn.com/w320/us.png'
  },
  {
    langCode: 'fr',
    langName: 'French',
    flagIcon: 'https://flagcdn.com/w320/fr.png'
  },

  {
    langCode: 'ar',
    langName: 'Arabic',
    flagIcon: 'https://flagcdn.com/w320/sa.png'
  },
  {
    langCode: 'cn',
    langName: 'Chinese',
    flagIcon: 'https://flagcdn.com/w320/cn.png'
  }
]

const LanguageDropdown = () => {
  // States
  const [open, setOpen] = useState(false)
  const [selectedLang, setSelectedLang] = useState<LanguageDataType | null>(null)

  // Refs
  const anchorRef = useRef<HTMLButtonElement>(null)

  // Hooks
  const pathName = usePathname()
  const searchParams = useSearchParams()
  const { settings } = useSettings()
  const { lang } = useParams()
  const queryString = searchParams.toString()

  useEffect(() => {
    // Set the initial selected language based on the current locale
    const currentLang = languageData.find(locale => locale.langCode === lang)

    setSelectedLang(currentLang || languageData[0])
  }, [lang])

  const handleClose = () => {
    setOpen(false)
  }

  const handleToggle = () => {
    setOpen(prevOpen => !prevOpen)
  }

  const handleSelectLanguage = (locale: LanguageDataType) => {
    setSelectedLang(locale)
    Cookies.set('language-selected', locale.langCode, { expires: 7 });
    handleClose()
  }

  return (
    <>
      <IconButton ref={anchorRef} onClick={handleToggle} className='text-textPrimary'>
        {selectedLang && (
          <img
            src={selectedLang.flagIcon}
            alt={selectedLang.langName}
            width={24}
            height={24}
            style={{ borderRadius: '4px' }}
          />
        )}
      </IconButton>
      <Popper
        open={open}
        transition
        disablePortal
        placement='bottom-start'
        anchorEl={anchorRef.current}
        className='min-is-[160px] !mbs-3 z-[1]'
      >
        {({ TransitionProps, placement }) => (
          <Fade
            {...TransitionProps}
            style={{ transformOrigin: placement === 'bottom-start' ? 'left top' : 'right top' }}
          >
            <Paper className={settings.skin === 'bordered' ? 'border shadow-none' : 'shadow-lg'}>
              <ClickAwayListener onClickAway={handleClose}>
                <MenuList onKeyDown={handleClose}>
                  {languageData.map(locale => (
                    <MenuItem
                      key={locale.langCode}
                      component={Link}
                      href={getLocalePath(pathName, locale.langCode, queryString)}
                      onClick={() => handleSelectLanguage(locale)}
                      selected={lang === locale.langCode}
                    >
                      <img
                        src={locale.flagIcon}
                        alt={locale.langName}
                        style={{ marginRight: 8, width: 30, height: 20 }}
                      />
                      {locale.langName}
                    </MenuItem>
                  ))}
                </MenuList>
              </ClickAwayListener>
            </Paper>
          </Fade>
        )}
      </Popper>
    </>
  )
}

export default LanguageDropdown
