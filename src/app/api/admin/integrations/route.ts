import { NextRequest, NextResponse } from 'next/server'
import { isAdminAuthenticated } from '@/lib/admin-auth'
import { deleteIntegration, listIntegrations, saveIntegration } from '@/lib/admin-integrations'

export const runtime = 'nodejs'

export async function GET() {
  if (!await isAdminAuthenticated()) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  try {
    return NextResponse.json({ integrations: await listIntegrations() })
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Could not load integrations' }, { status: 503 })
  }
}

export async function PUT(request: NextRequest) {
  if (!await isAdminAuthenticated()) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  try {
    const body = await request.json()
    if (body.action === 'delete' && typeof body.key === 'string') {
      await deleteIntegration(body.key)
      return NextResponse.json({ success: true })
    }
    if (typeof body.key !== 'string' || typeof body.value !== 'string') {
      return NextResponse.json({ error: 'Integration key and value are required' }, { status: 400 })
    }
    await saveIntegration(body.key, body.value)
    return NextResponse.json({ success: true })
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Could not update integration' }, { status: 400 })
  }
}
