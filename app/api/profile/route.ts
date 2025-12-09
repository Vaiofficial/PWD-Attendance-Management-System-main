import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'

const DIRECTUS_URL = process.env.DIRECTUS_URL

export async function GET(request: NextRequest) {
  if (!DIRECTUS_URL) {
    return NextResponse.json({ error: 'DIRECTUS_URL not configured' }, { status: 500 })
  }

  const cookieStore = await cookies()
  const token = cookieStore.get('directus_token')?.value
//   console.log('Retrieved token from cookies:', token)

  if (!token) {
    return NextResponse.json({ error: 'Unauthorized: No token found' }, { status: 401 })
  }

  try {
    // Get current user info
    const userResponse = await fetch(`${DIRECTUS_URL}/users/me?fields=*`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    })
    
    if (!userResponse.ok) {
      return NextResponse.json({ error: 'Failed to fetch user info' }, { status: 401 })
    }
    
    const userData = await userResponse.json()

    // console.log('Fetched user data:', userData)

    return NextResponse.json({ 
      user: userData.data
    })
  } catch (error) {
    console.error('Error fetching user profile:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
