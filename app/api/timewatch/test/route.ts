import { NextResponse } from 'next/server'

export async function GET() {
  console.log('🔍 TimeWatch test API called')
  return NextResponse.json({ 
    success: true, 
    message: 'TimeWatch test endpoint working',
    timestamp: new Date().toISOString() 
  })
}

export async function POST(request: Request) {
  try {
    console.log('🔍 TimeWatch test POST API called')
    const body = await request.json().catch(() => ({}))
    console.log('📅 Request body:', body)
    
    return NextResponse.json({ 
      success: true, 
      message: 'TimeWatch test POST endpoint working',
      receivedBody: body,
      timestamp: new Date().toISOString() 
    })
  } catch (error) {
    console.error('❌ TimeWatch test error:', error)
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}
