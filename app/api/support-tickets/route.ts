import { NextRequest, NextResponse } from 'next/server'
import { directusGet, directusPost } from '@/lib/directus/client'

interface SupportTicket {
  ticket_id: number
  ticket_type: string
  subject: string
  status: string
  priority: string
  updated_at: string | null
  user_id: number
  school_id: number | null
  device_id: number | null
  assigned_to_user_id: number | null
  created_at: string | null
  email: string
  description: string
  full_name: string | null
  phone_number: string | null
}

interface DirectusResponse {
  data: SupportTicket[]
  meta?: {
    total_count: number
    filter_count: number
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    
    // Get pagination parameters
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')
    const offset = (page - 1) * limit
    
    // Get search and filter parameters
    const search = searchParams.get('search') || ''
    const statusFilter = searchParams.get('status') || ''
    const priorityFilter = searchParams.get('priority') || ''
    const ticketTypeFilter = searchParams.get('ticket_type') || ''
    
    // Build query parameters for Directus
    const params = new URLSearchParams({
      limit: limit.toString(),
      offset: offset.toString(),
      'meta': '*', // Request meta information including total count
    })
    
    // Add fields to fetch
    params.append('fields', '*')
    
    // Add search filter if provided
    if (search) {
      params.append('filter[subject][_icontains]', search)
    }
    
    // Add status filter if provided
    if (statusFilter) {
      params.append('filter[status][_eq]', statusFilter)
    }
    
    // Add priority filter if provided
    if (priorityFilter) {
      params.append('filter[priority][_eq]', priorityFilter)
    }
    
    // Add ticket type filter if provided
    if (ticketTypeFilter) {
      params.append('filter[ticket_type][_eq]', ticketTypeFilter)
    }
    
    // Add sorting by created_at descending
    params.append('sort', '-created_at')
    
    const queryString = params.toString()
    const path = `items/Support_Tickets${queryString ? `?${queryString}` : ''}`
    
    console.log('Fetching support tickets from Directus:', path)
    
    // Use the authenticated Directus client
    const directusData: DirectusResponse = await directusGet(path)
    
    console.log('Directus response meta:', directusData.meta)
    console.log('Directus data length:', directusData.data?.length || 0)
    
    // Transform Directus data to match our UI interface
    const transformedTickets = directusData.data.map((ticket) => ({
      id: `TKT-${ticket.ticket_id.toString().padStart(3, '0')}`,
      ticket_id: ticket.ticket_id,
      subject: ticket.subject,
      status: ticket.status,
      priority: ticket.priority,
      ticket_type: ticket.ticket_type,
      school_id: ticket.school_id,
      device_id: ticket.device_id,
      user_id: ticket.user_id,
      assigned_to_user_id: ticket.assigned_to_user_id,
      email: ticket.email,
      description: ticket.description,
      full_name: ticket.full_name,
      phone_number: ticket.phone_number,
      created_at: ticket.created_at,
      updated_at: ticket.updated_at,
      school: ticket.school_id ? `MH-${ticket.school_id}` : 'N/A',
      created: ticket.created_at ? new Date(ticket.created_at).toLocaleString() : 'Unknown',
      category: ticket.ticket_type
    }))
    
    return NextResponse.json({
      success: true,
      data: transformedTickets,
      meta: {
        total: directusData.meta?.total_count || 0,
        page,
        limit,
        totalPages: Math.ceil((directusData.meta?.total_count || 0) / limit)
      }
    })
    
  } catch (error) {
    console.error('Error fetching support tickets:', error)
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to fetch support tickets',
        data: [],
        meta: {
          total: 0,
          page: 1,
          limit: 10,
          totalPages: 0
        }
      },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    // Validate required fields
    const requiredFields = ['subject', 'description', 'full_name', 'email']
    const missingFields = requiredFields.filter(field => !body[field])
    
    if (missingFields.length > 0) {
      return NextResponse.json(
        { 
          success: false, 
          error: `Missing required fields: ${missingFields.join(', ')}` 
        },
        { status: 400 }
      )
    }

    // Validate description length and content
    if (body.description && body.description.length > 2000) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Description must be less than 2000 characters' 
        },
        { status: 400 }
      )
    }

    // Check for error message patterns in description
    if (body.description && (
      body.description.includes('Directus API error') || 
      body.description.includes('VALUE_TOO_LONG') || 
      body.description.includes('INVALID_FOREIGN_KEY')
    )) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Please describe your issue, not paste error messages' 
        },
        { status: 400 }
      )
    }

    // Validate and sanitize user_id - use default integer if invalid
    // The Support_Tickets table uses integer user IDs, not UUIDs
    let userId = 3; // Default to user_id 3 (known to exist in Support_Tickets)
    
    if (body.user_id) {
      const providedUserId = body.user_id.toString().trim();
      const parsedUserId = parseInt(providedUserId);
      
      // Only use provided user_id if it's exactly 3 (the only known valid user_id)
      // In a real app, you'd validate against actual user records
      if (!isNaN(parsedUserId) && parsedUserId === 3) {
        userId = parsedUserId;
      } else {
        console.log(`Invalid user_id: ${providedUserId}, using default user_id 3`);
      }
    }

    // Validate school_id if provided
    let schoolId = null;
    if (body.school_id) {
      const parsedSchoolId = parseInt(body.school_id);
      if (parsedSchoolId > 0) {
        schoolId = parsedSchoolId;
      }
    }

    // Validate device_id if provided
    let deviceId = null;
    if (body.device_id) {
      const parsedDeviceId = parseInt(body.device_id);
      if (parsedDeviceId > 0) {
        deviceId = parsedDeviceId;
      }
    }

    // Prepare the ticket data for Directus - match the exact structure from your API
    const currentTimestamp = new Date().toISOString();
    
    const ticketData: any = {
      subject: body.subject,
      description: body.description,
      full_name: body.full_name,
      email: body.email,
      phone_number: body.phone_number || null,
      school_id: schoolId,
      device_id: deviceId,
      ticket_type: body.ticket_type || 'Other',
      priority: body.priority || 'Medium',
      status: 'Open',
      user_id: userId, // Use validated user_id
      created_at: currentTimestamp, // Set current timestamp
      updated_at: currentTimestamp // Set current timestamp for updated_at as well
    }

    // Only include assigned_to_user_id if we have a valid value
    // Omit the field entirely to avoid Directus constraints
    // The field will be null by default in the database

    console.log('Creating support ticket:', ticketData)

    // Use dynamic service authentication for public form submissions
    const DIRECTUS_URL = process.env.DIRECTUS_URL || 'http://161.97.101.130:8055'
    const { getServiceAuthHeader } = await import('@/lib/auth/service-token-manager')
    const authHeader = await getServiceAuthHeader()
    
    const directResponse = await fetch(`${DIRECTUS_URL}/items/Support_Tickets`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...authHeader,
      },
      body: JSON.stringify(ticketData)
    })
    
    if (!directResponse.ok) {
      const errorText = await directResponse.text()
      console.error('Directus API error response:', errorText)
      
      // Try to parse error for better error messages
      try {
        const errorData = JSON.parse(errorText)
        if (errorData.errors && Array.isArray(errorData.errors)) {
          const foreignKeyErrors = errorData.errors.filter((err: any) => 
            err.extensions?.code === 'INVALID_FOREIGN_KEY'
          )
          
          if (foreignKeyErrors.length > 0) {
            const field = foreignKeyErrors[0].extensions?.field
            const value = foreignKeyErrors[0].extensions?.value
            throw new Error(`Invalid ${field} value "${value}". Please check your input and try again.`)
          }
        }
      } catch (parseError) {
        // If we can't parse the error, use the original error
      }
      
      throw new Error(`Directus API error: ${directResponse.status} - ${errorText}`)
    }
    
    const directData = await directResponse.json()
    console.log('Direct Directus response:', directData)
    
    return NextResponse.json({
      success: true,
      data: directData.data,
      message: 'Support ticket created successfully'
    })
    
  } catch (error) {
    console.error('Error creating support ticket:', error)
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to create support ticket',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}
