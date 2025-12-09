import { getRequestConfig } from 'next-intl/server'
import en from '@/messages/en.json'
import hi from '@/messages/hi.json'
import mr from '@/messages/mr.json'

export default getRequestConfig(async ({requestLocale}) => {
	const supported = ['en', 'hi', 'mr'] as const
	const fallback = 'en' as const
	const locale = (await requestLocale) ?? fallback
	const normalized = (supported as readonly string[]).includes(locale) ? locale : fallback
	const messages: Record<string, any> = { en, hi, mr }
	return {
		locale: normalized,
		messages: messages[normalized]
	}
})
