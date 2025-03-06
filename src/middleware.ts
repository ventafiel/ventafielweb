import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

// Third-party Imports
import Negotiator from 'negotiator'
import { match as matchLocale } from '@formatjs/intl-localematcher'

// Config Imports
import { i18n } from '@configs/i18n'

// Util Imports
import { getLocalizedUrl, isUrlMissingLocale } from '@/utils/i18n'
import { ensurePrefix } from '@/utils/string'

// Zustand Store Import
import { useDataEmpresa } from '@/store/dataStore'
import cookie from 'cookie'

// Constants
// const HOME_PAGE_URL = '/home'
// //OJO ESTO ES PARA QUE MIENTRASTANTO ENTRE AL LOGIN
//OJO ESTO ES PARA QUE MIENTRASTANTO ENTRE AL LOGIN
const HOME_PAGE_URL = '/login'
const LOGIN_PAGE_URL = '/login'

// Temporary token for simulation
// const TOKEN = false // Change this to simulate user login status

// Helper function to access Zustand state outside of React
const getEmpresaid = () => {
  // You can use the store's getState method to get the current state
  const { empresaid } = useDataEmpresa.getState()
 
  
  // const bears = useStore((state) => state.empresaid)
  return empresaid
}

const getLocale = (request: NextRequest): string | undefined => {
  const cookies = cookie.parse(request.headers.get('cookie') || '')
  const cookieLocale = cookies['language-selected']

  if (cookieLocale) {
    return cookieLocale // Si la cookie existe, retorna el idioma guardado
  }

  // Try to get locale from URL
  const urlLocale = i18n.locales.find(locale => request.nextUrl.pathname.startsWith(`/${locale}`))

  if (urlLocale) return urlLocale

  // Negotiator expects plain object so we need to transform headers
  const negotiatorHeaders: Record<string, string> = {}

  request.headers.forEach((value, key) => (negotiatorHeaders[key] = value))

  // @ts-ignore locales are readonly
  const locales: string[] = i18n.locales

  // Use negotiator and intl-localematcher to get best locale
  const languages = new Negotiator({ headers: negotiatorHeaders }).languages(locales)

  const locale = matchLocale(languages, locales, i18n.defaultLocale)

  return locale
}

const localizedRedirect = (url: string, locale: string | undefined, request: NextRequest) => {
  let _url = url

  const isLocaleMissing = isUrlMissingLocale(_url)

  if (isLocaleMissing) {
    // e.g. incoming request is /products
    // The new URL is now /en/products
    _url = getLocalizedUrl(_url, locale ?? i18n.defaultLocale)
  }

  let _basePath = process.env.BASEPATH ?? ''

  _basePath = _basePath.replace('demo-1', request.headers.get('X-server-header') ?? 'demo-1')

  _url = ensurePrefix(_url, `${_basePath ?? ''}`)

  const redirectUrl = new URL(_url, request.url).toString()

  return NextResponse.redirect(redirectUrl)
}

export default async function middleware(request: NextRequest) {
  // Get locale from request headers
  const locale = getLocale(request)

  const pathname = request.nextUrl.pathname

  // Debugging: log current pathname and empresaid
  // console.log('Current pathname:', pathname)
  // console.log('Empresaid:', getEmpresaid())

  // Token verification simulation
  // const isLoggedIn = TOKEN
  const empresaid = getEmpresaid()

  // If the user is not logged in and is trying to access a private route
  if (!empresaid) {
    if (!pathname.startsWith('/login') && pathname !== `/${locale}/login`) {
      return localizedRedirect(LOGIN_PAGE_URL, locale, request)
    }
  } else {
    // If the user is logged in and is trying to access the login page for logging out
    // Ensure empresaid is set to 0 when the request comes from another page except login
    if (empresaid && !pathname.startsWith('/login') && pathname !== `/${locale}/login`) {
      useDataEmpresa.getState().changedatalogged(empresaid)
    }

    // If the user is logged in and is trying to access root page, redirect to the home page
    if (pathname === '/' || pathname === `/${locale}`) {
      return localizedRedirect(HOME_PAGE_URL, locale, request)
    }
  }

  // If pathname already contains a locale, return next() else redirect with localized URL
  return isUrlMissingLocale(pathname) ? localizedRedirect(pathname, locale, request) : NextResponse.next()
}

// Matcher Config
export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - all items inside the public folder
     *    - images (public images)
     *    - next.svg (Next.js logo)
     *    - vercel.svg (Vercel logo)
     */
    '/((?!api|_next/static|_next/image|favicon.ico|.+?/hook-examples|.+?/menu-examples|images|next.svg|vercel.svg).*)'
  ]
}
