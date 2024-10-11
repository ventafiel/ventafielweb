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
import { TourProvider } from '@reactour/tour'
import {
  fidelizacionSteps,
  contenidoSteps,
  gifCardSteps,
  reservacionesSteps,
  ecommerceSteps,
  sorteoSteps,
  referimientosSteps,
  soporteSteps,
  comprobanteSteps,
  miEmpresaSteps,
  ticketSteps
} from '@/app/[lang]/(dashboard)/home/steps'

const LayoutContent = ({ children }: ChildrenType) => {
  // Hooks
  const { settings } = useSettings()

  // Vars
  const contentCompact = settings.contentWidth === 'compact'
  const contentWide = settings.contentWidth === 'wide'
  const pathname = usePathname()

  const modulos = JSON.parse(localStorage.getItem('Values')!).modulos
  const datos  = JSON.parse(window.localStorage.getItem('Values')!)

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

      if (submenu) {
        return submenu.accionesDtos.some((item: string) => String(item.link) === path)
      } else {
        return false
      }
    }
  }

  if (!VerificarMenu(pathname.substring(3))) {
    if(datos.tipoUsuariO=='v'){
      redirect('/MyCompany')

    }else{

      redirect('/MyCompany')
    }
  }

  const path = pathname.split('/').filter(segment => segment.length > 0)

  if (path.length == 3) {
    if (!verificacionSubmodulo(pathname.substring(3))) {
      if(datos.tipoUsuariO=='v'){
        redirect('/MyCompany')
  
      }else{
  
        redirect('/MyCompany')
      }    }
  }

  if (path.length == 4) {
    if (!verificacionAcciones(pathname.substring(3))) {
      //redirect('/home')
    }
  }

  const pathParts = pathname.split('/').filter(Boolean)
  const productName = pathParts.length > 0 ? pathParts[1] : ''

  return (
    <StyledMain
      isContentCompact={contentCompact}
      className={classnames(verticalLayoutClasses.content, 'flex-auto', {
        [`${verticalLayoutClasses.contentCompact} is-full`]: contentCompact,
        [verticalLayoutClasses.contentWide]: contentWide
      })}
    >
      <TourProvider
        showDots={false}
        steps={
          productName == 'home'
            ? fidelizacionSteps
            : productName == 'Offers'
              ? contenidoSteps
              : productName == 'Giftcard'
                ? gifCardSteps
                : productName == 'Reservaciones'
                  ? reservacionesSteps
                  : productName == 'Shopping'
                    ? ecommerceSteps
                    : productName == 'Sorteo'
                      ? sorteoSteps
                      : productName == 'Referral'
                        ? referimientosSteps
                        : productName == 'Support'
                          ? soporteSteps
                          : productName == 'Vouchers'
                            ? comprobanteSteps
                            : productName == 'MyCompany'
                              ? miEmpresaSteps
                              : productName == 'Tickets'
                                ? ticketSteps
                                : []
        }
        badgeContent={({ totalSteps, currentStep }) => currentStep + 1 + '/' + totalSteps}
        beforeClose={() => {
          localStorage.setItem('isTourOpen', 'false')
        }}
        styles={{
          popover: base => ({
            ...base,
            borderRadius: 10
          }),
          maskArea: base => ({ ...base, rx: 10 }),
          controls: base => ({ ...base, marginTop: 100 }),
          close: base => ({
            ...base,
            top: 0,
            right: 0,
            color: 'var(--mui-palette-text-disabled)',
            position: 'absolute',
            boxShadow: 'var(--mui-customShadows-xs)',
            transform: 'translate(7px, -8px)',
            borderRadius: '10%',
            backgroundColor: '#FFFFFF',
            transition: 'transform 0.25s ease-in-out, box-shadow 0.25s ease-in-out, scale 0.25s ease-in-out',
            blockSize: '30px',
            inlineSize: '30px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 5,
            '&:hover': {
              blockSize: '25px',
              inlineSize: '25px',
              boxShadow: 'var(--mui-customShadows-sm)',
              transform: 'translate(7px, -5px)'
            }
          })
        }}
      >
        {children}
      </TourProvider>
    </StyledMain>
  )
}

export default LayoutContent
