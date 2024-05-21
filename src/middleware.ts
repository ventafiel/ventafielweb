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

// Constants
const HOME_PAGE_URL = '/home'
const LOGIN_PAGE_URL = '/login'

// const getToken = (request: any) => {
//   const cookies = request.headers.get('cookie') || ''
//   const tokenMatch = cookies.match(/(?:^|;\s*)token=([^;]*)/)

//   return tokenMatch ? tokenMatch[1] : null
// }
// const valor = JSON.parse(localStorage.getItem('Values')!)

const getLocale = (request: NextRequest): string | undefined => {
  const urlLocale = i18n.locales.find(locale => request.nextUrl.pathname.startsWith(`/${locale}`))

  if (urlLocale) return urlLocale

  const negotiatorHeaders: Record<string, string> = {}

  request.headers.forEach((value, key) => (negotiatorHeaders[key] = value))

  // @ts-ignore locales are readonly
  const locales: string[] = i18n.locales
  const languages = new Negotiator({ headers: negotiatorHeaders }).languages(locales)
  const locale = matchLocale(languages, locales, i18n.defaultLocale)

  return locale
}

const localizedRedirect = (url: string, locale: string | undefined, request: NextRequest) => {
  let _url = url
  const isLocaleMissing = isUrlMissingLocale(_url)

  if (isLocaleMissing) {
    _url = getLocalizedUrl(_url, locale ?? i18n.defaultLocale)
  }

  let _basePath = process.env.BASEPATH ?? ''

  _basePath = _basePath.replace('demo-1', request.headers.get('X-server-header') ?? 'demo-1')
  _url = ensurePrefix(_url, `${_basePath ?? ''}`)

  const redirectUrl = new URL(_url, request.url).toString()

  return NextResponse.redirect(redirectUrl)
}

export default async function middleware(request: NextRequest) {
  const locale = getLocale(request)
  const pathname = request.nextUrl.pathname

  // const empresaid = getToken(request)
  const empresaid = ''

  if (!empresaid) {
    if (!pathname.startsWith('/login') && pathname !== `/${locale}/login`) {
      return localizedRedirect(LOGIN_PAGE_URL, locale, request)
    }
  } else {
    if (empresaid === 0 && !pathname.startsWith('/login') && pathname !== `/${locale}/login`) {
      // Aquí puedes manejar la lógica de cambio de estado si es necesario
      return localizedRedirect(LOGIN_PAGE_URL, locale, request)
    }

    if (pathname === '/' || pathname === `/${locale}`) {
      return localizedRedirect(HOME_PAGE_URL, locale, request)
    }
  }

  return isUrlMissingLocale(pathname) ? localizedRedirect(pathname, locale, request) : NextResponse.next()
}

// Matcher Config
export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico|.+?/hook-examples|.+?/menu-examples|images|next.svg|vercel.svg).*)'
  ]
}
