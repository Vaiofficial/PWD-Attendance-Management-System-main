import { cookies } from 'next/headers' // Import cookies
import { NextRequest, NextResponse } from 'next/server' // Import NextRequest

const DIRECTUS_URL = process.env.DIRECTUS_URL

export async function GET(request: NextRequest) { // Add type annotation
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
    const directusRes = await fetch(`${DIRECTUS_URL}/users/me`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`, // Use the token from the cookie
        'Content-Type': 'application/json',
      },
    });

    if (!directusRes.ok) {
      // If Directus returns an error (e.g., token expired), return that error
      const errorBody = await directusRes.text(); // Or .json() if Directus returns JSON errors
      console.error('Directus API Error:', directusRes.status, errorBody);
      return NextResponse.json({ error: `Directus API Error: ${directusRes.status}` }, { status: directusRes.status })
    }

    const directusData = await directusRes.json();
    // Return the user data from Directus
    return NextResponse.json(directusData);

  } catch (error) {
    console.error('Error fetching profile:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) { // Add type annotation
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
    const updatePayload = await request.json();

    const directusRes = await fetch(`${DIRECTUS_URL}/users/me`, {
      method: 'PATCH',
      headers: {
        'Authorization': `Bearer ${token}`, // Use the token from the cookie
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(updatePayload),
    });

    if (!directusRes.ok) {
      const errorBody = await directusRes.text();
      console.error('Directus API Error:', directusRes.status, errorBody);
      return NextResponse.json({ error: `Directus API Error: ${directusRes.status}` }, { status: directusRes.status })
    }

    const directusData = await directusRes.json();
    // Return the updated user data from Directus
    return NextResponse.json(directusData);

  } catch (error) {
    console.error('Error updating profile:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}