'use client'

// Third-party Imports
import classnames from 'classnames'
import { usePathname, redirect } from 'next/navigation'

// Type Imports
import type { ChildrenType } from '@core/types'

// Hook Imports
import { useSettings } from '@core/hooks/useSettings'

// Util Imports
import { verticalLayoutClasses } from '@layouts/utils/layoutClasses'

// Styled Component Imports
import StyledMain from '@layouts/styles/shared/StyledMain'

const LayoutContent = ({ children }: ChildrenType) => {
  // Hooks
  const { settings } = useSettings()

  // Vars
  const contentCompact = settings.contentWidth === 'compact'
  const contentWide = settings.contentWidth === 'wide'
  const pathname = usePathname()

  const modulos = JSON.parse(localStorage.getItem('Values')!).modulos

  const VerificarMenu = (Path: string) => {
    return modulos.some((item: any) => Path.includes(item.link))
  }

  const verificacionSubmodulo = (path: string) => {
    const modulo = modulos.find((item: any) => path.includes(item.link))

    if (modulo) {
      return modulo.opcionesDto.some((item: string) => String(item.link) === path)
    } else {
      return false
    }
  }

  const verificacionAcciones = (path: string) => {

    const modulo = modulos.find((item: any) => path.includes(item.link))

    if (modulo) {

      const submenu = modulo.opcionesDto.find((item: any) => path.includes(item.link))

      if(submenu){

            return submenu.accionesDtos.some((item: string) => String(item.link) === path)
      }
      else {
        return false
      }
    } 
  }

  if (!VerificarMenu(pathname.substring(3))) {
    redirect('/home')
  }

  const path = pathname.split('/').filter(segment => segment.length > 0)

  if (path.length == 3){
    if (!verificacionSubmodulo(pathname.substring(3))) {
      redirect('/home')
    }
  }

  if(path.length == 4){
    if(!verificacionAcciones(pathname.substring(3))){
        redirect('/home')
    }
  }

  return (
    <StyledMain
      isContentCompact={contentCompact}
      className={classnames(verticalLayoutClasses.content, 'flex-auto', {
        [`${verticalLayoutClasses.contentCompact} is-full`]: contentCompact,
        [verticalLayoutClasses.contentWide]: contentWide
      })}
    >
      {children}
    </StyledMain>
  )
}

export default LayoutContent
