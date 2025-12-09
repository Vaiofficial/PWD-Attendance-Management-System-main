import en from "@/messages/en.json"
import hi from "@/messages/hi.json"
import mr from "@/messages/mr.json"

export const supportedLocales = ["en", "hi", "mr"] as const
export type AppLocale = typeof supportedLocales[number]

export function getMessages(locale: string) {
  const normalized: AppLocale = supportedLocales.includes(locale as AppLocale) ? (locale as AppLocale) : "en"
  const all: Record<AppLocale, any> = { en, hi, mr }
  return all[normalized]
}


