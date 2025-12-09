"use server"

import { cookies } from "next/headers"
import { supportedLocales, type AppLocale } from "./config"

const COOKIE_NAME = "locale"

export async function getLocaleFromCookie(): Promise<AppLocale> {
  const store = await cookies()
  const cookie = store.get(COOKIE_NAME)?.value
  if (cookie && supportedLocales.includes(cookie as AppLocale)) {
    return cookie as AppLocale
  }
  return "en"
}

export async function setLocaleCookie(locale: string) {
  const normalized = supportedLocales.includes(locale as AppLocale) ? locale : "en"
  cookies().set(COOKIE_NAME, normalized, { path: "/", httpOnly: false })
}


