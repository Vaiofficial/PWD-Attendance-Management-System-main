import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { UDISESchoolProfileForm } from '@/components/forms/udise-school-profile-form'

export const metadata = {
  title: 'Section 1: School Profile | UDISE+',
  description: 'School Profile and Other Details - UDISE+ Data Capture Format'
}

export default function SchoolProfilePage() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-6">
      <div className="container mx-auto px-6">
        {/* Back Link */}
        <Link 
          href="/udise-forms" 
          className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-800 mb-6 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to UDISE+ Forms
        </Link>

        {/* Form Component */}
        <UDISESchoolProfileForm />
      </div>
    </div>
  )
}

