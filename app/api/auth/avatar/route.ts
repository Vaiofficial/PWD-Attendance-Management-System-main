import { cookies } from 'next/headers' // Import cookies
import { NextResponse } from 'next/server'

const DIRECTUS_URL = process.env.DIRECTUS_URL

export async function GET() {
  if (!DIRECTUS_URL) {
    return NextResponse.json({ error: 'DIRECTUS_URL not configured' }, { status: 500 })
  }

  // Await the cookies() function
  const cookieStore = await cookies()
  const token = cookieStore.get('directus_token')?.value

  if (!token) {
    return NextResponse.json({ error: 'Unauthorized: No token found' }, { status: 401 })
  }

  try {
    // 1. Fetch the user profile to get the avatar ID
    const profileRes = await fetch(`${DIRECTUS_URL}/users/me`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    if (!profileRes.ok) {
      const errorBody = await profileRes.text();
      console.error('Directus Profile API Error:', profileRes.status, errorBody);
      return NextResponse.json({ error: `Directus Profile API Error: ${profileRes.status}` }, { status: profileRes.status })
    }

    const profileData = await profileRes.json();
    const avatarId = profileData.data?.avatar;

    if (!avatarId) {
      // Return a 404 if no avatar is set for the user
      return new NextResponse(null, { status: 404 });
    }

    // 2. Fetch the actual image asset using the token
    const assetRes = await fetch(`${DIRECTUS_URL}/assets/${avatarId}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`, // Use the token to access the asset
      },
    });

    if (!assetRes.ok) {
      const errorBody = await assetRes.text();
      console.error('Directus Asset API Error:', assetRes.status, errorBody);
      return NextResponse.json({ error: `Directus Asset API Error: ${assetRes.status}` }, { status: assetRes.status })
    }

    // 3. Get the image ArrayBuffer and content type
    const imageArrayBuffer = await assetRes.arrayBuffer();
    const contentType = assetRes.headers.get('content-type') || 'application/octet-stream';

    // 4. Return the image data with correct headers
    return new NextResponse(imageArrayBuffer, {
      status: 200,
      headers: {
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=3600', // Optional: Cache the image in the browser
      },
    });

  } catch (error) {
    console.error('Error fetching avatar:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}