import type React from "react"
import type { Metadata } from "next"
import { Inter } from "next/font/google"
import "./globals.css"
import { NextIntlClientProvider } from "next-intl"
import { getMessages } from "@/lib/i18n/config"
import { getLocaleFromCookie } from "@/lib/i18n/locale"
import { AppShell } from "@/components/layout/app-shell"
import { ThemeProvider } from "../components/theme-provider"
import { Toaster } from "sonner"

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "PwDs Welfare Department - Attendance System",
  description: "Integrated Aadhaar-Based Face Recognition Biometric Attendance System for 932 Schools",
  }

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const locale = await getLocaleFromCookie()
  const messages = getMessages(locale)
  return (
    <html lang={locale} suppressHydrationWarning>
      <body className={inter.className}>
        <NextIntlClientProvider messages={messages} locale={locale} timeZone="Asia/Kolkata">
          <ThemeProvider attribute="class" defaultTheme="light" enableSystem disableTransitionOnChange>
            <Toaster 
              richColors 
              position="top-right" 
              closeButton 
              expand={false}
              visibleToasts={3}
              theme="light"
            />
            <AppShell>{children}</AppShell>
          </ThemeProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  )
}
