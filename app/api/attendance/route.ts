// src/app/api/attendance/route.ts
export async function GET() {
  const DIRECTUS_URL = 'http://161.97.101.130:8055'

  try {
    const res = await fetch(
      `${DIRECTUS_URL}/items/Attendance?fields=attendance_date,check_in,person_id,attendance_status,school_id,students.student_id,students.name,students.name_en,schools.schoolname,schools.district&filter[person_type][_eq]=student`,
      {
        headers: {
          'Content-Type': 'application/json',
        },
        // Optional: cache or revalidate
        next: { revalidate: 10 }, // ISR: revalidate every 10s
      }
    )

    if (!res.ok) {
      return new Response('Failed to fetch attendance', { status: res.status })
    }

    const data = await res.json()
    return Response.json(data)
  } catch (error) {
    console.error('Proxy error:', error)
    return new Response('Internal Server Error', { status: 500 })
  }
}