import { NextResponse } from 'next/server'

export async function GET() {
  return NextResponse.json({ ok: true, route: 'onboarding/students/aadhaar/send-otp' })
}

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}))
    console.log("send-otp request body:", body)
    const aadhaar_number: string | undefined = body?.aadhaar_number || body?.aadhaarNumber
    console.log("send-otp aadhaar_number:", aadhaar_number)
    
    if (!aadhaar_number) {
      console.log("send-otp error: Aadhaar number required")
      return NextResponse.json({ success: false, message: 'Aadhaar number required' }, { status: 400 })
    }

    const GENERATE_OTP_URL = process.env.GENERATE_OTP_URL || 'https://aadharverification.womenrider.com/aadhar/send-otp'
    const SUREPASS_API_KEY = process.env.SUREPASS_API_KEY
    console.log("send-otp GENERATE_OTP_URL:", GENERATE_OTP_URL)
    console.log("send-otp SUREPASS_API_KEY:", SUREPASS_API_KEY ? 'Present' : 'Missing')

    const payload = { aadharNumber: aadhaar_number }
    console.log("send-otp payload:", payload)

    const r = await fetch(GENERATE_OTP_URL, {
      method: 'POST',
      headers: {
        'Authorization': SUREPASS_API_KEY || '',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    })

    console.log("send-otp external API status:", r.status)
    const data = await r.json().catch(() => ({}))
    console.log("send-otp external API response:", data)

    if (r.ok && data?.clientId) {
      return NextResponse.json({ success: true, client_id: data.clientId })
    }

    // More detailed error handling
    const errorMessage = data?.message || data?.error?.message || `External API returned ${r.status}`
    console.log("send-otp error details:", { status: r.status, data, errorMessage })
    
    return NextResponse.json({ 
      success: false, 
      message: `Failed to send OTP: ${errorMessage}`,
      details: data 
    }, { status: 400 })
  } catch (e) {
    console.log("send-otp error:", e)
    return NextResponse.json({ success: false, message: 'Network error or API is down.' }, { status: 500 })
  }
}


