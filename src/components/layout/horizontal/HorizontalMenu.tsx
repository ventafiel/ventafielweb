// Do not remove this following 'use client' else SubMenu rendered in vertical menu on smaller screen will not work.
'use client'

// MUI Imports
import { useParams } from 'next/navigation'

import { useTheme } from '@mui/material/styles'

import type { getDictionary } from '@/utils/getDictionary'

// Type Imports
import type { VerticalMenuContextProps } from '@menu/components/vertical-menu/Menu'

// Component Imports
import HorizontalNav, { Menu, MenuItem } from '@menu/horizontal-menu'

import VerticalNavContent from './VerticalNavContent'

// Hook Imports
import useVerticalNav from '@menu/hooks/useVerticalNav'
import { useSettings } from '@core/hooks/useSettings'

// Styled Component Imports
import StyledHorizontalNavExpandIcon from '@menu/styles/horizontal/StyledHorizontalNavExpandIcon'
import StyledVerticalNavExpandIcon from '@menu/styles/vertical/StyledVerticalNavExpandIcon'

// Style Imports
import menuItemStyles from '@core/styles/horizontal/menuItemStyles'
import menuRootStyles from '@core/styles/horizontal/menuRootStyles'
import verticalNavigationCustomStyles from '@core/styles/vertical/navigationCustomStyles'
import verticalMenuItemStyles from '@core/styles/vertical/menuItemStyles'
import verticalMenuSectionStyles from '@core/styles/vertical/menuSectionStyles'

type RenderExpandIconProps = {
  level?: number
}

type RenderVerticalExpandIconProps = {
  open?: boolean
  transitionDuration?: VerticalMenuContextProps['transitionDuration']
}

const RenderExpandIcon = ({ level }: RenderExpandIconProps) => (
  <StyledHorizontalNavExpandIcon level={level}>
    <i className='tabler-chevron-right' />
  </StyledHorizontalNavExpandIcon>
)

const RenderVerticalExpandIcon = ({ open, transitionDuration }: RenderVerticalExpandIconProps) => (
  <StyledVerticalNavExpandIcon open={open} transitionDuration={transitionDuration}>
    <i className='tabler-chevron-right' />
  </StyledVerticalNavExpandIcon>
)

const HorizontalMenu = ({ dictionary }: { dictionary: Awaited<ReturnType<typeof getDictionary>> }) => {
  // Hooks
  const verticalNavOptions = useVerticalNav()
  const theme = useTheme()
  const { settings } = useSettings()
  const params = useParams()
  const { lang: locale } = params

  // Vars
  const { skin } = settings
  const { transitionDuration } = verticalNavOptions

  return (
    <HorizontalNav
      switchToVertical
      verticalNavContent={VerticalNavContent}
      verticalNavProps={{
        customStyles: verticalNavigationCustomStyles(verticalNavOptions, theme),
        backgroundColor:
          skin === 'bordered' ? 'var(--mui-palette-background-paper)' : 'var(--mui-palette-background-default)'
      }}
    >
      <Menu
        rootStyles={menuRootStyles(theme)}
        renderExpandIcon={({ level }) => <RenderExpandIcon level={level} />}
        menuItemStyles={menuItemStyles(settings, theme)}
        renderExpandedMenuItemIcon={{ icon: <i className='tabler-circle text-xs' /> }}
        popoutMenuOffset={{
          mainAxis: ({ level }) => (level && level > 0 ? 14 : 12),
          alignmentAxis: 0
        }}
        verticalMenuProps={{
          menuItemStyles: verticalMenuItemStyles(verticalNavOptions, theme, settings),
          renderExpandIcon: ({ open }) => (
            <RenderVerticalExpandIcon open={open} transitionDuration={transitionDuration} />
          ),
          renderExpandedMenuItemIcon: { icon: <i className='tabler-circle text-xs' /> },
          menuSectionStyles: verticalMenuSectionStyles(verticalNavOptions, theme)
        }}
      >
        {/* <MenuSection label={dictionary['navigation'].Productos}> */}
        <MenuItem href={`/${locale}/home`} icon={<i className='tabler-heart' />}>
          {dictionary['navigation'].Fidelizacion}
        </MenuItem>
        <MenuItem href={`/${locale}/about`} icon={<i className='tabler-credit-card' />}>
          {dictionary['navigation'].GiftCard}
        </MenuItem>
        <MenuItem href={`/${locale}/about`} icon={<i className='tabler-discount' />}>
          {dictionary['navigation'].Ofertas}
        </MenuItem>
        <MenuItem href={`/${locale}/about`} icon={<i className='tabler-shopping-cart' />}>
          {dictionary['navigation'].Compras}
        </MenuItem>
        <MenuItem href={`/${locale}/about`} icon={<i className='tabler-users' />}>
          {dictionary['navigation'].Referimientos}
        </MenuItem>
        <MenuItem href={`/${locale}/about`} icon={<i className='tabler-chart-line' />}>
          {dictionary['navigation'].Linesacredito}
        </MenuItem>
        <MenuItem href={`/${locale}/about`} icon={<i className='tabler-square-check' />}>
          {dictionary['navigation'].Comprobantes}
        </MenuItem>
        <MenuItem href={`/${locale}/about`} icon={<i className='tabler-ticket' />}>
          {dictionary['navigation'].Tickets}
        </MenuItem>
        {/* </MenuSection> */}
        {/* <MenuSection label={dictionary['navigation'].Administracion}> */}
        <MenuItem href={`/${locale}/about`} icon={<i className='tabler-user-search' />}>
          {dictionary['navigation'].MiEmpresa}
        </MenuItem>
        <MenuItem href={`/${locale}/about`} icon={<i className='tabler-logout' />}>
          {dictionary['navigation'].Salir}
        </MenuItem>
        {/* </MenuSection> */}
        {/* <MenuItem href={`/${locale}/home`} icon={<i className='tabler-smart-home' />}>
          {dictionary['navigation'].home}
        </MenuItem>
        <MenuItem href={`/${locale}/about`} icon={<i className='tabler-info-circle' />}>
          {dictionary['navigation'].about}
        </MenuItem> */}
        <MenuItem href='/CrmHome'>CRM HOME</MenuItem>
      </Menu>
      {/* <Menu
        rootStyles={menuRootStyles(theme)}
        renderExpandIcon={({ level }) => <RenderExpandIcon level={level} />}
        menuItemStyles={menuItemStyles(settings, theme)}
        renderExpandedMenuItemIcon={{ icon: <i className='tabler-circle text-xs' /> }}
        popoutMenuOffset={{
          mainAxis: ({ level }) => (level && level > 0 ? 14 : 12),
          alignmentAxis: 0
        }}
        verticalMenuProps={{
          menuItemStyles: verticalMenuItemStyles(verticalNavOptions, theme, settings),
          renderExpandIcon: ({ open }) => (
            <RenderVerticalExpandIcon open={open} transitionDuration={transitionDuration} />
          ),
          renderExpandedMenuItemIcon: { icon: <i className='tabler-circle text-xs' /> },
          menuSectionStyles: verticalMenuSectionStyles(verticalNavOptions, theme)
        }}
      >
        <GenerateHorizontalMenu menuData={menuData(dictionary, params)} />
      </Menu> */}
    </HorizontalNav>
  )
}

export default HorizontalMenu
