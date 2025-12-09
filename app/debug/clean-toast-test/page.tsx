"use client"

import { useState } from "react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export default function CleanToastTest() {
  const [testCount, setTestCount] = useState(0)

  const testSuccess = () => {
    const count = testCount + 1
    setTestCount(count)
    toast.success(`Success Test #${count}`, {
      description: "This should be the ONLY toast visible",
    })
  }

  const testError = () => {
    const count = testCount + 1
    setTestCount(count)
    toast.error(`Error Test #${count}`, {
      description: "This should be the ONLY toast visible",
    })
  }

  const testLoading = () => {
    const count = testCount + 1
    setTestCount(count)
    const loadingToast = toast.loading(`Loading Test #${count}`, {
      description: "This should be the ONLY toast visible",
    })
    
    // Auto dismiss after 3 seconds
    setTimeout(() => {
      toast.dismiss(loadingToast)
      toast.success("Loading completed!")
    }, 3000)
  }

  const clearAll = () => {
    toast.dismiss()
  }

  return (
    <div className="container mx-auto px-6 py-8">
      <Card className="max-w-lg mx-auto">
        <CardHeader>
          <CardTitle>🧪 Clean Toast Test</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <h3 className="font-bold text-green-800 mb-2">✅ Expected:</h3>
            <ul className="text-green-700 text-sm space-y-1">
              <li>• Only ONE toast appears</li>
              <li>• Rich colors (green/red/blue)</li>
              <li>• Top-right position</li>
              <li>• Close button visible</li>
              <li>• NO white background</li>
            </ul>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <Button onClick={testSuccess} className="bg-green-600 hover:bg-green-700">
              ✅ Success
            </Button>
            <Button onClick={testError} className="bg-red-600 hover:bg-red-700">
              ❌ Error
            </Button>
            <Button onClick={testLoading} className="bg-blue-600 hover:bg-blue-700">
              ⏳ Loading
            </Button>
            <Button onClick={clearAll} variant="outline">
              🧹 Clear
            </Button>
          </div>

          <div className="text-center text-sm text-gray-600">
            Tests run: <strong>{testCount}</strong>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
            <p className="text-blue-800 text-sm">
              <strong>🔍 Debug:</strong> Open browser DevTools → Console. 
              Look for any error messages or multiple toast container warnings.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
