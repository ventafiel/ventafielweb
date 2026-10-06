'use client'

import React, { useState, useEffect, useMemo, useRef } from 'react'
import { useParams, usePathname } from 'next/navigation'

// import { useTheme } from '@mui/material/styles'
import IconButton from '@mui/material/IconButton'
import MenuList from '@mui/material/MenuList'
import MenuItem from '@mui/material/MenuItem'
import classnames from 'classnames'

// Importaciones de componentes
import UserDropdown from '@components/layout/shared/UserDropdown'
import LanguageDropdown from '../shared/LanguageDropdown'
import ModeDropdown from '@components/layout/shared/ModeDropdown'

// Importar `RouteItem`, `getHome` y otros submenús
import type { RouteItem } from '@/types/apps/RouteItemType'
import { getHome } from '@/app/AppSubMenus/home'
import { MyCompany } from '@/app/AppSubMenus/MyCompany'
import { Referimientos } from '@/app/AppSubMenus/Referimientos'
import { Support } from '@/app/AppSubMenus/Support'
import { getGiftcard } from '@/app/AppSubMenus/Giftcard'
import { Tickets } from '@/app/AppSubMenus/Tickets'
import { Vouchers } from '@/app/AppSubMenus/Comprobantes'
import { Sorteo } from '@/app/AppSubMenus/Sorteo'
import { Compras } from '@/app/AppSubMenus/Compras'
import { Reservaciones } from '@/app/AppSubMenus/Reservaciones'
import { TutorialesCrm } from '@/app/AppSubMenus/TutorialesCrm'
import { Suscripciones } from '@/app/AppSubMenus/Suscripciones'
import { Offers } from '@/app/AppSubMenus/offers'
import { CreditLine } from '@/app/AppSubMenus/CreditLine'
import { EntrenamientosCrm } from '@/app/AppSubMenus/EntrenamientosCrm'
import { CRM } from '@/app/AppSubMenus/CRM'
import { App } from '@/app/AppSubMenus/App'
import NotificationDropdown from '@components/NotificationDropdown'
import { NotificationList } from '@/libs/Notifications/NotificationMain'
import UseFidelizacionHook from '@/hooks/UseFidelizacionRequestApi'
import { useSettings } from '@/@core/hooks/useSettings'
import { TraduccionPages } from '@/utils/TraduccionPages'
import { Renta } from '@/app/AppSubMenus/Renta'
import { Consumos } from '@/app/AppSubMenus/Consumos'
import { usuario } from '@/app/AppSubMenus/usuario'
import { MiCuenta } from '@/app/AppSubMenus/MiCuenta'
import { getGiftcardC } from '@/app/AppSubMenus/GiftcardC'
import { getMisReferidos } from '@/app/AppSubMenus/MisReferidos'
import getAutorizaciones from '@/app/AppSubMenus/Autorizaciones'
import Eventos from '@/app/AppSubMenus/eventos'
import Marketplace from '@/app/AppSubMenus/Marketplace'
import { TarjetaHabiente } from '@/app/AppSubMenus/TarjetaHabiente'
import { Cupones } from '@/app/AppSubMenus/Cupones'
import { Notificaciones } from '@/app/AppSubMenus/Notificaciones'


// Importaciones de utilidades

const NavbarContent: React.FC = () => {
  // const verticalNavOptions = useVerticalNav()
  // const theme = useTheme()
  // const { settings } = useSettings()

  const anchorRef = useRef<HTMLButtonElement>(null)
  const params = useParams()
  const pathname = usePathname()

  let locale = params.lang

  if (Array.isArray(locale)) locale = locale[0]

  const validLocales: string[] = ['es', 'en', 'fr', 'ar', 'cn']

  if (!validLocales.includes(locale)) {
    locale = 'en'
  }

  const [menuItems, setMenuItems] = useState<RouteItem[]>([])
  const { settings } = useSettings()

  const [selectedIndex, setSelectedIndex] = useState<number | null>(
    parseInt(localStorage.getItem('selectedIndex') || '0', 10)
  )

  const [, setOpen] = useState(false)

  const handleToggle = () => setOpen(prevOpen => !prevOpen)
  const Values = JSON.parse(localStorage.getItem('Values')!)

  useEffect(() => {
    if (pathname.split('/').length === 3) {
      setSelectedIndex(0)
    }

    const fetchMenuItems = async () => {
      let data: RouteItem[] = []

      switch (true) {
        case pathname.includes('/GiftcardC'):
          data = await getGiftcardC(locale)
          break
        case pathname.includes('/MyCompany'):
          data = await MyCompany(locale)
          break
        case pathname.includes('/Support'):
          data = await Support(locale)
          break
        case pathname.includes('/home'):
          data = await getHome(locale)
          break
        case pathname.includes('/Tickets'):
          data = await Tickets(locale)
          break
        case pathname.includes('/Vouchers'):
          data = await Vouchers(locale)
          break
        case pathname.includes('/Sorteo'):
          data = await Sorteo(locale)
          break
        case pathname.includes('/Shopping'):
          data = await Compras(locale)
          break
        case pathname.includes('/Referral'):
          data = await Referimientos(locale)
          break
        case pathname.includes('/Reservaciones'):
          data = await Reservaciones(locale)
          break
        case pathname.includes('/Offers'):
          data = await Offers(locale)
          break
        case pathname.includes('/CreditLine'):
          data = await CreditLine(locale)
          break
        case pathname.includes('/Renta'):
          data = await Renta(locale)
          break
        case pathname.includes('/usuario'):
          data = await usuario(locale)
          break
        case pathname.includes('/MiCuenta'):
          data = await MiCuenta(locale)
          break
        case pathname.includes('/CRM'):
          data = await CRM(locale)
          break
        case pathname.includes('/AppModule'):
          data = await App(locale)
          break
        case pathname.includes('/TarjetaHabiente'):
          data = await TarjetaHabiente(locale)
          break
        case pathname.includes('/TutorialesCrm'):
          data = await TutorialesCrm(locale)
          break
        case pathname.includes('/EntrenamientosCrm'):
          data = await EntrenamientosCrm(locale)
          break
        case pathname.includes('/Suscripciones'):
          data = await Suscripciones(locale)
          break
        case pathname.includes('/usuario'):
          data = await Suscripciones(locale)
          break
        case pathname.includes('/Consumos'):
          data = await Consumos(locale)
          break
        case pathname.includes('/PuntosRedimidos'):
          data = await Suscripciones(locale)
          break
        case pathname.includes('/Giftcard'):
          data = await getGiftcard(locale)
          break
        case pathname.includes('/MisReferidos'):
          data = await getMisReferidos(locale)
          break
        case pathname.includes('/Notificaciones'):
          data = await Notificaciones(locale)
          break
        case pathname.includes('/Autorizaciones'):
          data = await getAutorizaciones(locale)
          break
        case pathname.includes('/eventos'):
          data = await Eventos(locale)
          break
        case pathname.includes('/Marketplace'):
          data = await Marketplace(locale)
          break
        case pathname.includes('/Cupones'):
          data = await Cupones(locale)
          break
        default:
          data = await getHome(locale)
          break
      }

      setMenuItems(data)

      const currentRoute = pathname.startsWith(`/${locale}`) ? pathname.slice(`/${locale}`.length) : pathname
      let currentIndex = data.findIndex(item => item.route === currentRoute)

      if (currentIndex < 0) {
        currentIndex = data.findIndex(item => currentRoute.startsWith(`${item.route}/`))
      }

      if (currentIndex >= 0) {
        setSelectedIndex(currentIndex)
        localStorage.setItem('selectedIndex', currentIndex.toString())
      }
    }

    fetchMenuItems()
  }, [locale, pathname])

  const handleLinkClick = (index: number) => {
    setSelectedIndex(index)
    localStorage.setItem('selectedIndex', index.toString())
    const route = menuItems[index].route

    window.location.href = `/${locale}${route}`
  }

  const modulos = JSON.parse(localStorage.getItem('Values')!).modulos

  const normalizePermissionPath = (path: string) => (path === '/Cupons' ? '/Cupones' : path)

  const verificacionSubmodulo = (path: string, origenPath: string) => {
    const modulo = modulos.find((item: any) => String(item.link) === origenPath.substring(3))

    if (modulo) {
      return modulo.opcionesDto.some((item: any) => normalizePermissionPath(String(item.link)) === path)
    } else if (origenPath.split('/').filter(segment => segment.length > 0).length > 2) {
      const modulo = modulos.find((item: any) => path.includes(item.link))

      return modulo?.opcionesDto.some((item: any) => normalizePermissionPath(String(item.link)) === path) || false
    } else {
      return false
    }
  }

  const pathParts = pathname.split('/').filter(Boolean)

  let productName = pathParts.length > 0 ? pathParts[1] : ''

  if (productName == 'Shopping' && pathParts[3] == 'AddProducts') {
    productName = pathParts[3]
  }

  const setStepClass = (name: string) => {
    const steps: Record<string, Record<string, string>> = {
      home: {
        [TraduccionPages(params).FidelizacionSubmenu.Configuracion]: 'step-8'
      },
      Giftcard: {
        [TraduccionPages(params).Giftcard.Balance]: 'step-8'
      },
      Offers: {
        [TraduccionPages(params).Ofertas.Reportes]: 'step-12',
        [TraduccionPages(params).Ofertas.Configuracion]: 'step-19'
      },
      Shopping: {
        [TraduccionPages(params).Compras.Clientes]: 'step-8',
        [TraduccionPages(params).Compras.Categoria]: 'step-15',
        [TraduccionPages(params).Compras.Productos]: 'step-23',
        [TraduccionPages(params).Compras.Reportes]: 'step-36',
        [TraduccionPages(params).Compras.Satisfaccion]: 'step-38'
      },
      Sorteo: {
        [TraduccionPages(params).Sorteo.BoletosAuto]: 'step-4',
        [TraduccionPages(params).Sorteo.PrimosInsta]: 'step-8',
        [TraduccionPages(params).Sorteo.GanadoresSorteoInsta]: 'step-15'
      },
      Referral: {
        [TraduccionPages(params).Referimiento.Configuracion]: 'step-8'
      },
      AddProducts: {
        [TraduccionPages(params).Compras.Productos]: 'step-31'
      },
      Reservaciones: {
        [TraduccionPages(params).Reseervaciones.Configuracion]: 'step-6'
      },
      Vouchers: {
        [TraduccionPages(params).Comprobante.Secuencias]: 'step-9',
        [TraduccionPages(params).Comprobante.Reporte_Venta]: 'step-21',
        [TraduccionPages(params).Comprobante.Cliente_Final]: 'step-23'
      },
      Tickets: {
        [TraduccionPages(params).Tickets.Ordenes]: 'step-5',
        [TraduccionPages(params).Tickets.Verificacion_de_Tickets]: 'step-7',
        [TraduccionPages(params).Tickets.Generar]: 'step-11',
        [TraduccionPages(params).Tickets.Configuracion]: 'step-13',
        [TraduccionPages(params).Tickets.Auditoria]: 'step-17'
      },
      Support: {
        [TraduccionPages(params).Support.Contactos]: 'step-11'
      },
      MyCompany: {
        [TraduccionPages(params).Empresa.Sucursales]: 'step-12',
        [TraduccionPages(params).Empresa.Usuario]: 'step-21',
        [TraduccionPages(params).Empresa.EstadoCuenta]: 'step-39',
        [TraduccionPages(params).Empresa.terminales]: 'step-42'
      }
    }

    return steps[productName]?.[name] || null
  }

  /* const openTour = () => {
    localStorage.setItem('isTourOpen', 'true')
    window.location.reload()
  } */

  const links = menuItems.map((item, index) => (
    <MenuItem
      key={index}
      onClick={() => handleLinkClick(index)}
      style={{
        display: verificacionSubmodulo(item.route, pathname) ? 'flex' : 'none',
        backgroundColor: index === selectedIndex ? settings.primaryColor : 'transparent',
        color: index === selectedIndex ? '#ffffff' : 'inherit',
        padding: '8px 16px' // Adjust padding for horizontal spacing
      }}
      className={`${index === selectedIndex ? 'nav-link selected-link' : 'nav-link'}
      ${setStepClass(item.name)}`}
    >
      {item.name}
    </MenuItem>
  ))

  const param = useMemo(
    () => ({
      empresaId: Values.empresaId,
      rolReceiverId: Values.rolId,
      usuarioReceiverId: Values.usuarioId
    }),
    [Values.empresaId, Values.rolId, Values.usuarioId]
  )

  const datarequest = UseFidelizacionHook(NotificationList, param).data

  // const notifications = NotificationList(param).then(response => {
  //   console.log(response)

  //   return response
  // })

  return (
    <>
      <div className={classnames('flex items-center justify-between w-full')}>
        <div className='top-submenu-scroll flex-1 min-w-0 overflow-x-auto overflow-y-hidden'>
          <MenuList
            className={`${'flex flex-row gap-4 whitespace-nowrap w-max'} ${productName == 'home'
              ? 'step-7'
              : productName == 'Offers'
                ? 'step-11'
                : productName == 'Giftcard'
                  ? 'step-7'
                  : productName == 'Shopping'
                    ? 'step-7'
                    : productName == 'Sorteo'
                      ? 'step-3'
                      : productName == 'Vouchers'
                        ? 'step-8'
                        : productName == 'Tickets'
                          ? 'step-4'
                          : productName == 'MyCompany'
                            ? 'step-11'
                            : ''
              }`}
          >
            {' '}
            {/* Adjusted for horizontal layout */}
            {links}
            {/* <MenuItem onClick={openTour}>{TraduccionPages(params).FidelizacionSubmenu.Tour}</MenuItem> */}
          </MenuList>
        </div>

        <div className='flex items-center gap-2 pl-2'>
          <LanguageDropdown />
          <IconButton ref={anchorRef} onClick={handleToggle} className='text-textPrimary'>
            <div style={{ backgroundColor: '#FFD43B', padding: '5px', borderRadius: '8px' }}>
              <a className='tabler-headset' style={{ fontSize: '24px', color: '#444' }} href={`/${locale}/Support`} />
            </div>
          </IconButton>
          <ModeDropdown />
          <NotificationDropdown notifications={datarequest} />
          <UserDropdown />
        </div>
      </div>
    </>
  )
}

export default NavbarContent
