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
    const adminRoleId = process.env.DIRECTUS_ADMIN_ROLE_ID;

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
    // Fetch roles from Directus
    const directusRes = await fetch(`${DIRECTUS_URL}/roles`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`, // Use the admin token
        'Content-Type': 'application/json',
      },
    });

    if (!directusRes.ok) {
      const errorBody = await directusRes.text();
      console.error('Directus List Roles API Error:', directusRes.status, errorBody);
      return NextResponse.json({ error: `Directus API Error: ${directusRes.status}` }, { status: directusRes.status })
    }

    const directusData = await directusRes.json();
    // Return only the necessary fields (id, name, description)
    const roles = directusData.data.map((role: any) => ({
      id: role.id,
      name: role.name,
      description: role.description,
    }));
    return NextResponse.json({ data: roles });

  } catch (error) {
    console.error('Error listing roles:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}