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
    const formData = await request.formData();
    const file = formData.get('file') as File | null;

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    // Validate file type (optional but recommended)
    if (!file.type.startsWith('image/')) {
      return NextResponse.json({ error: 'Invalid file type. Please upload an image.' }, { status: 400 });
    }

    // 1. Upload the file to Directus
    const uploadFormData = new FormData();
    uploadFormData.append('file', file);

    const uploadRes = await fetch(`${DIRECTUS_URL}/files`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`, // Use the token for upload
        // Do NOT set 'Content-Type' header for FormData
      },
      body: uploadFormData,
    });

    if (!uploadRes.ok) {
      const errorBody = await uploadRes.text();
      console.error('Directus File Upload API Error:', uploadRes.status, errorBody);
      return NextResponse.json({ error: `Directus File Upload API Error: ${uploadRes.status}` }, { status: uploadRes.status })
    }

    const uploadData = await uploadRes.json();
    const newFileId = uploadData.data?.id;

    if (!newFileId) {
      throw new Error('Failed to get file ID from Directus upload response');
    }

    // 2. Update the current user's avatar field with the new file ID
    const updateRes = await fetch(`${DIRECTUS_URL}/users/me`, {
      method: 'PATCH',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        avatar: newFileId,
      }),
    });

    if (!updateRes.ok) {
      const errorBody = await updateRes.text();
      console.error('Directus Update User API Error:', updateRes.status, errorBody);
      // If update fails, the file might still be uploaded. Consider cleanup if needed.
      return NextResponse.json({ error: `Directus Update User API Error: ${updateRes.status}` }, { status: updateRes.status })
    }

    // If both steps succeed, return success
    return NextResponse.json({ message: 'Avatar updated successfully' }, { status: 200 });

  } catch (error) {
    console.error('Error uploading avatar:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}