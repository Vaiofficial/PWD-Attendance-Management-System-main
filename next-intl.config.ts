import type {Pathnames} from 'next-intl/navigation'

export const locales = ['en', 'hi', 'mr'] as const
export const defaultLocale = 'en' as const

export type AppLocale = typeof locales[number]

export const pathnames: Pathnames<AppLocale> = {
}

export default {
  locales,
  defaultLocale
}


