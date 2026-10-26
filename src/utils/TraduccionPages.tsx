'use client'
import enTranslations from '@/data/dictionaries/en.json'
import esTranslations from '@/data/dictionaries/es.json'
import frTranslations from '@/data/dictionaries/fr.json'

//import arTranslations from '@/data/dictionaries/ar.json'

export function TraduccionPages(params: any): any {
  let locale = params?.lang

  if (Array.isArray(locale)) {
    locale = locale[0]
  }

  let translations

  switch (locale) {
    case 'es':
      translations = esTranslations
      break
    case 'en':
      translations = enTranslations
      break
    case 'fr':
      translations = frTranslations
      break

    /*case 'ar':
      translations = arTranslations
      break*/
    default:
      translations = enTranslations
      break
  }

  return translations
}
