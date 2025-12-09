import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'

const DIRECTUS_URL = process.env.DIRECTUS_URL

export async function GET(request: NextRequest) {
  if (!DIRECTUS_URL) {
    return NextResponse.json({ error: 'DIRECTUS_URL not configured' }, { status: 500 })
  }

  const cookieStore = await cookies()
  const token = cookieStore.get('directus_token')?.value

  if (!token) {
    return NextResponse.json({ error: 'Unauthorized: No token found' }, { status: 401 })
  }

  try {
    // Get current user info to determine their district/school
    const userResponse = await fetch(`${DIRECTUS_URL}/users/me`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    })
    
    if (!userResponse.ok) {
      return NextResponse.json({ error: 'Failed to fetch user info' }, { status: 401 })
    }
    
    const userData = await userResponse.json()
    // console.log('User Data:', userData)
    const userId = userData.data.id

    // Fetch user-specific notifications
    const notificationsResponse = await fetch(
      `${DIRECTUS_URL}/items/user_notifications?filter[user_id][_eq]=${userId}&sort=-created_at`,
      {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      }
    )

    if (!notificationsResponse.ok) {
        console.error('Failed to fetch notifications:', notificationsResponse.statusText)
      return NextResponse.json({ error: 'Failed to fetch notifications' }, { status: 500 })
    }

    const notificationsData = await notificationsResponse.json()
    // console.log('Notifications Data:', notificationsData)
    const notifications = notificationsData.data || []

    // Count unread notifications
    const unreadCount = notifications.filter((n: any) => !n.is_read).length

    return NextResponse.json({ 
      notifications,
      unreadCount 
    })
  } catch (error) {
    console.error('Error fetching notifications:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}