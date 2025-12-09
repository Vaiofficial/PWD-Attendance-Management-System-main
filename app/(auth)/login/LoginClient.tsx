"use client"

import type React from "react"
import { useState } from "react"
import { Activity, CheckCircle, Eye, EyeOff, Lock, Mail, MapPin, School, Shield, User } from "lucide-react"
import { toast } from "sonner"

// Skeleton Loader Components
const SkeletonLoader = ({ className }: { className?: string }) => (
	<div className={`animate-pulse bg-gray-200 dark:bg-gray-700 rounded ${className}`} />
)

const FormSkeleton = () => (
	<div className="w-full max-w-md bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-0 shadow-2xl rounded-lg p-6">
		<div className="text-center pb-4">
			<SkeletonLoader className="h-8 w-24 mx-auto mb-2" />
			<SkeletonLoader className="h-4 w-48 mx-auto" />
		</div>
		<div className="grid grid-cols-2 gap-2 mb-6">
			<SkeletonLoader className="h-10" />
			<SkeletonLoader className="h-10" />
		</div>
		<div className="space-y-4">
			<div>
				<SkeletonLoader className="h-4 w-32 mb-2" />
				<SkeletonLoader className="h-10" />
			</div>
			<div>
				<SkeletonLoader className="h-4 w-20 mb-2" />
				<SkeletonLoader className="h-10" />
			</div>
			<div className="flex items-center justify-between">
				<SkeletonLoader className="h-4 w-24" />
				<SkeletonLoader className="h-4 w-28" />
			</div>
			<SkeletonLoader className="h-12 w-full" />
		</div>
	</div>
)

export default function LoginClient() {
	const [showPassword, setShowPassword] = useState(false)
	const [loginType, setLoginType] = useState<'school' | 'admin' | 'district'>('school')
	const [formData, setFormData] = useState({ schoolCode: '', adminEmail: '', districtCode: '', password: '', rememberMe: true })
	const [error, setError] = useState<string | null>(null)
	const [loading, setLoading] = useState(false)

	async function handleLogin(e: React.FormEvent) {
		e.preventDefault()
		setError(null)
		setLoading(true)
		try {
			let email: string
			if (loginType === 'school') {
				const v = formData.schoolCode.trim()
				email = v.includes('@') ? v : `${v}@gmail.com`
			} else if (loginType === 'district') {
				const v = formData.districtCode.trim()
				email = v.includes('@') ? v : `district@demo.com`
			} else {
				email = formData.adminEmail.trim()
			}

			const res = await fetch('/api/auth/login', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ email, password: formData.password }),
			})
			const body = await res.json().catch(() => ({}))
			if (!res.ok) throw new Error(body?.error || 'Login failed')
			toast.success('Logged in successfully')
			
			// Use the redirect from API response or default to pwd-dashboard
			const redirectUrl = body.redirect || '/pwd-dashboard'
			window.location.href = redirectUrl
		} catch (e: any) {
			setError(e?.message || 'Login failed')
		} finally {
			setLoading(false)
		}
	}

	return (
		<div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-yellow-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 flex items-center justify-center p-4">
			<div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-2 gap-8">
				<div className="flex flex-col justify-center space-y-8">
					<div className="text-center lg:text-left">
						<div className="flex items-center justify-center lg:justify-start gap-3 mb-6">
							<div className="w-12 h-12 bg-gradient-to-br from-[#fbac1b] to-amber-500 rounded-xl flex items-center justify-center">
								<Activity className="h-7 w-7 text-black" />
							</div>
							<div>
								<h1 className="text-2xl font-bold text-gray-900 dark:text-white">Attendance System</h1>
								<p className="text-sm text-gray-600 dark:text-gray-400">Government of Maharashtra</p>
							</div>
						</div>
						<h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">Welcome to PwDs Welfare Department</h2>
						<p className="text-lg text-gray-600 dark:text-gray-400 mb-8">Integrated Aadhaar-Based Face Recognition Biometric Attendance System for 932 Schools</p>
						<div className="space-y-4">
							<div className="flex items-center gap-3"><CheckCircle className="w-5 h-5 text-green-500" /><span className="text-gray-700 dark:text-gray-300">Real-time Attendance Tracking</span></div>
							<div className="flex items-center gap-3"><CheckCircle className="w-5 h-5 text-green-500" /><span className="text-gray-700 dark:text-gray-300">Aadhaar-based Authentication</span></div>
							<div className="flex items-center gap-3"><CheckCircle className="w-5 h-5 text-green-500" /><span className="text-gray-700 dark:text-gray-300">Comprehensive Reporting</span></div>
							<div className="flex items-center gap-3"><CheckCircle className="w-5 h-5 text-green-500" /><span className="text-gray-700 dark:text-gray-300">Multi-language Support</span></div>
						</div>
					</div>
					<div className="bg-white/50 dark:bg-gray-800/50 rounded-lg p-6 backdrop-blur-sm">
						<h3 className="font-semibold text-gray-900 dark:text-white mb-4">Need Help?</h3>
						<div className="space-y-3 text-sm text-gray-600 dark:text-gray-400">
							<div className="flex items-center gap-2"><User className="w-4 h-4" /><span>1800-123-4567</span></div>
							<div className="flex items-center gap-2"><Mail className="w-4 h-4" /><span>support@pwds.gov.mh.in</span></div>
						</div>
					</div>
				</div>
				<div className="flex items-center justify-center">
					{loading ? (
						<FormSkeleton />
					) : (
					<div className="w-full max-w-md bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-0 shadow-2xl rounded-lg p-6">
					<div className="text-center pb-4">
						<h3 className="text-2xl font-bold">Sign In</h3>
						<p className="text-sm text-gray-600">Access your dashboard to manage attendance and reports</p>
					</div>

					{/* Demo Credentials Banner - HIDDEN */}
					{/* <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-3 mb-4">
						<p className="text-xs font-semibold text-blue-900 dark:text-blue-100 mb-2">🎯 Demo Credentials</p>
						<div className="space-y-1 text-xs text-blue-800 dark:text-blue-200">
							<div><strong>School:</strong> school@demo.com / demo123</div>
							<div><strong>District:</strong> district@demo.com / demo123</div>
							<div><strong>Admin:</strong> admin@demo.com / demo123</div>
						</div>
					</div> */}

					{/* Quick Demo Login Buttons - HIDDEN */}
					{/* <div className="grid grid-cols-3 gap-2 mb-4">
						<button
							type="button"
							className="text-xs py-2 px-2 border rounded hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
							onClick={() => {
								setLoginType('school')
								setFormData({ ...formData, schoolCode: 'school@demo.com', password: 'demo123' })
							}}
						>
							School Demo
						</button>
						<button
							type="button"
							className="text-xs py-2 px-2 border rounded hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
							onClick={() => {
								setLoginType('district')
								setFormData({ ...formData, districtCode: 'district@demo.com', password: 'demo123' })
							}}
						>
							District Demo
						</button>
						<button
							type="button"
							className="text-xs py-2 px-2 border rounded hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
							onClick={() => {
								setLoginType('admin')
								setFormData({ ...formData, adminEmail: 'admin@demo.com', password: 'demo123' })
							}}
						>
							Admin Demo
						</button>
					</div> */}

					<div className="grid grid-cols-3 gap-2 mb-6">
						<button type="button" className={`border rounded px-2 py-2 text-sm ${loginType === 'school' ? 'bg-[#fbac1b] text-black' : ''}`} onClick={() => setLoginType('school')}>
							<School className="w-4 h-4 inline mr-1" /> School
						</button>
						<button type="button" className={`border rounded px-2 py-2 text-sm ${loginType === 'district' ? 'bg-[#fbac1b] text-black' : ''}`} onClick={() => setLoginType('district')}>
							<MapPin className="w-4 h-4 inline mr-1" /> District
						</button>
						<button type="button" className={`border rounded px-2 py-2 text-sm ${loginType === 'admin' ? 'bg-[#fbac1b] text-black' : ''}`} onClick={() => setLoginType('admin')}>
							<Shield className="w-4 h-4 inline mr-1" /> Admin
						</button>
					</div>
					<form onSubmit={handleLogin} className="space-y-4">
						{loginType === 'district' ? (
							<div>
								<label className="block text-sm mb-1">District Code (or Email)</label>
								<div className="relative">
									<MapPin className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
									<input className="w-full border rounded pl-10 px-3 py-2" placeholder="Enter your district code or email" value={formData.districtCode} onChange={(e) => setFormData({ ...formData, districtCode: e.target.value })} required autoComplete="username"/>
								</div>
							</div>
						) : loginType === 'school' ? (
							<div>
								<label className="block text-sm mb-1">School Code (or Email)</label>
								<div className="relative">
									<School className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
									<input className="w-full border rounded pl-10 px-3 py-2" placeholder="Enter your school code or email" value={formData.schoolCode} onChange={(e) => setFormData({ ...formData, schoolCode: e.target.value })} required autoComplete="username"/>
								</div>
							</div>
						) : (
							<div>
								<label className="block text-sm mb-1">Email</label>
								<div className="relative">
									<Mail className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
									<input className="w-full border rounded pl-10 px-3 py-2" placeholder="Enter your email" value={formData.adminEmail} onChange={(e) => setFormData({ ...formData, adminEmail: e.target.value })} required autoComplete="email"/>
								</div>
							</div>
						)}
							<div>
								<label className="block text-sm mb-1">Password</label>
								<div className="relative">
									<Lock className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
									<input
									className="w-full border rounded pl-10 pr-10 px-3 py-2"
									type={showPassword ? 'text' : 'password'}
									placeholder="Enter your password"
									value={formData.password}
									onChange={(e) => setFormData({ ...formData, password: e.target.value })}
									required
									autoComplete="current-password"
									name="password"
									id="password"
								/>
									<button type="button" className="absolute right-1 top-1 h-8 w-8 p-0" onClick={() => setShowPassword(!showPassword)}>
										{showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
									</button>
								</div>
							</div>
							<div className="flex items-center justify-between">
								<div className="flex items-center space-x-2">
									<input type="checkbox" id="rememberMe" checked={formData.rememberMe} onChange={(e) => setFormData({ ...formData, rememberMe: e.target.checked })} className="rounded border-gray-300" />
									<label htmlFor="rememberMe" className="text-sm">Remember me</label>
								</div>
								<button type="button" className="text-[#fbac1b]">Forgot password?</button>
							</div>
							{error && <div className="text-sm text-red-600">{error}</div>}
							<button disabled={loading} type="submit" className="w-full bg-[#fbac1b] hover:bg-[#fbac1b]/90 text-black font-medium px-4 py-2 rounded">{loading ? 'Signing in...' : 'Sign In'}</button>
						</form>
					</div>
					)}
				</div>
			</div>
		</div>
	)
}
