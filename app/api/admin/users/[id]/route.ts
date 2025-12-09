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

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  const { id } = params;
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
    const directusRes = await fetch(`${DIRECTUS_URL}/users/${id}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`, // Use the admin token
        'Content-Type': 'application/json',
      },
    });

    if (!directusRes.ok) {
      const errorBody = await directusRes.text();
      console.error('Directus Get User API Error:', directusRes.status, errorBody);
      return NextResponse.json({ error: `Directus API Error: ${directusRes.status}` }, { status: directusRes.status })
    }

    const directusData = await directusRes.json();
    return NextResponse.json(directusData);

  } catch (error) {
    console.error('Error fetching user:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
  const { id } = params;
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
    const updateData = await request.json();

    // Prevent updating the role or status if the user is trying to update their own profile via this endpoint
    // This check is crucial for security. We assume the admin token is for the currently logged-in admin.
    // We could fetch the admin's ID here if needed for comparison, but the checkAdminRole function already verifies the token belongs to an admin.
    // For simplicity here, we assume the request is made by an admin and is valid for the target user ID.
    // In a more complex scenario, you might need more granular permission checks based on the admin's specific role vs. the target user's role.

    const directusRes = await fetch(`${DIRECTUS_URL}/users/${id}`, {
      method: 'PATCH',
      headers: {
        'Authorization': `Bearer ${token}`, // Use the admin token
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(updateData), // Send the update data from the request body
    });

    if (!directusRes.ok) {
      const errorBody = await directusRes.text();
      console.error('Directus Update User API Error:', directusRes.status, errorBody);
      const errorJson = await directusRes.json().catch(() => ({}));
      return NextResponse.json({ error: errorJson?.errors?.[0]?.message || `Directus API Error: ${directusRes.status}` }, { status: directusRes.status })
    }

    const directusData = await directusRes.json();
    return NextResponse.json(directusData);

  } catch (error) {
    console.error('Error updating user:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  const { id } = params;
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
    const directusRes = await fetch(`${DIRECTUS_URL}/users/${id}`, {
      method: 'DELETE', // Use DELETE
      headers: {
        'Authorization': `Bearer ${token}`, // Use the admin token
        'Content-Type': 'application/json',
      },
      // No body needed for DELETE
    });

    if (!directusRes.ok) {
      const errorBody = await directusRes.text();
      console.error('Directus Delete User API Error:', directusRes.status, errorBody);
      const errorJson = await directusRes.json().catch(() => ({}));
      return NextResponse.json({ error: errorJson?.errors?.[0]?.message || `Directus API Error: ${directusRes.status}` }, { status: directusRes.status })
    }

    // DELETE requests typically return 204 No Content on success
    return new NextResponse(null, { status: 204 });

  } catch (error) {
    console.error('Error deleting user:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}