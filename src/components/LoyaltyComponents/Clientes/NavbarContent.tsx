'use client'

// Third-party Imports
import Link from 'next/link'

import { useParams } from 'next/navigation'

import classnames from 'classnames'

// Component Imports

// Util Imports
import { verticalLayoutClasses } from '@layouts/utils/layoutClasses'

const NavbarContent = () => {
  const params = useParams()
  const { lang: locale } = params

  // const direction = i18n.langDirection[params.lang]

  return (
    <div className={classnames(verticalLayoutClasses.navbarContent, 'flex items-center justify-between gap-4 is-full')}>
      <div className='flex items-center gap-4'>
        <Link href={`/${locale}/home/Customers`}>Clientes</Link>
        <Link href={`/${locale}/`}>Sorteo</Link>
        <Link href={`/${locale}/`}>Reportes</Link>
        <Link href={`/${locale}/`}>Sucursales</Link>
        <Link href={`/${locale}/`}>Tutorial</Link>
        <Link href={`/${locale}/`}>Configuracion</Link>
      </div>
      <div className='flex items-center'></div>
    </div>
  )
}

export default NavbarContent
