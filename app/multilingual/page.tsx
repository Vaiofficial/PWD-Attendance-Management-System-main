'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Languages, Mic, Search, Volume2, Globe, Users, School, Calendar } from 'lucide-react'
import { useTranslations } from 'next-intl'

const languages = [
  { code: 'en', name: 'English', nativeName: 'English' },
  { code: 'mr', name: 'Marathi', nativeName: 'मराठी' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी' }
]

export default function MultilingualPage() {
  const t = useTranslations('Multilingual')
  const [isListening, setIsListening] = useState(false)

  const handleVoiceSearch = () => {
    setIsListening(!isListening)
    if (!isListening) {
      setTimeout(() => {
        setIsListening(false)
      }, 3000)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-white to-yellow-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="container mx-auto px-6 py-8">
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-[#fbac1b] to-amber-600 bg-clip-text text-transparent">
                {t('title')}
              </h1>
              <p className="text-gray-600 dark:text-gray-300 mt-2">
                {t('subtitle')}
              </p>
            </div>
            <div className="flex items-center gap-3">
              {languages.map((lang) => (
                <Button key={lang.code} variant="outline" size="sm" className="hover:bg-[#fbac1b] hover:text-black hover:border-[#fbac1b]">
                  <Languages className="h-4 w-4 mr-2" />
                  {lang.nativeName}
                </Button>
              ))}
            </div>
          </div>
        </div>

        <Card className="mb-8 border-0 shadow-lg bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-gray-900 dark:text-white">
              <Mic className="h-5 w-5 text-[#fbac1b]" />
              {t('voiceSearch')}
            </CardTitle>
            <CardDescription className="text-gray-600 dark:text-gray-300">
              Voice-to-text search in multiple languages
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <Input
                    placeholder={t('searchPlaceholder')}
                    className="pl-10 bg-white/50 dark:bg-gray-800/50 border-gray-200 dark:border-gray-700 focus:border-[#fbac1b] focus:ring-[#fbac1b]"
                  />
                </div>
              </div>
              <Button
                onClick={handleVoiceSearch}
                className={`${isListening ? 'bg-red-500 hover:bg-red-600' : 'bg-[#fbac1b] hover:bg-[#fbac1b]/90'} text-black`}
              >
                <Mic className={`h-4 w-4 mr-2 ${isListening ? 'animate-pulse' : ''}`} />
                {isListening ? t('listening') : t('voiceSearch')}
              </Button>
              <Button variant="outline" className="hover:bg-[#fbac1b] hover:text-black hover:border-[#fbac1b]">
                <Volume2 className="h-4 w-4" />
              </Button>
            </div>
            {isListening && (
              <div className="mt-4 p-3 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-800">
                <p className="text-sm text-red-700 dark:text-red-300 flex items-center gap-2">
                  <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                  {t('listening')}
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        <Tabs defaultValue="dashboard" className="space-y-6">
          <TabsList className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
            <TabsTrigger value="dashboard" className="data-[state=active]:bg-[#fbac1b] data-[state=active]:text-black">
              {t('dashboard')}
            </TabsTrigger>
            <TabsTrigger value="attendance" className="data-[state=active]:bg-[#fbac1b] data-[state=active]:text-black">
              {t('todayAttendance')}
            </TabsTrigger>
            <TabsTrigger value="settings" className="data-[state=active]:bg-[#fbac1b] data-[state=active]:text-black">
              {t('settings')}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="dashboard" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-0 shadow-lg">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-2xl font-bold text-gray-900 dark:text-white">932</p>
                      <p className="text-sm text-gray-600 dark:text-gray-300">{t('totalSchools')}</p>
                    </div>
                    <School className="h-8 w-8 text-[#fbac1b]" />
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-0 shadow-lg">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-2xl font-bold text-gray-900 dark:text-white">38,651</p>
                      <p className="text-sm text-gray-600 dark:text-gray-300">{t('totalStudents')}</p>
                    </div>
                    <Users className="h-8 w-8 text-[#fbac1b]" />
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-0 shadow-lg">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-2xl font-bold text-green-600">89.2%</p>
                      <p className="text-sm text-gray-600 dark:text-gray-300">{t('todayAttendance')}</p>
                    </div>
                    <Calendar className="h-8 w-8 text-green-500" />
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-0 shadow-lg">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-2xl font-bold text-[#fbac1b]">99.6%</p>
                      <p className="text-sm text-gray-600 dark:text-gray-300">{t('systemStatus')}</p>
                    </div>
                    <Globe className="h-8 w-8 text-[#fbac1b]" />
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="attendance" className="space-y-6">
            <Card className="border-0 shadow-lg bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-gray-900 dark:text-white">{t('todayAttendance')}</CardTitle>
                <CardDescription className="text-gray-600 dark:text-gray-300">
                  Localized attendance interface demonstration
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-4 rounded-lg bg-green-50 dark:bg-green-900/20">
                      <span className="text-gray-900 dark:text-white">{t('present')}</span>
                      <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                        38,652
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between p-4 rounded-lg bg-red-50 dark:bg-red-900/20">
                      <span className="text-gray-900 dark:text-white">{t('absent')}</span>
                      <Badge className="bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200">
                        4,662
                      </Badge>
                    </div>
                  </div>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-4 rounded-lg bg-blue-50 dark:bg-blue-900/20">
                      <span className="text-gray-900 dark:text-white">{t('online')}</span>
                      <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                        928
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between p-4 rounded-lg bg-gray-50 dark:bg-gray-900/20">
                      <span className="text-gray-900 dark:text-white">{t('offline')}</span>
                      <Badge variant="outline">
                        4
                      </Badge>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="settings" className="space-y-6">
            <Card className="border-0 shadow-lg bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-gray-900 dark:text-white">{t('settings')}</CardTitle>
                <CardDescription className="text-gray-600 dark:text-gray-300">
                  Language and localization preferences
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div>
                    <Label className="text-gray-700 dark:text-gray-300">Default Language</Label>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-2">
                      {languages.map((lang) => (
                        <Card key={lang.code} className={`cursor-pointer transition-all duration-200 hover:border-[#fbac1b]/50`}>
                          <CardContent className="p-4 text-center">
                            <Languages className="h-8 w-8 mx-auto mb-2 text-[#fbac1b]" />
                            <p className="font-medium text-gray-900 dark:text-white">{lang.nativeName}</p>
                            <p className="text-sm text-gray-600 dark:text-gray-300">{lang.name}</p>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
