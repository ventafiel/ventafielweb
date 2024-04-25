'use client'

import React, { useState, useEffect } from 'react'

import { useParams, usePathname } from 'next/navigation'

import classnames from 'classnames'

// Importaciones de componentes
import UserDropdown from '@components/layout/shared/UserDropdown'
import LanguageDropdown from '../shared/LanguageDropdown'

// Importaciones de utilidades
import { verticalLayoutClasses } from '@layouts/utils/layoutClasses'

// Importar `RouteItem`, `getHome` y `getGiftcard`
import type { RouteItem } from '@/app/AppSubMenus/home'
import { getHome } from '@/app/AppSubMenus/home'
import { getGiftcard } from '@/app/AppSubMenus/Giftcard'

// Componente `NavbarLink` para representar cada enlace
const NavbarLink: React.FC<{ item: RouteItem; isSelected: boolean; onClick: () => void }> = ({
  item,
  isSelected,
  onClick
}) => {
  const linkClasses = isSelected ? 'nav-link selected-link' : 'nav-link'

  return (
    <a href={item.route} className={classnames(linkClasses)} onClick={onClick}>
      {item.name}
    </a>
  )
}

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

  // Utiliza `useEffect` para cargar los datos cuando cambian `locale` o `pathname`
  useEffect(() => {
    async function fetchMenuItems() {
      // Decide si cargar datos de `getHome` o `getGiftcard` basado en `pathname`
      let data: RouteItem[]

      if (pathname.includes('/Giftcard')) {
        data = await getGiftcard(locale)
      } else {
        data = await getHome(locale)
      }

      // Actualiza el estado `menuItems` con los datos obtenidos
      setMenuItems(data)
    }

    fetchMenuItems()
  }, [locale, pathname])

  // Maneja la selección de un enlace
  const handleLinkClick = (index: number) => {
    localStorage.setItem('selectedIndex', index.toString())
    setSelectedIndex(index)
  }

  // Genera los enlaces utilizando `NavbarLink`
  const links = menuItems.map((item, index) => (
    <NavbarLink key={index} item={item} isSelected={index === selectedIndex} onClick={() => handleLinkClick(index)} />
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
