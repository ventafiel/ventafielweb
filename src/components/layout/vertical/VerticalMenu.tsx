'use client'
import { useEffect } from 'react'

// MUI Imports
import { useParams, usePathname } from 'next/navigation'

import { useTheme } from '@mui/material/styles'

// import { SvgIcon } from '@mui/material'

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

//import { TraduccionPages } from '@/utils/TraduccionPages'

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
  const path = usePathname();
  const locale = params && 'lang' in params ? params.lang : ''

  useEffect(() => {
    document.getElementById('itme1')?.classList.add('ts-ative')

    if (path && document.getElementsByClassName(path)[0]) {

      document.getElementsByClassName(path)[0].classList.add('ts-active');
    }
  }, [])

  // Vars
  const { transitionDuration } = verticalNavOptions

  const ScrollWrapper = isBreakpointReached ? 'div' : PerfectScrollbar

  const modulos = JSON.parse(window.localStorage.getItem('Values')!).modulos
  const datos = JSON.parse(window.localStorage.getItem('Values')!)

  ///FUNCION PARA IDENTIFICAR LOS PERMISOS Y ROLES DEL MENU PRINCIPAL
  const VerificarMen = (Path: string) => {
    if (modulos && datos.tipoUsuariO != 'v') {
      return modulos.some((item: string) => String(item.link) === Path)
    } else {

      return false
    }
  }

  const VerificarLabel = (Path: string) => {
    if (modulos) {
      return modulos.some((item: string) => String(item.link) === Path);
    } else {
      return false;
    }
  };

  const VerificarMenVendedor = (Path: string) => {
    if (datos.tipoUsuariO == 'v') {
      return String(Path)
    } else {

      return false
    }
  }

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



        {datos.tipoUsuariO == 'v' ? (
          <MenuSection label='Apps & Pages'

          >
            {
              modulos.filter((m: any) => m.moduloid === 34)[0]?.moduloid === 34 &&
              <MenuItem href={`/${locale}/AppModule`} icon={<i className='tabler-apps' />}
                style={{ display: !VerificarMenVendedor('/AppModule') ? 'none' : 'flex' }}
                id='itme1'
              >
                App
              </MenuItem>


            }
            {

              modulos.filter((m: any) => m.moduloid === 28)[0]?.moduloid === 28 &&
              <>
                <MenuItem href={`/${locale}/CRM`} icon={<i className='tabler-cash-banknote' />}
                  style={{ display: !VerificarMenVendedor('/CRM') ? 'none' : 'flex' }}
                  id='itme1'
                >
                  CRM
                </MenuItem>
                <MenuItem href={`/${locale}/EntrenamientosCrm/VentasProducto`} icon={<i className='tabler-chart-candle' />}
                  style={{ display: !VerificarMenVendedor('/Entrenamiento') ? 'none' : 'flex' }}
                >
                  Entrenamientos
                </MenuItem>
                {/* <MenuItem href={`/${locale}/TutorialesCrm/Tutoriales`} icon={<i className='tabler-player-play' />}
              style={{ display: !VerificarMenVendedor('/TutorialesCrm/Tutoriales') ? 'none' : 'flex' }}
            >
              Tutoriales
            </MenuItem> */}
                <MenuItem href={`/${locale}/TerminosCondicionesCrm`} icon={<i className={`tabler-license`} />}
                  style={{ display: !VerificarMenVendedor('/Soporte') ? 'none' : 'flex' }}
                >
                  Terminos y Condiciones
                </MenuItem>
                <MenuItem
                  href={`/${locale}/Support`}
                  icon={<i className='tabler-headset' />}
                >
                  {dictionary['navigation'].Soporte}
                </MenuItem>
              </>
            }
            <MenuItem href={`/${locale}/login`} icon={<i className='tabler-logout' />}>
              {dictionary['navigation'].Salir}
            </MenuItem>
          </MenuSection>
        ) : (
          <>
            {modulos && datos.tipoUsuariO !== 'c' && (
              <MenuSection label={dictionary['navigation'].Ventas}>
                <MenuItem
                  href={`/${locale}/Shopping`}
                  icon={<i className='tabler-shopping-cart' />}
                  style={{ display: !VerificarMen('/Shopping') ? 'none' : 'flex' }}
                >

                  {dictionary['navigation'].Compras}
                </MenuItem>
                <MenuItem
                  href={`/${locale}/Giftcard`}
                  icon={<i className='tabler-credit-card' />}
                  style={{ display: !VerificarMen('/Giftcard') ? 'none' : 'flex' }}
                >
                  {dictionary['navigation'].GiftCard}
                </MenuItem>
                <MenuItem
                  href={`/${locale}/Renta`}
                  icon={<i className='tabler-clock' />}
                  style={{ display: !VerificarMen('/Renta') ? 'none' : 'flex' }}
                >
                  {dictionary['navigation'].Renta}
                </MenuItem>
                <MenuItem
                  href={`/${locale}/Autorizaciones`}
                  icon={<i className='tabler-shield-check' />}
                  style={{ display: !VerificarMen('/Autorizaciones') ? 'none' : 'flex' }}
                >
                  Autorizaciones
                </MenuItem>
                <MenuItem
                  href={`/${locale}/Reservaciones`}
                  icon={<i className='tabler-calendar-time' />}
                  style={{ display: !VerificarMen('/Reservaciones') ? 'none' : 'flex' }}
                >
                  {dictionary['navigation'].Reservaciones}
                </MenuItem>{' '}
                <MenuItem
                  href={`/${locale}/Suscripciones`}
                  icon={<i className='tabler-refresh-dot' />}
                  style={{ display: !VerificarMen('/Suscripciones') ? 'none' : 'flex' }}
                >
                  {dictionary['navigation'].Suscripciones}
                </MenuItem>
                <MenuItem
                  href={`/${locale}/eventos`}
                  icon={<i className='tabler-confetti' />}
                  style={{ display: !VerificarMen('/eventos') ? 'none' : 'flex' }}
                >
                  {'Eventos'}
                </MenuItem>
                <MenuItem
                  href={`/${locale}/Marketplace/Tiendas`}
                  icon={<i className='tabler-building-store' />}
                  style={{ display: !VerificarMen('/Marketplace') ? 'none' : 'flex' }}
                >
                  {'Marketplace'}
                </MenuItem>
                <MenuItem
                  href={`/${locale}/Cupones`}
                  icon={<i className='tabler-ticket' />}
                  style={{ display: !VerificarMen('/Cupones') ? 'none' : 'flex' }}
                >
                  {'Cupones'}
                </MenuItem>
              </MenuSection>
            )}


            {modulos && datos.tipoUsuariO !== 'c' && (
              <MenuSection label={dictionary['navigation'].Puntos}>
                <MenuItem
                  href={`/${locale}/home`}
                  icon={<i className='tabler-heart' />}
                  style={{ display: !VerificarMen('/home') ? 'none' : 'flex' }}
                >
                  {dictionary['navigation'].Puntos}
                </MenuItem>

                <MenuItem
                  href={`/${locale}/Sorteo`}
                  icon={
                    <svg width='17' height='19' viewBox='0 0 17 19' fill='none' xmlns='http://www.w3.org/2000/svg'>
                      <path
                        opacity='0.9'
                        d='M14.522 2.35113C11.352 -0.783709 5.64805 -0.783709 2.47801 2.35113C-0.826003 5.35885 -0.826003 10.7707 2.47801 13.7784C3.08565 14.3791 3.78665 14.865 4.54469 15.2353L3.13881 18.2205C3.05799 18.3919 3.07442 18.5904 3.18203 18.7478C3.28964 18.9049 3.47375 19 3.67126 19H13.3283C13.5262 19 13.7104 18.9049 13.818 18.7478C13.9256 18.5904 13.9416 18.3919 13.8612 18.2205L12.4553 15.2353C13.2134 14.865 13.9143 14.3791 14.522 13.7784C17.826 10.7707 17.826 5.35885 14.522 2.35113ZM9.5865 2.93832C10.437 3.1007 11.2405 3.45539 11.922 3.96673C11.9777 4.00896 11.9834 4.08769 11.9328 4.13567L9.20489 6.7235C9.17118 6.75589 9.12018 6.76532 9.0761 6.74769C9.07523 6.74769 9.0748 6.74728 9.07437 6.74728C9.02985 6.72965 9.0009 6.68905 9.0009 6.64313V3.89374C9.0009 3.87611 9.00522 3.85888 9.01343 3.8433L9.45771 2.9986C9.48148 2.95349 9.53421 2.92807 9.5865 2.93832ZM9.0009 9.48601C9.0009 9.44049 9.02985 9.39949 9.07437 9.38226C9.0748 9.38185 9.07523 9.38185 9.0761 9.38144C9.12018 9.36422 9.17118 9.37365 9.20489 9.40605L11.9332 11.9943C11.9838 12.0423 11.9786 12.121 11.9224 12.1628C11.1168 12.7709 10.157 13.1482 9.13401 13.2589C9.06313 13.2667 9.0009 13.2146 9.0009 13.1469V9.48601ZM8.5 8.54002C8.22384 8.54002 7.9991 8.32679 7.9991 8.06477C8.02417 7.43493 8.97583 7.43493 9.0009 8.06477C9.0009 8.32679 8.77616 8.54002 8.5 8.54002ZM9.91366 8.73356C9.87952 8.70158 9.86958 8.65319 9.88816 8.61096C9.88816 8.61055 9.88859 8.61014 9.88859 8.60973C9.90674 8.56749 9.94996 8.54002 9.99793 8.54002H13.8564C13.9277 8.54002 13.9826 8.59907 13.9744 8.66632C13.8582 9.63691 13.4606 10.5476 12.8192 11.312C12.7751 11.3649 12.6921 11.3702 12.642 11.3222L9.91366 8.73356ZM13.8564 7.58952H9.99793C9.94996 7.58952 9.90674 7.56164 9.88859 7.51981C9.88859 7.51899 9.88816 7.51858 9.88816 7.51817C9.86958 7.47635 9.87952 7.42796 9.91366 7.39557L12.642 4.80692C12.6921 4.75935 12.7751 4.76428 12.8192 4.81717C13.4606 5.58192 13.8582 6.49264 13.9744 7.46323C13.9826 7.53007 13.9277 7.58952 13.8564 7.58952ZM7.72813 0.972127C8.22168 0.924151 8.72084 0.922101 9.2239 0.968027C9.30731 0.975818 9.35701 1.05988 9.31984 1.13082L8.59551 2.50818C8.55229 2.5906 8.42869 2.59142 8.38418 2.50941L7.63434 1.13615C7.59545 1.06562 7.64472 0.980328 7.72813 0.972127ZM7.52371 3.00065L7.98571 3.84658C7.99435 3.86257 7.9991 3.88021 7.9991 3.89825V6.64313C7.9991 6.68905 7.97015 6.72965 7.92563 6.74728C7.9252 6.74728 7.92477 6.74769 7.92391 6.74769C7.87982 6.76532 7.82883 6.75589 7.79512 6.7235L5.0672 4.13567C5.01663 4.08769 5.02225 4.00896 5.078 3.96714C5.75523 3.45908 6.55217 3.10562 7.39535 2.9416C7.44678 2.93176 7.4995 2.95595 7.52371 3.00065ZM3.14357 8.54002H7.00207C7.05004 8.54002 7.09326 8.56749 7.11141 8.60973C7.11141 8.61014 7.11184 8.61055 7.11184 8.61096C7.13042 8.65319 7.12048 8.70158 7.08634 8.73356L4.35799 11.3222C4.30786 11.3702 4.22488 11.3649 4.1808 11.312C3.53944 10.5476 3.14184 9.63691 3.02558 8.66632C3.01737 8.59907 3.07226 8.54002 3.14357 8.54002ZM3.02558 7.46323C3.14184 6.49264 3.53944 5.58192 4.1808 4.81717C4.22488 4.76428 4.30786 4.75935 4.35799 4.80692L7.08634 7.39557C7.12048 7.42796 7.13042 7.47635 7.11184 7.51817C7.11184 7.51858 7.11141 7.51899 7.11141 7.51981C7.09326 7.56164 7.05004 7.58952 7.00207 7.58952H3.14357C3.07226 7.58952 3.01737 7.53007 3.02558 7.46323ZM5.06677 11.9947L7.79512 9.40605C7.82883 9.37365 7.87982 9.36422 7.92391 9.38144C7.92477 9.38185 7.9252 9.38185 7.92563 9.38226C7.97015 9.39949 7.9991 9.44049 7.9991 9.48601V13.1469C7.9991 13.2146 7.93687 13.2667 7.86599 13.2589C6.84302 13.1482 5.88315 12.7709 5.07714 12.1628C5.02139 12.121 5.0162 12.0423 5.06677 11.9947ZM12.4289 17.8929H4.57106L5.61693 15.6712C7.46623 16.2822 9.53377 16.2822 11.3831 15.6712L12.4289 17.8929ZM11.6169 14.5657C11.5581 14.5903 11.4989 14.6141 11.4393 14.6375C10.5753 14.9721 9.59428 15.1709 8.5 15.1943C7.40529 15.1709 6.42295 14.9717 5.55902 14.6362C5.50024 14.6137 5.44233 14.5903 5.38528 14.5661C-0.494954 12.1169 -0.698511 3.25898 6.43721 1.21037C6.49166 1.19437 6.55087 1.21857 6.5768 1.26654L6.93681 1.9259C6.97138 1.98905 6.93637 2.06696 6.8642 2.08582C-0.405493 3.98641 0.810661 14.0798 8.5 14.2438C16.2395 14.0671 17.3752 3.92695 10.1004 2.0768C10.0282 2.05835 9.99232 1.98126 10.0256 1.91811L10.3744 1.25506C10.3999 1.20627 10.4591 1.18166 10.514 1.19684C17.6946 3.21305 17.5109 12.1087 11.6169 14.5657Z'
                        fill='#2F2B3D'
                      />
                    </svg>
                  }
                  style={{ display: !VerificarMen('/Sorteo') ? 'none' : 'flex' }}
                >
                  {dictionary['navigation'].Sorteo}
                </MenuItem>
                <MenuItem
                  href={`/${locale}/Referral`}
                  icon={<i className='tabler-users' />}
                  style={{ display: !VerificarMen('/Referral') ? 'none' : 'flex' }}
                >
                  {dictionary['navigation'].Referimientos}
                </MenuItem>
                <MenuItem
                  href={`/${locale}/Offers`}
                  icon={<i className='tabler-speakerphone' />}
                  style={{ display: !VerificarMen('/Offers') ? 'none' : 'flex' }}
                >
                  {dictionary['navigation'].Ofertas}
                </MenuItem>

                <MenuItem
                  href={`/${locale}/Notificaciones`}
                  icon={<i className='tabler-bell' />}
                  style={{ display: !VerificarMen('/Notificaciones') ? 'none' : 'flex' }}
                >
                  Notificaciones
                </MenuItem>

              </MenuSection>
            )}

            {datos.tipoUsuariO == 'c' && (
              <>
                <MenuSection label={dictionary['navigation'].Productos}>
                  {/* este boton se desactivo debidoa  temas de dise;o   */}
                  {/* <MenuItem
                    href={`/${locale}/usuario`}p
                    icon={<i className='tabler-user-search' />}
                    className='ts-active'
                    style={{ display: !VerificarMen('/usuario') ? 'none' : 'flex' }}
                  >
                    {dictionary['navigation'].Usuario}
                   </MenuItem> */}
                  <MenuItem
                    href={`/${locale}/Consumos/Consumos`}
                    icon={<i className='tabler-credit-card' />}
                    className='ts-active'
                    style={{ display: !VerificarMen('/Consumos') ? 'none' : 'flex' }}
                  >
                    {dictionary['navigation'].Consumos}
                  </MenuItem>
                  <MenuItem
                    href={`/${locale}/GiftcardC`}
                    icon={<i className='tabler-gift-card' />}
                    className='ts-active'
                    style={{ display: !VerificarMen('/GiftcardC') ? 'none' : 'flex' }}
                  >
                    GiftCard
                  </MenuItem>
                  <MenuItem
                    href={`/${locale}/PuntosRedimidos`}
                    icon={<i className='tabler-heart' />}
                    className='ts-active'
                    style={{ display: !VerificarMen('/PuntosRedimidos') ? 'none' : 'flex' }}
                  >
                    {dictionary['navigation'].Puntos}
                  </MenuItem>
                </MenuSection>
                <MenuSection label={dictionary['navigation'].Productos}>
                  <MenuItem
                    href={`/${locale}/MiCuenta/Roles`}
                    icon={<i className='tabler-user-search' />}
                    className='ts-active'
                    style={{ display: !VerificarMen('/MiCuenta') ? 'none' : 'flex' }}
                  >
                    {dictionary['navigation'].MiCuenta}
                  </MenuItem>
                </MenuSection>
              </>

            )}
            {datos.tipoUsuariO == 'th' && (
              <>
                <MenuSection label={dictionary['navigation'].Productos}>
                  <MenuItem
                    href={`/${locale}/TarjetaHabiente`}
                    icon={<i className='tabler-user-search' />}
                    className='ts-active'
                    style={{ display: !VerificarMen('/TarjetaHabiente') ? 'none' : 'flex' }}
                  >
                    Tarjeta Habiente
                  </MenuItem>

                </MenuSection>
              </>

            )}

            {(VerificarLabel('/CreditLine') || VerificarLabel('/Vouchers') || VerificarLabel('/Tickets')) && (
              <MenuSection label={"Otros Servicios"}>
                <MenuItem
                  href={`/${locale}/${datos.tipoUsuariO === 'c' ? 'CreditLine/Cliente/Tarjetas' : 'CreditLine/Clientes'}`}
                  icon={<i className='tabler-chart-line' />}
                  style={{ display: !VerificarMen('/CreditLine') ? 'none' : 'flex' }}
                >
                  {dictionary['navigation'].Linesacredito}
                </MenuItem>

                <MenuItem
                  href={`/${locale}/Vouchers`}
                  icon={<i className='tabler-square-check' />}
                  style={{ display: !VerificarMen('/Vouchers') ? 'none' : 'flex' }}
                >
                  {dictionary['navigation'].Comprobantes}
                </MenuItem>

                <MenuItem
                  href={`/${locale}/Tickets`}
                  icon={<i className='tabler-ticket' />}
                  style={{ display: !VerificarMen('/Tickets') ? 'none' : 'flex' }}
                >
                  {dictionary['navigation'].Tickets}
                </MenuItem>

              </MenuSection>
            )}
            {/* <MenuSection label={dictionary['navigation'].Productos}> */}


            {/* <MenuItem
                  href={`/${locale}/CRM`}
                  icon={<i className='tabler-ticket' />}
                  style={{ display: !VerificarMen('/CRM') ? 'none' : 'flex' }}
                >
                  {dictionary['navigation'].CRM}
                </MenuItem> */}

            {/* </MenuSection> */}



            <MenuSection label={dictionary['navigation'].Administracion}>
              <MenuItem
                href={`/${locale}/MyCompany`}
                icon={<i className='tabler-user-search' />}
                className='ts-active'
                style={{ display: !VerificarMen('/MyCompany') ? 'none' : 'flex' }}
              >
                {dictionary['navigation'].MiEmpresa}
              </MenuItem>
              <MenuItem
                href={`/${locale}/MisReferidos`}
                icon={<i className='tabler-cash' />}
                className='ts-active'
                style={{ display: !VerificarMen('/MisReferidos') ? 'none' : 'flex' }}
              >
                {'Mis Referidos'}
              </MenuItem>
              {/* <MenuItem
                href={`/${locale}/Referred`}
                icon={<i className='tabler-cash' />}
                className='ts-active'
                style={{ display: !VerificarMen('/Referred') ? 'none' : 'flex' }}
              >
                {dictionary['navigation'].Referred}
              </MenuItem> */}
              <MenuItem
                href={`/${locale}/Support`}
                icon={<i className='tabler-headset' />}
                style={{ display: !VerificarMen('/Support') ? 'none' : 'flex' }}
              >
                {dictionary['navigation'].Soporte}
              </MenuItem>
              <MenuItem href={`/${locale}/login`} icon={<i className='tabler-logout' />}>
                {dictionary['navigation'].Salir}
              </MenuItem>

            </MenuSection>
          </>

        )}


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
