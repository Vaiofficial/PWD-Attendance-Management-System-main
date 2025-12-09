import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'

const DIRECTUS_URL = process.env.DIRECTUS_URL

export async function POST(request: NextRequest) {
  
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
    const userId = userData.data.id

    // First, get all unread notification IDs for this user
    const notificationsResponse = await fetch(
      `${DIRECTUS_URL}/items/user_notifications?filter[user_id][_eq]=${userId}&filter[is_read][_eq]=false&fields=id`,
      {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      }
    )

    if (!notificationsResponse.ok) {
      return NextResponse.json({ error: 'Failed to fetch notifications' }, { status: 500 })
    }

    const notificationsData = await notificationsResponse.json()
    const notifications = notificationsData.data || []

    if (notifications.length === 0) {
      // No unread notifications to mark as read
      return NextResponse.json({ success: true, message: 'No unread notifications to mark as read' })
    }

    // Extract notification IDs
    const notificationIds = notifications.map((notif: any) => notif.id)

    // Update all notifications with these IDs to be read
    const updateResponse = await fetch(
      `${DIRECTUS_URL}/items/user_notifications`,
      {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          keys: notificationIds,
          data: { is_read: true }
        })
      }
    )

    if (!updateResponse.ok) {
      const errorText = await updateResponse.text()
      console.error('Directus update error:', errorText)
      return NextResponse.json({ error: 'Failed to update notifications' }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error marking all notifications as read:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}