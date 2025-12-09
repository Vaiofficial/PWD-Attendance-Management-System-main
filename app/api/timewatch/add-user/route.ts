import { NextResponse } from 'next/server'

type TimeWatchRequest = {
  UserID: string
  Name: string
  DeviceID: string
  AccessTimeFrom?: string
  AccessTimeTo?: string
  Card?: string
  FaceTemplate?: string
}

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}))

    // Get cloud_id value - this is required for DeviceID
    const cloudIdValue = body?.cloud_id || body?.cloudId || body?.cloudID
    
    // Debug logging
    console.log('Request body:', JSON.stringify(body, null, 2))
    console.log('cloudIdValue:', cloudIdValue)
    
    // Check if cloud_id is provided
    if (!cloudIdValue) {
      return NextResponse.json({ 
        success: false, 
        message: 'cloud_id is required to identify the device. Please provide cloud_id in the request body.' 
      }, { status: 400 })
    }
    
    const payload: TimeWatchRequest = {
      UserID: String(body?.UserID || body?.userId || body?.userID || '').trim(),
      Name: String(body?.Name || body?.name || '').trim(),
      DeviceID: String(cloudIdValue).trim(), // Use cloud_id as DeviceID
      AccessTimeFrom: body?.AccessTimeFrom || body?.accessTimeFrom,
      AccessTimeTo: body?.AccessTimeTo || body?.accessTimeTo,
      Card: body?.Card || body?.card,
      FaceTemplate: body?.FaceTemplate || body?.faceTemplate || body?.faceBase64,
    }

    if (!payload.UserID || !payload.Name) {
      return NextResponse.json({ success: false, message: 'UserID and Name are required' }, { status: 400 })
    }

    const url = 'http://183.82.117.36:7882/TimeWatchAPI/AddUser'
    const apiKey = 'T!meW@tch#123@'

    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Api-Key': apiKey,
      },
      body: JSON.stringify(payload),
    })

    const data = await res.json().catch(() => ({}))

    // Normalize common responses
    const isOk = res.ok && (data?.Success === true || data?.response_code === 1 || data?.success === true)
    const message = data?.Message || data?.message || (isOk ? 'User Added Successfully' : 'Failed to add user')

    return NextResponse.json({ success: isOk, message, raw: data }, { status: isOk ? 200 : 500 })
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'Unexpected error'
    return NextResponse.json({ success: false, message: msg }, { status: 500 })
  }
}


