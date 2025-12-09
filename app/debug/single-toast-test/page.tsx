"use client"

import { useState, useEffect } from "react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export default function SingleToastTest() {
  const [toastCount, setToastCount] = useState(0)

  useEffect(() => {
    // Check for multiple toast containers on page load
    const checkToastContainers = () => {
      const containers = document.querySelectorAll('[data-sonner-toaster], [data-toaster], .toaster, [class*="toast"]')
      console.log('🔍 Found toast containers:', containers.length)
      console.log('📋 Toast containers:', containers)
      
      if (containers.length > 1) {
        console.warn('⚠️ MULTIPLE TOAST CONTAINERS DETECTED!')
        containers.forEach((container, index) => {
          console.log(`Container ${index + 1}:`, container)
        })
      }
    }

    // Check immediately and after a short delay
    checkToastContainers()
    setTimeout(checkToastContainers, 1000)
  }, [])

  const testSingleToast = () => {
    const newCount = toastCount + 1
    setToastCount(newCount)
    
    // Clear any existing toasts first
    toast.dismiss()
    
    // Wait a bit then show new toast
    setTimeout(() => {
      toast.success(`Single Toast Test #${newCount}`, {
        description: `Only ONE toast should appear - no duplicates!`,
        duration: 5000,
      })
    }, 100)
  }

  const testDismissAll = () => {
    console.log('🧹 Dismissing all toasts')
    toast.dismiss()
  }

  return (
    <div className="container mx-auto px-6 py-8">
      <Card className="max-w-2xl mx-auto">
        <CardHeader>
          <CardTitle>🔧 Single Toast System Test</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <h3 className="font-bold text-yellow-800 mb-2">⚠️ Expected Behavior:</h3>
            <ul className="text-yellow-700 space-y-1 text-sm">
              <li>• Only ONE toast should appear (green with checkmark)</li>
              <li>• NO white background toast</li>
              <li>• NO duplicate toasts</li>
              <li>• Toast should appear in top-right corner</li>
            </ul>
          </div>

          <div className="space-y-4">
            <div className="flex gap-4">
              <Button onClick={testSingleToast} className="flex-1">
                🧪 Test Single Toast
              </Button>
              <Button onClick={testDismissAll} variant="outline">
                🧹 Dismiss All
              </Button>
            </div>
            
            <div className="text-center">
              <p className="text-sm text-gray-600">
                Tests run: <strong>{toastCount}</strong>
              </p>
            </div>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h3 className="font-bold text-blue-800 mb-2">🔍 Debug Instructions:</h3>
            <ol className="text-blue-700 space-y-1 text-sm list-decimal list-inside">
              <li>Click "Test Single Toast" button</li>
              <li>Check browser console for toast container count</li>
              <li>If you see "MULTIPLE TOAST CONTAINERS DETECTED!" - that's the problem</li>
              <li>Only ONE toast should appear in top-right</li>
              <li>If you see both green and white toasts - there are duplicate systems</li>
            </ol>
          </div>

          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <h3 className="font-bold text-red-800 mb-2">🚨 If Still Seeing Duplicates:</h3>
            <ol className="text-red-700 space-y-1 text-sm list-decimal list-inside">
              <li>Stop the dev server (Ctrl+C)</li>
              <li>Clear browser cache completely</li>
              <li>Run: <code className="bg-red-100 px-1 rounded">npm uninstall @radix-ui/react-toast</code></li>
              <li>Run: <code className="bg-red-100 px-1 rounded">npm run dev</code></li>
              <li>Hard refresh the page (Ctrl+Shift+R)</li>
            </ol>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
