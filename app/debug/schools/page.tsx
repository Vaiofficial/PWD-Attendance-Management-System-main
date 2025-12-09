"use client"

import { useState } from "react"
import { toast } from "sonner"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export default function DebugSchoolsPage() {
  const [schoolId, setSchoolId] = useState("17")
  const [result, setResult] = useState<any>(null)
  const [loading, setLoading] = useState(false)

  const testGetSchool = async () => {
    setLoading(true)
    try {
      console.log('🔍 Testing GET /api/schools/' + schoolId)
      toast.loading("Testing GET school...")
      const response = await fetch(`/api/schools/${schoolId}`)
      const data = await response.json()
      console.log('📡 GET Response:', data)
      setResult({ type: 'GET', data, status: response.status })
      if (response.ok) {
        toast.success("GET test successful!")
      } else {
        toast.error("GET test failed")
      }
    } catch (error) {
      console.error('❌ GET Error:', error)
      setResult({ type: 'GET', error: error.message })
      toast.error("GET test failed", { description: error.message })
    } finally {
      setLoading(false)
    }
  }

  const testUpdateSchool = async () => {
    setLoading(true)
    try {
      console.log('💾 Testing PATCH /api/schools/' + schoolId)
      const updateData = {
        school_name: "Test Updated School Name",
        address: "Updated Test Address",
        capacity: 500
      }
      
      const response = await fetch(`/api/schools/${schoolId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updateData),
      })
      
      const data = await response.json()
      console.log('📡 PATCH Response:', data)
      setResult({ type: 'PATCH', data, status: response.status, updateData })
    } catch (error) {
      console.error('❌ PATCH Error:', error)
      setResult({ type: 'PATCH', error: error.message })
    } finally {
      setLoading(false)
    }
  }

  const testListSchools = async () => {
    setLoading(true)
    try {
      console.log('📋 Testing GET /api/schools (list)')
      const response = await fetch('/api/schools?limit=5')
      const data = await response.json()
      console.log('📡 LIST Response:', data)
      setResult({ type: 'LIST', data, status: response.status })
    } catch (error) {
      console.error('❌ LIST Error:', error)
      setResult({ type: 'LIST', error: error.message })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container mx-auto px-6 py-8">
      <h1 className="text-3xl font-bold mb-8">🔧 Schools API Debug</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card>
          <CardHeader>
            <CardTitle>API Testing</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="schoolId">School ID</Label>
              <Input
                id="schoolId"
                value={schoolId}
                onChange={(e) => setSchoolId(e.target.value)}
                placeholder="Enter school ID"
              />
            </div>
            
            <div className="space-y-2">
              <Button 
                onClick={testListSchools}
                disabled={loading}
                className="w-full"
              >
                📋 Test List Schools (GET /api/schools)
              </Button>
              
              <Button 
                onClick={testGetSchool}
                disabled={loading}
                className="w-full"
                variant="outline"
              >
                🔍 Test Get School (GET /api/schools/{schoolId})
              </Button>
              
              <Button 
                onClick={testUpdateSchool}
                disabled={loading}
                className="w-full"
                variant="secondary"
              >
                💾 Test Update School (PATCH /api/schools/{schoolId})
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>API Response</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <p>Loading...</p>
            ) : result ? (
              <div className="space-y-4">
                <div>
                  <strong>Type:</strong> {result.type}
                </div>
                {result.status && (
                  <div>
                    <strong>Status:</strong> {result.status}
                  </div>
                )}
                {result.updateData && (
                  <div>
                    <strong>Update Data Sent:</strong>
                    <pre className="bg-gray-100 p-2 rounded text-xs overflow-auto">
                      {JSON.stringify(result.updateData, null, 2)}
                    </pre>
                  </div>
                )}
                <div>
                  <strong>Response:</strong>
                  <pre className="bg-gray-100 p-2 rounded text-xs overflow-auto max-h-96">
                    {JSON.stringify(result.data || result.error, null, 2)}
                  </pre>
                </div>
              </div>
            ) : (
              <p>No results yet. Click a button to test the API.</p>
            )}
          </CardContent>
        </Card>
      </div>
      
      <Card className="mt-8">
        <CardHeader>
          <CardTitle>Debug Instructions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 text-sm">
            <p><strong>1. Test List Schools:</strong> Verify the main schools API is working</p>
            <p><strong>2. Test Get School:</strong> Check if single school fetching works</p>
            <p><strong>3. Test Update School:</strong> Try updating a school record</p>
            <p><strong>4. Check Browser Console:</strong> Look for detailed debug logs</p>
            <p><strong>5. Check Network Tab:</strong> Monitor actual API calls</p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
