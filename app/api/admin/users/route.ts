import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'

const DIRECTUS_URL = process.env.DIRECTUS_URL

async function checkAdminRole(token: string): Promise<boolean> {
  try {
    const profileRes = await fetch(`${DIRECTUS_URL}/users/me`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    if (!profileRes.ok) {
      console.error('Failed to fetch admin profile for permission check:', profileRes.status);
      return false;
    }

    const profileData = await profileRes.json();
    const adminRoleId = process.env.DIRECTUS_ADMIN_ROLE_ID; // Define this in your environment variables

    // Check if the user's role matches the admin role ID
    // Adjust the check based on how you identify admin users (e.g., role name, specific permissions)
    if (profileData.data.role === adminRoleId) {
      return true;
    } else {
      console.log('User does not have admin role');
      return false;
    }
  } catch (error) {
    console.error('Error checking admin role:', error);
    return false;
  }
}

export async function GET(request: NextRequest) {
  if (!DIRECTUS_URL) {
    return NextResponse.json({ error: 'DIRECTUS_URL not configured' }, { status: 500 })
  }

  const cookieStore = await cookies()
  const token = cookieStore.get('directus_token')?.value

  if (!token) {
    return NextResponse.json({ error: 'Unauthorized: No token found' }, { status: 401 })
  }

  // Check if the user is an admin
  const isAdmin = await checkAdminRole(token);
  if (!isAdmin) {
    return NextResponse.json({ error: 'Forbidden: Admin access required' }, { status: 403 })
  }

  try {
    // Extract query parameters from the request URL
    const { searchParams } = new URL(request.url);
    const limit = searchParams.get('limit') || '25';
    const offset = searchParams.get('offset') || '0';
    const sort = searchParams.get('sort') || '-last_access'; // Default sort
    const search = searchParams.get('search') || undefined;
    const filter = searchParams.get('filter') || undefined; // Example: filter={"role": {"_eq": "roleId"}}

    // Construct the Directus API URL with query parameters
    const directusUrl = new URL(`${DIRECTUS_URL}/users`);
    directusUrl.searchParams.set('limit', limit);
    directusUrl.searchParams.set('offset', offset);
    directusUrl.searchParams.set('sort', sort);
    if (search) directusUrl.searchParams.set('search', search);
    if (filter) directusUrl.searchParams.set('filter', filter);

    // Fetch users from Directus
    const directusRes = await fetch(directusUrl.toString(), {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`, // Use the admin token
        'Content-Type': 'application/json',
      },
    });

    if (!directusRes.ok) {
      const errorBody = await directusRes.text();
      console.error('Directus List Users API Error:', directusRes.status, errorBody);
      return NextResponse.json({ error: `Directus API Error: ${directusRes.status}` }, { status: directusRes.status })
    }

    const directusData = await directusRes.json();
    return NextResponse.json(directusData);

  } catch (error) {
    console.error('Error listing users:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  if (!DIRECTUS_URL) {
    return NextResponse.json({ error: 'DIRECTUS_URL not configured' }, { status: 500 })
  }

  const cookieStore = await cookies()
  const token = cookieStore.get('directus_token')?.value

  if (!token) {
    return NextResponse.json({ error: 'Unauthorized: No token found' }, { status: 401 })
  }

  // Check if the user is an admin
  const isAdmin = await checkAdminRole(token);
  if (!isAdmin) {
    return NextResponse.json({ error: 'Forbidden: Admin access required' }, { status: 403 })
  }

  try {
    const userData = await request.json();

    // Validate required fields (basic validation example)
    if (!userData.email || !userData.role) {
      return NextResponse.json({ error: 'Email and Role are required' }, { status: 400 });
    }

    const directusRes = await fetch(`${DIRECTUS_URL}/users`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`, // Use the admin token
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(userData), // Send the user data from the request body
    });

    if (!directusRes.ok) {
      const errorBody = await directusRes.text();
      console.error('Directus Create User API Error:', directusRes.status, errorBody);
      // Directus might return specific error details in JSON format
      const errorJson = await directusRes.json().catch(() => ({}));
      return NextResponse.json({ error: errorJson?.errors?.[0]?.message || `Directus API Error: ${directusRes.status}` }, { status: directusRes.status })
    }

    const directusData = await directusRes.json();
    return NextResponse.json(directusData);

  } catch (error) {
    console.error('Error creating user:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}