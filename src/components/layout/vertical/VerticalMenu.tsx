'use client'

// MUI Imports
import { useParams } from 'next/navigation'

import { useTheme } from '@mui/material/styles'

// Third-party Imports
import PerfectScrollbar from 'react-perfect-scrollbar'

import type { getDictionary } from '@/utils/getDictionary'

// Type Imports
import type { VerticalMenuContextProps } from '@menu/components/vertical-menu/Menu'

// Component Imports
import { Menu, MenuItem, MenuSection } from '@menu/vertical-menu'

// Hook Imports
import { useSettings } from '@core/hooks/useSettings'
import useVerticalNav from '@menu/hooks/useVerticalNav'

// Styled Component Imports
import StyledVerticalNavExpandIcon from '@menu/styles/vertical/StyledVerticalNavExpandIcon'

// Style Imports
import menuItemStyles from '@core/styles/vertical/menuItemStyles'
import menuSectionStyles from '@core/styles/vertical/menuSectionStyles'

type RenderExpandIconProps = {
  open?: boolean
  transitionDuration?: VerticalMenuContextProps['transitionDuration']
}

type Props = {
  dictionary: Awaited<ReturnType<typeof getDictionary>>
  scrollMenu: (container: any, isPerfectScrollbar: boolean) => void
}

const RenderExpandIcon = ({ open, transitionDuration }: RenderExpandIconProps) => (
  <StyledVerticalNavExpandIcon open={open} transitionDuration={transitionDuration}>
    <i className='tabler-chevron-right' />
  </StyledVerticalNavExpandIcon>
)

const VerticalMenu = ({ dictionary, scrollMenu }: Props) => {
  // Hooks
  const theme = useTheme()
  const verticalNavOptions = useVerticalNav()
  const { settings } = useSettings()
  const { isBreakpointReached } = useVerticalNav()

  const params = useParams()
  const { lang: locale } = params

  // Vars
  const { transitionDuration } = verticalNavOptions

  const ScrollWrapper = isBreakpointReached ? 'div' : PerfectScrollbar

  return (
    // eslint-disable-next-line lines-around-comment
    /* Custom scrollbar instead of browser scroll, remove if you want browser scroll only */
    <ScrollWrapper
      {...(isBreakpointReached
        ? {
            className: 'bs-full overflow-y-auto overflow-x-hidden',
            onScroll: container => scrollMenu(container, false)
          }
        : {
            options: { wheelPropagation: false, suppressScrollX: true },
            onScrollY: container => scrollMenu(container, true)
          })}
    >
      {/* Incase you also want to scroll NavHeader to scroll with Vertical Menu, remove NavHeader from above and paste it below this comment */}
      {/* Vertical Menu */}
      <Menu
        popoutMenuOffset={{ mainAxis: 23 }}
        menuItemStyles={menuItemStyles(verticalNavOptions, theme, settings)}
        renderExpandIcon={({ open }) => <RenderExpandIcon open={open} transitionDuration={transitionDuration} />}
        renderExpandedMenuItemIcon={{ icon: <i className='tabler-circle text-xs' /> }}
        menuSectionStyles={menuSectionStyles(verticalNavOptions, theme)}
      >
        <MenuSection label={dictionary['navigation'].Productos}>
          <MenuItem href={`/${locale}/home`} icon={<i className='tabler-heart' />}>
            {dictionary['navigation'].Fidelizacion}
          </MenuItem>
          <MenuItem href={`/${locale}/Giftcard`} icon={<i className='tabler-credit-card' />}>
            {dictionary['navigation'].GiftCard}
          </MenuItem>
          <MenuItem href={`/${locale}/Offers`} icon={<i className='tabler-discount' />}>
            {dictionary['navigation'].Ofertas}
          </MenuItem>
          <MenuItem href={`/${locale}/Shopping`} icon={<i className='tabler-shopping-cart' />}>
            {dictionary['navigation'].Compras}
          </MenuItem>
          <MenuItem href={`/${locale}/Sorteo`} icon={<i className='tabler-raw' />}>
            {dictionary['navigation'].Sorteo}
          </MenuItem>
          <MenuItem href={`/${locale}/Referral`} icon={<i className='tabler-users' />}>
            {dictionary['navigation'].Referimientos}
          </MenuItem>
          <MenuItem href={`/${locale}/Reservaciones`} icon={<i className='tabler-calendar-time' />}>
            {dictionary['navigation'].Reservaciones}
          </MenuItem>{' '}
          <MenuItem href={`/${locale}/CreditLine`} icon={<i className='tabler-chart-line' />}>
            {dictionary['navigation'].Linesacredito}
          </MenuItem>
          <MenuItem href={`/${locale}/Vouchers`} icon={<i className='tabler-square-check' />}>
            {dictionary['navigation'].Comprobantes}
          </MenuItem>
          <MenuItem href={`/${locale}/Tickets`} icon={<i className='tabler-ticket' />}>
            {dictionary['navigation'].Tickets}
          </MenuItem>
        </MenuSection>
        <MenuSection label={dictionary['navigation'].Administracion}>
          <MenuItem href={`/${locale}/MyCompany`} icon={<i className='tabler-user-search' />}>
            {dictionary['navigation'].MiEmpresa}
          </MenuItem>
          <MenuItem href={`/${locale}/Support`} icon={<i className='tabler-headset' />}>
            {dictionary['navigation'].Soporte}
          </MenuItem>
          <MenuItem href={`/${locale}/about`} icon={<i className='tabler-logout' />}>
            {dictionary['navigation'].Salir}
          </MenuItem>
        </MenuSection>
      </Menu>
      {/* <Menu
        popoutMenuOffset={{ mainAxis: 23 }}
        menuItemStyles={menuItemStyles(verticalNavOptions, theme, settings)}
        renderExpandIcon={({ open }) => <RenderExpandIcon open={open} transitionDuration={transitionDuration} />}
        renderExpandedMenuItemIcon={{ icon: <i className='tabler-circle text-xs' /> }}
        menuSectionStyles={menuSectionStyles(verticalNavOptions, theme)}
      >
        <GenerateVerticalMenu menuData={menuData(dictionary, params)} />
      </Menu> */}
    </ScrollWrapper>
  )
}

export default VerticalMenu
