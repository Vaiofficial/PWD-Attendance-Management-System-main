import { NextResponse } from 'next/server'

export async function GET() {
  return NextResponse.json({ ok: true, route: 'onboarding/students/aadhaar/verifi-otp' })
}

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}))
    const client_id: string | undefined = body?.client_id || body?.clientId
    const otp: string | undefined = body?.otp
    const aadhaar_number: string | undefined = body?.aadhaar_number || body?.aadhaarNumber

    if (!client_id || !otp || !aadhaar_number) {
      return NextResponse.json({ success: false, message: 'client_id, otp and aadhaar_number required' }, { status: 400 })
    }

    const SUBMIT_OTP_URL = 'https://aadharverification.womenrider.com/aadhar/verifi-otp'
    const SUREPASS_API_KEY = 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiI2ODgyMTA2Y2JkMmQ2ZWYzMmY0OGRmZDgiLCJpYXQiOjE3NTMzNjAxNjF9.i6OoFg82FuRHH3VETX9n2dHiV14V0k7LPWcxvlb4hx0'

    const payload = { otp, clientId: client_id, aadharNumber: aadhaar_number }
    console.log('verify-otp payload:', payload)
    console.log('verify-otp URL:', SUBMIT_OTP_URL)
    console.log('verify-otp API Key:', SUREPASS_API_KEY ? 'Present' : 'Missing')

    const r = await fetch(SUBMIT_OTP_URL, {
      method: 'POST',
      headers: {
        'Authorization': SUREPASS_API_KEY,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    })

    console.log('verify-otp external API status:', r.status)
    const data = await r.json().catch(() => ({}))
    console.log('verify-otp external API response:', data)

    // IMPORTANT: check actual response structure
    // Your API returns: { "message": "OTP VERIFIED", "data": {...} }
    if (r.ok && 'data' in data) {
      return NextResponse.json({ success: true, data: data.data })
    }

    return NextResponse.json({ success: false, message: data?.message || 'Failed to verify OTP' }, { status: 400 })
  } catch (e) {
    return NextResponse.json({ success: false, message: 'Unexpected error' }, { status: 500 })
  }
}


