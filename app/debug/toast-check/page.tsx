"use client"

import { useState } from "react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export default function ToastDebugPage() {
  const [count, setCount] = useState(0)

  const testToasts = () => {
    const newCount = count + 1
    setCount(newCount)
    
    console.log('🔍 Testing toast system - attempt:', newCount)
    
    // Test different toast types
    toast.success(`Success Toast #${newCount}`, {
      description: `This is success toast attempt ${newCount}`
    })
    
    setTimeout(() => {
      toast.error(`Error Toast #${newCount}`, {
        description: `This is error toast attempt ${newCount}`
      })
    }, 1000)
    
    setTimeout(() => {
      toast.loading(`Loading Toast #${newCount}`, {
        description: `This is loading toast attempt ${newCount}`
      })
    }, 2000)
    
    setTimeout(() => {
      toast.info(`Info Toast #${newCount}`, {
        description: `This is info toast attempt ${newCount}`
      })
    }, 3000)
  }

  const clearAllToasts = () => {
    console.log('🧹 Clearing all toasts')
    toast.dismiss()
  }

  return (
    <div className="container mx-auto px-6 py-8">
      <Card>
        <CardHeader>
          <CardTitle>🔧 Toast System Debug</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <p><strong>Current Toast Count:</strong> {count}</p>
            <p><strong>Expected Behavior:</strong> Only Sonner toasts should appear (no white background)</p>
            <p><strong>Check:</strong> Look in browser DevTools → Elements → Search for "toast" or "Toaster"</p>
          </div>
          
          <div className="flex gap-4">
            <Button onClick={testToasts}>
              Test All Toast Types
            </Button>
            <Button onClick={clearAllToasts} variant="outline">
              Clear All Toasts
            </Button>
          </div>
          
          <div className="mt-8 p-4 bg-gray-100 rounded">
            <h3 className="font-bold mb-2">Debug Steps:</h3>
            <ol className="list-decimal list-inside space-y-1 text-sm">
              <li>Click "Test All Toast Types" button</li>
              <li>Open browser DevTools (F12)</li>
              <li>Go to Elements tab</li>
              <li>Search for "toast" or "Toaster" (Ctrl+F)</li>
              <li>Look for any duplicate toast containers</li>
              <li>Check Console tab for any errors</li>
              <li>If you see white background toasts, there's still a duplicate system</li>
            </ol>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
