export const i18n = {
  defaultLocale: 'es',
  locales: ['en', 'fr', 'ar', 'es','cn',],
  langDirection: {
    en: 'ltr',
    fr: 'ltr',
    ar: 'rtl',
    es: 'ltr',
    cn: 'ltr',
  }
} as const

export type Locale = (typeof i18n)['locales'][number]
