'use client'

import React, { useState, useEffect } from 'react'

import { useParams, usePathname } from 'next/navigation'

import classnames from 'classnames'

// Importaciones de componentes
import UserDropdown from '@components/layout/shared/UserDropdown'
import LanguageDropdown from '../shared/LanguageDropdown'

// import { useLocation } from 'react-router-dom'
// import { useSearchParam } from 'next/navigation'

// import { useLocation } from 'react-router-dom'
// import { useSearchParam } from 'next/navigation'

// Importaciones de utilidades
import { verticalLayoutClasses } from '@layouts/utils/layoutClasses'

// Importar `RouteItem`, `getHome` y `getGiftcard`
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
import { Offers } from '@/app/AppSubMenus/offers'
import { CreditLine } from '@/app/AppSubMenus/CreditLine'
import { CRM } from '@/app/AppSubMenus/CRM'


// Componente `NavbarLink` para representar cada enlace
// const NavbarLink: React.FC<{ item: RouteItem; isSelected: boolean; onClick: () => void }> = ({
//   item,
//   isSelected,
//   onClick
// }) => {
//   const linkClasses = isSelected ? 'nav-link selected-link' : 'nav-link'

//   return (
//     <a href={item.route} className={classnames(linkClasses)} onClick={onClick}>
//       {item.name}
//     </a>
//   )
// }

// Componente `NavbarContent`
const NavbarContent: React.FC = () => {
  const params = useParams()
  const pathname = usePathname() // Utiliza el hook para obtener la ruta actual

  let locale = params.lang

  // Convertir `locale` a un string si es un array
  if (Array.isArray(locale)) {
    locale = locale[0]
  }

  const validLocales: string[] = ['es', 'en', 'fr', 'ar']

  // Verifica si `locale` no es uno de los valores permitidos
  if (!validLocales.includes(locale)) {
    // Si `locale` no es válido, asignar un valor por defecto (por ejemplo, 'en')
    // locale = 'en'
  }

  const [menuItems, setMenuItems] = useState<RouteItem[]>([])

  const [selectedIndex, setSelectedIndex] = useState<number | null>(() => {
    const savedIndex = localStorage.getItem('selectedIndex')

    return savedIndex !== null ? parseInt(savedIndex, 10) : null
  })

  useEffect(() => {
    // console.log(pathname, 'PARAMS')

    // console.log(pathname, 'PARAMS')

    async function fetchMenuItems() {
      let data: RouteItem[]

      switch (true) {
        case pathname.includes('/Giftcard'):
          data = await getGiftcard(String(locale))
          break

        case pathname.includes('/MyCompany'):
          data = await MyCompany(String(locale))
          break

        case pathname.includes('/Support'):
          data = await Support(String(locale))
          break

        case pathname.includes('/home'):
          data = await getHome(String(locale))
          break

        case pathname.includes('/Tickets'):
          data = await Tickets(String(locale))
          break
        case pathname.includes('/Vouchers'):
          data = await Vouchers(String(locale))
          break
        case pathname.includes('/Sorteo'):
          data = await Sorteo(String(locale))
          break
        case pathname.includes('/Shopping'):
          data = await Compras(String(locale))
          break
        case pathname.includes('/Referral'):
          data = await Referimientos(String(locale))
          break
        case pathname.includes('/Reservaciones'):
          data = await Reservaciones(String(locale))
          break
        case pathname.includes('/Offers'):
          data = await Offers(String(locale))
          break
        case pathname.includes('/CreditLine'):
          data = await CreditLine(String(locale))
          break
        case pathname.includes('/CRM'):
            data = await CRM(String(locale))
            break
        default:
          data = await getHome(String(locale))

          break
      }

      setMenuItems(data)
    }

    fetchMenuItems()
  }, [locale, pathname])

  const handleLinkClick = (index: number) => {
    localStorage.setItem('selectedIndex', index.toString())
    setSelectedIndex(index)

    const route = menuItems[index].route

    // Realiza una redirección a la URL especificada en `item.route`
    window.location.href = locale + route
  }

  const modulos = JSON.parse(localStorage.getItem('Values')!).modulos

  ///FUNCION PARA IDENTIFICAR LOS PERMISOS Y ROLES DEL MENU PRINCIPAL

  const verificacionSubmodulo = (path: string, origenPath: string) => {
    const modulo = modulos.find((item: string) => String(item.link) === origenPath.substring(3))

    if (modulo) {
      return modulo.opcionesDto.some((item: string) => String(item.link) === path)
    } else {
      if (origenPath.split('/').filter(segment => segment.length > 0).length > 2) {
        const modulo = modulos.find((item: any) => path.includes(item.link))

        // const modulo = modulos.find((item: string) => String(item.link) === origenPath.substring(3))

        return modulo.opcionesDto.some((item: string) => String(item.link) === path)
      } else {
        return false
      }
    }
  }

  // const verificacionSubmodulo = (path: string) => {
  //   const modulo = modulos.find((item: any) => path.includes(item.link))

  //   if (modulo) {
  //     return modulo.opcionesDto.some((item: string) => String(item.link) === path)
  //   }

  //   if (path.split('/').filter(segment => segment.length > 0).length > 2) {
  //     return modulo.opcionesDto.some((item: string) => String(item.link) === path)
  //   } else {
  //     return false
  //   }
  // }

  const links = menuItems.map((item, index) => (
    <a
      key={index}
      href={`/${locale}${item.route}`} // Incluir el locale en la URL
      className={index === selectedIndex ? 'nav-link selected-link' : 'nav-link'}
      onClick={() => handleLinkClick(index)}
      style={{ display: verificacionSubmodulo(String(item.route), pathname) ? 'flex' : 'none' }}
    >
      {item.name}
    </a>
  ))

  return (
    <div className={classnames(verticalLayoutClasses.navbarContent, 'flex items-center justify-between gap-4 w-full')}>
      <div className='w-full flex items-center gap-4'>{links}</div>

      <div className='flex items-center gap-4'>{/* Otras secciones del navbar */}</div>

      <div className='flex items-center'>
        <UserDropdown />
        <LanguageDropdown />
      </div>
    </div>
  )
}

// Estilos CSS
const styles = `
    .nav-link {
        padding: 0.5rem 1rem;
        color: black;
        text-decoration: none;
    }

    .nav-link.selected-link {
        font-weight: bold;
        background-color: lightgray;
        border-radius: 8px;
    }
`

// Agrega el estilo CSS al documento
const styleSheet = document.createElement('style')

styleSheet.type = 'text/css'
styleSheet.innerText = styles
document.head.appendChild(styleSheet)

export default NavbarContent
