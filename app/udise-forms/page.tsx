import Link from 'next/link'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { 
  BarChart3, 
  School, 
  Building2, 
  Users, 
  GraduationCap,
  FileText,
  ChevronRight
} from 'lucide-react'

export const metadata = {
  title: 'UDISE+ Data Capture System | Academic Year 2025-26',
  description: 'Unified District Information System for Education Plus - Comprehensive data collection for schools'
}

const forms = [
  {
    icon: BarChart3,
    title: 'PWD Analytics Dashboard',
    description: 'View comprehensive analytics, KPIs, charts and reports with AEBAS integration',
    href: '/pwd-dashboard',
    badge: 'Live Dashboard',
    badgeColor: 'bg-green-500',
    bgGradient: 'from-blue-600 to-blue-800',
    textColor: 'text-white'
  },
  {
    icon: School,
    title: 'Section 1: School Profile',
    description: 'School details, safety parameters, receipts & expenditure, vocational education',
    href: '/udise-forms/school-profile',
    badge: '4 Sub-sections',
    badgeColor: 'bg-purple-500',
    bgGradient: 'from-purple-50 to-purple-100',
    textColor: 'text-gray-900'
  },
  {
    icon: Building2,
    title: 'Section 2: School Facilities',
    description: 'Physical facilities, equipment, computers and digital initiatives',
    href: '/udise-forms/facilities',
    badge: '28 Questions',
    badgeColor: 'bg-orange-500',
    bgGradient: 'from-orange-50 to-orange-100',
    textColor: 'text-gray-900'
  },
  {
    icon: Users,
    title: 'Section 3: Staff Details',
    description: 'Teaching and non-teaching staff information, vocational trainers',
    href: '/udise-forms/staff',
    badge: '3 Forms',
    badgeColor: 'bg-teal-500',
    bgGradient: 'from-teal-50 to-teal-100',
    textColor: 'text-gray-900'
  },
  {
    icon: GraduationCap,
    title: 'Section 4: Student Details',
    description: 'Student profile, enrollment, facilities, vocational education, assessment',
    href: '/udise-forms/students',
    badge: '5 Sub-sections',
    badgeColor: 'bg-pink-500',
    bgGradient: 'from-pink-50 to-pink-100',
    textColor: 'text-gray-900'
  },
]

export default function UDISEFormsPage() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-900 to-blue-700 text-white py-16">
        <div className="container mx-auto px-6">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-5xl font-bold mb-4">UDISE+</h1>
            <p className="text-2xl mb-2 opacity-90">
              Unified District Information System for Education Plus
            </p>
            <p className="text-lg opacity-75">
              Academic Year 2025-26
            </p>
            <p className="text-sm mt-4 opacity-60">
              Ministry of Education, Government of India
            </p>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="container mx-auto px-6 py-12">
        {/* Welcome Section */}
        <div className="max-w-4xl mx-auto mb-12">
          <Card className="bg-white dark:bg-gray-800 shadow-lg">
            <CardHeader>
              <CardTitle className="text-3xl">UDISE+ Data Capture Format</CardTitle>
              <CardDescription className="text-lg">
                For Schools of Grade Pre-Primary to Class-12
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                This comprehensive data collection system captures essential information about schools, 
                facilities, staff, and students across India. Please select the appropriate form section below.
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Form Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-7xl mx-auto mb-12">
          {forms.map((form, index) => {
            const Icon = form.icon
            return (
              <Link key={index} href={form.href}>
                <Card className={`
                  group relative overflow-hidden cursor-pointer
                  transition-all duration-300 hover:shadow-2xl hover:-translate-y-2
                  bg-gradient-to-br ${form.bgGradient}
                  ${form.title.includes('Dashboard') ? 'border-blue-500 border-2' : 'border-gray-200'}
                  h-full
                `}>
                  <CardHeader>
                    <div className="flex items-start justify-between mb-4">
                      <div className={`
                        p-4 rounded-2xl shadow-lg
                        ${form.title.includes('Dashboard') 
                          ? 'bg-white/20 backdrop-blur-sm' 
                          : 'bg-white dark:bg-gray-800'
                        }
                      `}>
                        <Icon className={`
                          h-8 w-8 
                          ${form.title.includes('Dashboard') ? 'text-white' : 'text-blue-600'}
                        `} />
                      </div>
                      <Badge className={`${form.badgeColor} text-white`}>
                        {form.badge}
                      </Badge>
                    </div>
                    <CardTitle className={`text-xl mb-2 ${form.textColor} group-hover:underline`}>
                      {form.title}
                    </CardTitle>
                    <CardDescription className={`
                      ${form.title.includes('Dashboard') ? 'text-white/90' : 'text-gray-600'}
                    `}>
                      {form.description}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-end">
                      <span className={`
                        text-sm font-medium flex items-center gap-1
                        ${form.title.includes('Dashboard') ? 'text-white' : 'text-blue-600'}
                      `}>
                        Open Form
                        <ChevronRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                      </span>
                    </div>
                  </CardContent>

                  {/* Decorative element */}
                  {form.title.includes('Dashboard') && (
                    <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-bl-full -mr-8 -mt-8"></div>
                  )}
                </Card>
              </Link>
            )
          })}
        </div>

        {/* Important Notes */}
        <div className="max-w-4xl mx-auto">
          <Card className="bg-amber-50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-800">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-amber-900 dark:text-amber-100">
                <FileText className="h-5 w-5" />
                Important Notes
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3 text-amber-900 dark:text-amber-100">
                <li className="flex items-start gap-2">
                  <span className="text-amber-600 dark:text-amber-400 mt-1">•</span>
                  <span>All fields are mandatory unless specifically mentioned as optional</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-amber-600 dark:text-amber-400 mt-1">•</span>
                  <span>Questions 1.1 to 1.30 are non-editable and must be updated from Block/District/State level</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-amber-600 dark:text-amber-400 mt-1">•</span>
                  <span>Ensure accurate data entry as this information is used for national education planning</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-amber-600 dark:text-amber-400 mt-1">•</span>
                  <span>Save your progress regularly to avoid data loss</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-amber-600 dark:text-amber-400 mt-1">•</span>
                  <span><strong>PWD Schools:</strong> Additional disability-specific fields are available in the School Profile section</span>
                </li>
              </ul>
            </CardContent>
          </Card>
        </div>

        {/* Stats Summary */}
        <div className="max-w-7xl mx-auto mt-12">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card className="text-center">
              <CardContent className="pt-6">
                <div className="text-3xl font-bold text-blue-600 mb-2">932</div>
                <div className="text-sm text-gray-600">PWD Schools</div>
              </CardContent>
            </Card>
            <Card className="text-center">
              <CardContent className="pt-6">
                <div className="text-3xl font-bold text-green-600 mb-2">12,458</div>
                <div className="text-sm text-gray-600">PWD Students</div>
              </CardContent>
            </Card>
            <Card className="text-center">
              <CardContent className="pt-6">
                <div className="text-3xl font-bold text-purple-600 mb-2">542</div>
                <div className="text-sm text-gray-600">Specialized Teachers</div>
              </CardContent>
            </Card>
            <Card className="text-center">
              <CardContent className="pt-6">
                <div className="text-3xl font-bold text-orange-600 mb-2">99.94%</div>
                <div className="text-sm text-gray-600">AEBAS Uptime</div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-gray-100 dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 py-8 mt-16">
        <div className="container mx-auto px-6 text-center">
          <p className="text-gray-600 dark:text-gray-400 mb-2">
            &copy; 2025 Department of School Education and Literacy, Ministry of Education, Government of India
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-500">
            Version 3.0 | Dated: 14.05.25 | PWD Maharashtra Edition
          </p>
        </div>
      </footer>
    </div>
  )
}

