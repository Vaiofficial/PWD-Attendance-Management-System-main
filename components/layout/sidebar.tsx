"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Badge } from "@/components/ui/badge"
import {
  LayoutDashboard,
  School,
  Users,
  Calendar,
  BarChart3,
  Settings,
  UserPlus,
  Smartphone,
  HelpCircle,
  MessageSquare,
  GraduationCap,
  Phone,
  FileText,
  Activity,
  MapPin,
  LinkIcon,
  ChevronDown,
  ChevronRight,
  Megaphone,
  User,
  Building2,
} from "lucide-react"
import { useState } from "react"
import { useTranslations } from "next-intl"

const getNavigationItems = (t: any) => [
  // {
  //   name: t("dashboard"),
  //   href: "/",
  //   icon: LayoutDashboard,
  // },
  {
    name: "KPI Dashboard",
    href: "/pwd-dashboard",
    icon: BarChart3,
  },
  {
    name: t("schools"),
    href: "/schools",
    icon: School,
  },
  {
    name: t("students"),
    href: "/students",
    icon: Users,
  },
  {
    name: t("staff"),
    href: "/staff",
    icon: GraduationCap,
  },
  {
    name: t("attendance"),
    href: "/attendance",
    icon: Calendar,
  },
  {
    name: t("analytics"),
    href: "/analytics",
    icon: BarChart3,
  },
  {
    name: t("districts"),
    href: "/districts",
    icon: MapPin,
  },
  {
    name: "District Dashboard",
    href: "/district/dashboard",
    icon: Building2,
  },
  {
    name: "School Dashboard",
    href: "/school-dashboard",
    icon: School,
  },
  {
    name: t("devices"),
    href: "/devices",
    icon: Smartphone,
  },
  {
    name: t("integration"),
    href: "/integration",
    icon: LinkIcon,
  },
  {
    name: t("announcements"),
    href: "/announcements",
    icon: Megaphone,
  },
  {
    name: "User Management", // Or use a translation key if preferred
    href: "/admin/users", // The path to your new page
    icon: User, // Use the User icon
  },
  {
    name: t("profile"),
    href: "/profile",
    icon: User,
  },
]

const getOnboardingItems = (t: any) => [
  {
    name: t("schools"),
    href: "/onboarding/schools",
    icon: School,
  },
  {
    name: t("students"),
    href: "/onboarding/students",
    icon: Users,
  },
  {
    name: t("staff"),
    href: "/onboarding/staff",
    icon: GraduationCap,
  },
  {
    name: t("devices"),
    href: "/onboarding/devices",
    icon: Smartphone,
  },
]

const getSupportItems = (t: any) => [
  {
    name: t("helpDesk"),
    href: "/help-desk",
    icon: MessageSquare,
    badge: "New",
  },
  {
    name: t("contactUs"),
    href: "/contact",
    icon: Phone,
  },
]


interface SidebarProps {
  onClose?: () => void
}

export function Sidebar({ onClose }: SidebarProps) {
  const pathname = usePathname()
  const [onboardingOpen, setOnboardingOpen] = useState(false)
  const [supportOpen, setSupportOpen] = useState(false)
  const t = useTranslations("Sidebar")
  
  const navigation = getNavigationItems(t)
  const onboardingItems = getOnboardingItems(t)
  const supportItems = getSupportItems(t)

  return (
    <div className="flex h-full w-64 flex-col bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800">
      {/* Logo */}
      <div className="flex h-16 items-center justify-between px-6 border-b border-gray-200 dark:border-gray-800">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-gradient-to-br from-[#fbac1b] to-amber-500 rounded-lg flex items-center justify-center">
            <Activity className="h-5 w-5 text-black" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-gray-900 dark:text-white">{t("attendanceManagement").split(' ')[0]}</h1>
            <p className="text-xs text-gray-500 dark:text-gray-400">{t("attendanceManagement").split(' ').slice(1).join(' ')}</p>
          </div>
        </div>
        {/* Mobile close button */}
        <button
          onClick={onClose}
          className="lg:hidden p-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-800"
        >
          <svg className="h-5 w-5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <ScrollArea className="flex-1 px-3 py-4">
        <nav className="space-y-2">
          {/* Main Navigation */}
          <div className="space-y-1">
            {navigation.map((item) => {
              const isActive = pathname === item.href
              return (
                <Link key={item.name} href={item.href}>
                  <Button
                    variant={isActive ? "default" : "ghost"}
                    className={cn(
                      "w-full justify-start gap-3 h-10",
                      isActive
                        ? "bg-[#fbac1b] hover:bg-[#fbac1b]/90 text-black"
                        : "hover:bg-gray-100 dark:hover:bg-gray-800",
                    )}
                  >
                    <item.icon className="h-4 w-4" />
                    {item.name}
                  </Button>
                </Link>
              )
            })}
          </div>

          {/* Onboarding Section */}
          <div className="pt-4">
            <Button
              variant="ghost"
              className="w-full justify-between h-8 px-2 text-xs font-medium text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
              onClick={() => setOnboardingOpen(!onboardingOpen)}
            >
              <span className="flex items-center gap-2">
                <UserPlus className="h-3 w-3" />
                {t("onboarding")}
              </span>
              {onboardingOpen ? <ChevronDown className="h-3 w-3" /> : <ChevronRight className="h-3 w-3" />}
            </Button>
            {onboardingOpen && (
              <div className="mt-1 space-y-1 pl-2">
                {onboardingItems.map((item) => {
                  const isActive = pathname === item.href
                  return (
                    <Link key={item.name} href={item.href}>
                      <Button
                        variant={isActive ? "default" : "ghost"}
                        size="sm"
                        className={cn(
                          "w-full justify-start gap-3 h-8",
                          isActive
                            ? "bg-[#fbac1b] hover:bg-[#fbac1b]/90 text-black"
                            : "hover:bg-gray-100 dark:hover:bg-gray-800",
                        )}
                      >
                        <item.icon className="h-3 w-3" />
                        {item.name}
                      </Button>
                    </Link>
                  )
                })}
              </div>
            )}
          </div>

          {/* Support Section */}
          <div className="pt-4">
            <Button
              variant="ghost"
              className="w-full justify-between h-8 px-2 text-xs font-medium text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
              onClick={() => setSupportOpen(!supportOpen)}
            >
              <span className="flex items-center gap-2">
                <HelpCircle className="h-3 w-3" />
                {t("support")}
              </span>
              {supportOpen ? <ChevronDown className="h-3 w-3" /> : <ChevronRight className="h-3 w-3" />}
            </Button>
            {supportOpen && (
              <div className="mt-1 space-y-1 pl-2">
                {supportItems.map((item) => {
                  const isActive = pathname === item.href
                  return (
                    <Link key={item.name} href={item.href}>
                      <Button
                        variant={isActive ? "default" : "ghost"}
                        size="sm"
                        className={cn(
                          "w-full justify-start gap-3 h-8",
                          isActive
                            ? "bg-[#fbac1b] hover:bg-[#fbac1b]/90 text-black"
                            : "hover:bg-gray-100 dark:hover:bg-gray-800",
                        )}
                      >
                        <item.icon className="h-3 w-3" />
                        {item.name}
                        {item.badge && (
                          <Badge variant="outline" className="text-xs flex items-center justify-center">
                            {item.badge}
                          </Badge>
                        )}
                      </Button>
                    </Link>
                  )
                })}
              </div>
            )}
          </div>

        </nav>
      </ScrollArea>

      {/* Footer */}
      <div className="border-t border-gray-200 dark:border-gray-800 mt-auto p-4">
        <div className="text-center">
          <p className="text-xs text-gray-500 dark:text-gray-400">v2.1.0 • Government of Maharashtra</p>
        </div>
      </div>
    </div>
  )
}
