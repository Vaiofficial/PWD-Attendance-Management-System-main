"use client"

import { Bell, Search, User, Moon, Sun, Mic, MicOff, Globe, Menu, X, Settings, User as UserIcon, LogOut } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { useTheme } from "next-themes"
import { useState, useEffect, useTransition } from "react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useLocale, useTranslations } from "next-intl"

// Define languages array at the top
const languages = [
  { code: "en", name: "EN", flag: "🇺🇸" },
  { code: "hi", name: "HI", flag: "🇮🇳" },
  { code: "mr", name: "MR", flag: "🇮🇳" },
]

interface Notification {
  id: string;
  title: string;
  message: string;
  is_read: boolean;
  created_at: string;
  notification_type: string;
}

interface User {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  role: {
    id: string;
    name: string;
  };
  avatar?: string;
  title?: string;
}

interface HeaderProps {
  onMenuClick?: () => void
}

export function Header({ onMenuClick }: HeaderProps) {
  const { theme, setTheme } = useTheme()
  const locale = useLocale()
  const t = useTranslations("Header")
  const [currentLanguage, setCurrentLanguage] = useState(locale || "en")
  const [isListening, setIsListening] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [recognition, setRecognition] = useState<any>(null)
  const [isPending, startTransition] = useTransition()
  const [mounted, setMounted] = useState(false)
  const [allNotifications, setAllNotifications] = useState<Notification[]>([])
  const [showRead, setShowRead] = useState(false) // Toggle to show/hide read notifications
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [userMenuOpen, setUserMenuOpen] = useState(false)

  // Calculate unread notifications
  const unreadNotifications = allNotifications.filter(n => !n.is_read)
  const readNotifications = allNotifications.filter(n => n.is_read)
  const unreadCount = unreadNotifications.length

  // Fetch user profile from Directus
  const fetchUserProfile = async () => {
    try {
      // The API route will handle getting the token from cookies
      const response = await fetch('/api/profile')
      
      if (response.ok) {
        const data = await response.json();
        // console.log('User profile data:', data.user);
        setCurrentUser(data.user);
      } else if (response.status === 401) {
        window.location.href = '/login';
      }
    } catch (error) {
      console.error('Error fetching user profile:', error);
    }
  }

  // Fetch notifications from Directus
  const fetchNotifications = async () => {
    try {
      // The API route will handle getting the token from cookies
      const response = await fetch('/api/notifications')
      
      if (response.ok) {
        const data = await response.json()
        setAllNotifications(data.notifications)
      } else if (response.status === 401) {
        // Token expired or invalid, redirect to login
        window.location.href = '/login'
      }
    } catch (error) {
      console.error('Error fetching notifications:', error)
    }
  }

  // Mark notification as read
  const markAsRead = async (notificationId: string) => {
    try {
      const response = await fetch(`/api/notifications/${notificationId}/read`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ is_read: true })
      })

      if (response.ok) {
        // Update local state
        setAllNotifications(prev => 
          prev.map(notif => 
            notif.id === notificationId ? { ...notif, is_read: true } : notif
          )
        )
      } else if (response.status === 401) {
        window.location.href = '/login'
      }
    } catch (error) {
      console.error('Error marking notification as read:', error)
    }
  }

  // Mark all as read
  const markAllAsRead = async () => {
    try {
      const response = await fetch('/api/notifications/mark-all-read', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        }
      })

      if (response.ok) {
        setAllNotifications(prev => 
          prev.map(notif => ({ ...notif, is_read: true }))
        )
      } else if (response.status === 401) {
        window.location.href = '/login'
      }
    } catch (error) {
      console.error('Error marking all as read:', error)
    }
  }

  // Remove a notification from the list (client-side only)
  const dismissNotification = (notificationId: string) => {
    setAllNotifications(prev => prev.filter(notif => notif.id !== notificationId))
  }

  // Fetch user profile on mount
  useEffect(() => {
    fetchUserProfile();
  }, []);

  // Fetch notifications on mount and periodically
  useEffect(() => {
    fetchNotifications()
    
    // Poll for new notifications every 30 seconds
    const interval = setInterval(fetchNotifications, 30000)
    return () => clearInterval(interval)
  }, [])

  // Prevent hydration mismatch for theme
  useEffect(() => {
    setMounted(true)
  }, [])

  // Sync currentLanguage with locale changes
  useEffect(() => {
    setCurrentLanguage(locale || "en")
  }, [locale])

  async function handleLogout() {
    try {
      await fetch('/api/auth/logout', { method: 'POST' })
    } catch {}
    // Clear the cookie by setting it to expire in the past
    document.cookie = 'directus_token=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/';
    window.location.href = '/login'
  }

  useEffect(() => {
    if (typeof window !== "undefined" && "webkitSpeechRecognition" in window) {
      const SpeechRecognition = (window as any).webkitSpeechRecognition
      const recognitionInstance = new SpeechRecognition()
      recognitionInstance.continuous = false
      recognitionInstance.interimResults = false
      recognitionInstance.lang = currentLanguage === "hi" ? "hi-IN" : currentLanguage === "mr" ? "mr-IN" : "en-US"

      recognitionInstance.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript
        setSearchQuery(transcript)
        setIsListening(false)
      }

      recognitionInstance.onerror = () => {
        setIsListening(false)
      }

      recognitionInstance.onend = () => {
        setIsListening(false)
      }

      setRecognition(recognitionInstance)
    }
  }, [currentLanguage])

  const startVoiceSearch = () => {
    if (recognition) {
      setIsListening(true)
      recognition.start()
    }
  }

  const stopVoiceSearch = () => {
    if (recognition) {
      recognition.stop()
      setIsListening(false)
    }
  }

  const handleLanguageChange = (code: string) => {
    setCurrentLanguage(code)
    startTransition(() => {
      document.cookie = `locale=${code}; path=/`
      window.location.reload()
    })
  }

  // Helper to get user's full name
  const getUserName = () => {
    if (currentUser) {
      return `${currentUser.first_name || ''} ${currentUser.last_name || ''}`.trim() || currentUser.email;
    }
    return t("admin");
  };

  // Helper to get user's role
  const getUserRole = () => {
    if (currentUser) {
      return currentUser?.title|| t("department");
    }
    return t("department");
  };

  return (
    <header className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm border-b border-gray-200 dark:border-gray-800 px-4 lg:px-6 py-4 shadow-sm">
      <div className="flex items-center justify-between">
        {/* Mobile menu button */}
        <Button
          variant="ghost"
          size="sm"
          onClick={onMenuClick}
          className="lg:hidden p-2 hover:bg-[#fbac1b]/10"
        >
          <Menu className="h-5 w-5 text-[#fbac1b]" />
        </Button>

        {/* Search - Hidden on mobile, visible on desktop */}
        <div className="hidden md:flex flex-1 max-w-md mx-4">
          <div className="relative w-full">
            <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
            <Input
              placeholder={t("search")}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 pr-12 bg-white/50 dark:bg-gray-800/50 border-gray-200 dark:border-gray-700 focus:border-[#fbac1b] focus:ring-[#fbac1b]"
            />
            <Button
              variant="ghost"
              size="sm"
              className="absolute right-1 top-1 h-8 w-8 p-0 hover:bg-[#fbac1b]/10"
              onClick={isListening ? stopVoiceSearch : startVoiceSearch}
              title={t("voiceSearch")}
            >
              {isListening ? (
                <MicOff className="h-4 w-4 text-red-500 animate-pulse" />
              ) : (
                <Mic className="h-4 w-4 text-[#fbac1b]" />
              )}
            </Button>
          </div>
          {isListening && (
            <div className="absolute top-full left-0 mt-1 text-xs text-[#fbac1b] animate-pulse">{t("listening")}</div>
          )}
        </div>

        {/* Right side */}
        <div className="flex items-center gap-2 lg:gap-4">
          {/* Language Selector - Hidden on mobile */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="hidden sm:flex hover:bg-[#fbac1b]/10">
                <Globe className="h-5 w-5 text-[#fbac1b] mr-2" />
                <span className="text-sm font-medium">{languages.find((l) => l.code === currentLanguage)?.name}</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuLabel>{t("language")}</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {languages.map((lang) => (
                <DropdownMenuItem
                  key={lang.code}
                  onClick={() => handleLanguageChange(lang.code)}
                  className={currentLanguage === lang.code ? "bg-[#fbac1b]/10" : ""}
                  disabled={isPending}
                >
                  <span className="mr-2">{lang.flag}</span>
                  {lang.name}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Theme Toggle */}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            className="hover:bg-[#fbac1b]/10"
          >
            {!mounted ? (
              <div className="h-5 w-5" />
            ) : theme === "dark" ? (
              <Sun className="h-5 w-5 text-[#fbac1b]" />
            ) : (
              <Moon className="h-5 w-5 text-[#fbac1b]" />
            )}
          </Button>

          {/* Notifications */}
          <DropdownMenu open={notificationsOpen} onOpenChange={setNotificationsOpen}>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="relative hover:bg-[#fbac1b]/10" title={t("notifications")}>
                <Bell className="h-5 w-5 text-gray-600 dark:text-gray-300" />
                {unreadCount > 0 && (
                  <Badge className="absolute -top-1 -right-1 h-5 w-5 p-0 text-xs bg-red-500 hover:bg-red-500 flex items-center justify-center">
                    {unreadCount > 99 ? '99+' : unreadCount}
                  </Badge>
                )}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-80 max-h-96 overflow-y-auto">
              <DropdownMenuLabel className="flex justify-between items-center">
                {t("notifications")}
                <div className="flex gap-1">
                  {unreadCount > 0 && (
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={markAllAsRead}
                      className="h-6 text-xs p-1"
                    >
                      {t("markAllRead")}
                    </Button>
                  )}
                  {readNotifications.length > 0 && (
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={() => setShowRead(!showRead)}
                      className="h-6 text-xs p-1"
                    >
                      {showRead ? ("Hide Read") : `${("Show Read")} (${readNotifications.length})`}
                    </Button>
                  )}
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              
              {allNotifications.length === 0 ? (
                <DropdownMenuItem className="text-center text-gray-500">
                  {("No Notifications")}
                </DropdownMenuItem>
              ) : (
                <>
                  {/* Show unread notifications */}
                  {unreadNotifications.map((notification) => (
                    <DropdownMenuItem 
                      key={notification.id} 
                      className="bg-blue-50 dark:bg-blue-900/20"
                      onClick={() => markAsRead(notification.id)}
                    >
                      <div className="flex flex-col w-full">
                        <div className="flex justify-between items-start">
                          <span className="font-medium text-sm">{notification.title}</span>
                          <Badge variant="secondary" className="ml-2 h-5 text-xs">
                            {t("new")}
                          </Badge>
                        </div>
                        <p className="text-xs text-gray-500 mt-1">
                          {new Date(notification.created_at).toLocaleString()}
                        </p>
                        <p className="text-sm text-gray-700 dark:text-gray-300 mt-1">
                          {notification.message}
                        </p>
                        <div className="flex justify-end mt-1">
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className="h-6 text-xs p-1"
                            onClick={(e) => {
                              e.stopPropagation()
                              dismissNotification(notification.id)
                            }}
                          >
                            Dismiss
                          </Button>
                        </div>
                      </div>
                    </DropdownMenuItem>
                  ))}
                  
                  {/* Show read notifications if toggle is on */}
                  {showRead && readNotifications.map((notification) => (
                    <DropdownMenuItem 
                      key={notification.id} 
                      className="opacity-70"
                    >
                      <div className="flex flex-col w-full">
                        <div className="flex justify-between items-start">
                          <span className="font-medium text-sm line-through">{notification.title}</span>
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className="h-6 w-6 p-0 ml-2"
                            onClick={(e) => {
                              e.stopPropagation()
                              dismissNotification(notification.id)
                            }}
                          >
                            <X className="h-3 w-3" />
                          </Button>
                        </div>
                        <p className="text-xs text-gray-500 mt-1">
                          {new Date(notification.created_at).toLocaleString()}
                        </p>
                        <p className="text-sm text-gray-700 dark:text-gray-300 mt-1 line-through">
                          {notification.message}
                        </p>
                      </div>
                    </DropdownMenuItem>
                  ))}
                  
                  {/* Show message when read notifications are hidden */}
                  {!showRead && readNotifications.length > 0 && (
                    <DropdownMenuItem className="text-center text-gray-500 text-sm">
                      {readNotifications.length} read notifications hidden. 
                      <Button 
                        variant="link" 
                        size="sm" 
                        className="h-6 text-xs p-0 ml-1"
                        onClick={(e) => {
                          e.preventDefault()
                          setShowRead(true)
                        }}
                      >
                        Show
                      </Button>
                    </DropdownMenuItem>
                  )}
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>

          {/* User Menu */}
          <DropdownMenu open={userMenuOpen} onOpenChange={setUserMenuOpen}>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="flex items-center gap-2 lg:gap-3 hover:bg-[#fbac1b]/10">
                <div className="w-6 h-6 bg-gradient-to-br from-[#fbac1b] to-amber-500 rounded-full flex items-center justify-center">
                  {currentUser?.avatar ? (
                    <div className="relative w-full h-full flex items-center justify-center">
                      <img 
                        src={`/api/avatar/${currentUser.avatar}`} 
                        alt={getUserName()} 
                        className="w-6 h-6 rounded-full object-cover absolute"
                        onError={(e) => {
                          // Hide the image and show the fallback icon
                          e.currentTarget.style.display = 'none';
                          const fallbackElement = e.currentTarget.parentElement?.querySelector('.fallback-icon');
                          if (fallbackElement) {
                            fallbackElement.setAttribute('style', 'display: block !important;');
                          }
                        }}
                      />
                      <UserIcon className="h-4 w-4 text-black fallback-icon" style={{ display: 'none' }} />
                    </div>
                  ) : (
                    <UserIcon className="h-4 w-4 text-black" />
                  )}
                </div>
                <div className="text-left hidden lg:block">
                  <p className="text-sm font-medium text-gray-900 dark:text-white">
                    {getUserName()}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {getUserRole()}
                  </p>
                </div>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>
                {("SignedIn as")} {currentUser?.email || t("admin")}
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => window.location.href = '/profile'}>
                <UserIcon className="mr-2 h-4 w-4" />
                <span>{t("profile")}</span>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => window.location.href = '/settings'}>
                <Settings className="mr-2 h-4 w-4" />
                <span>{t("settings")}</span>
              </DropdownMenuItem>
              <DropdownMenuItem>
                <span className="text-xs text-gray-500">
                  {("version")}: 1.0.0
                </span>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleLogout}>
                <LogOut className="mr-2 h-4 w-4" />
                <span>{t("logout")}</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  )
}