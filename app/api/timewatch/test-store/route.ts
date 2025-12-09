import { NextResponse } from 'next/server'
import { timeWatchService } from '@/lib/api/timewatch'

export async function POST() {
  try {
    console.log('🧪 Testing direct storage to CheckIn_CheckOut_Log...')
    
    // Create test punch data based on your example
    const testPunchData = [{
      UserID: "2",
      PunchTime: "2025-09-25T12:17:45",
      InsertedOn: "2025-09-25T12:17:44",
      DeviceID: "TIPL05222616",
      DeviceName: "Trinai-001",
      InOutMode: "0",
      VerifyMode: "Face",
      Latitude: "0",
      Longitude: "0"
    }]

    console.log('📝 Test punch data:', testPunchData)

    // Try to store it
    const result = await timeWatchService.storePunchData(testPunchData)
    
    console.log('✅ Storage result:', result)

    return NextResponse.json({
      success: true,
      message: 'Test storage completed',
      result,
      timestamp: new Date().toISOString(),
    })
  } catch (error) {
    console.error('❌ Test storage error:', error)
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        timestamp: new Date().toISOString(),
      },
      { status: 500 }
    )
  }
}
