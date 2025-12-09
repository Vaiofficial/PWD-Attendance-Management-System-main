import type React from "react"
import { NextIntlClientProvider } from "next-intl"
import { getMessages } from "@/lib/i18n/config"
import { getLocaleFromCookie } from "@/lib/i18n/locale"
import { ThemeProvider } from "@/components/theme-provider"
import "../globals.css"

export default async function AuthLayout({ children }: { children: React.ReactNode }) {
	const locale = await getLocaleFromCookie()
	const messages = getMessages(locale)
	return (
		<NextIntlClientProvider messages={messages} locale={locale} timeZone="Asia/Kolkata">
			<ThemeProvider attribute="class" defaultTheme="light" enableSystem disableTransitionOnChange>
				<main className="min-h-screen">{children}</main>
			</ThemeProvider>
		</NextIntlClientProvider>
	)
}
