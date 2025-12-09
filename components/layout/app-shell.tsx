"use client"

import { usePathname } from 'next/navigation'
import { Sidebar } from '@/components/layout/sidebar'
import { Header } from '@/components/layout/header'
import { useState } from 'react'
import type React from 'react'

export function AppShell({ children }: { children: React.ReactNode }) {
	const pathname = usePathname() || '/'
	const [sidebarOpen, setSidebarOpen] = useState(false)
	const hideChrome = pathname === '/login'
	
	if (hideChrome) {
		return <>{children}</>
	}
	
	return (
		<div className="flex h-screen bg-gray-50 dark:bg-gray-900">
			{/* Mobile sidebar overlay */}
			{sidebarOpen && (
				<div 
					className="fixed inset-0 z-40 bg-black bg-opacity-50 lg:hidden"
					onClick={() => setSidebarOpen(false)}
				/>
			)}
			
			{/* Sidebar */}
			<div className={`
				fixed inset-y-0 left-0 z-50 w-64 transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0
				${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
			`}>
				<Sidebar onClose={() => setSidebarOpen(false)} />
			</div>
			
			{/* Main content */}
			<div className="flex-1 flex flex-col overflow-hidden lg:ml-0">
				<Header onMenuClick={() => setSidebarOpen(true)} />
				<main className="flex-1 overflow-x-hidden overflow-y-auto">{children}</main>
			</div>
		</div>
	)
}
