import 'server-only'
import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto'
import { createClient } from '@supabase/supabase-js'

export const INTEGRATION_CATALOG = [
  { key: 'GEMINI_API_KEY', label: 'Google Gemini API key (free tier)', group: 'AI & Content' },
  { key: 'OPENAI_API_KEY', label: 'OpenAI API key', group: 'AI & Content' },
  { key: 'OPENROUTER_API_KEY', label: 'OpenRouter API key (free Llama access)', group: 'AI & Content' },
  { key: 'STRIPE_SECRET_KEY', label: 'Stripe secret key', group: 'Payments' },
  { key: 'STRIPE_WEBHOOK_SECRET', label: 'Stripe webhook secret', group: 'Payments' },
  { key: 'AMAZON_ASSOCIATE_TAG', label: 'Amazon Associates tag', group: 'Affiliate Marketing' },
  { key: 'GOOGLE_ADSENSE_CLIENT', label: 'Google AdSense client ID', group: 'Monetization' },
  { key: 'GOOGLE_ANALYTICS_ID', label: 'Google Analytics measurement ID', group: 'Analytics' },
  { key: 'WEATHER_API_KEY', label: 'Weather API key', group: 'Data APIs' },
] as const

export type IntegrationKey = typeof INTEGRATION_CATALOG[number]['key']

function getEncryptionKey() {
  const raw = process.env.ADMIN_ENCRYPTION_KEY
  if (!raw) throw new Error('ADMIN_ENCRYPTION_KEY is not configured')
  const key = Buffer.from(raw, 'base64')
  if (key.length !== 32) throw new Error('ADMIN_ENCRYPTION_KEY must be a base64-encoded 32-byte key')
  return key
}

function supabase() {
  const url = process.env.SUPABASE_URL
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !serviceKey) throw new Error('Supabase server credentials are not configured')
  return createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } })
}

function encrypt(value: string) {
  const iv = randomBytes(12)
  const cipher = createCipheriv('aes-256-gcm', getEncryptionKey(), iv)
  const encrypted = Buffer.concat([cipher.update(value, 'utf8'), cipher.final()])
  return [iv, cipher.getAuthTag(), encrypted].map((part) => part.toString('base64')).join('.')
}

function decrypt(value: string) {
  const [iv, tag, encrypted] = value.split('.').map((part) => Buffer.from(part, 'base64'))
  if (!iv || !tag || !encrypted) throw new Error('Stored integration value is invalid')
  const decipher = createDecipheriv('aes-256-gcm', getEncryptionKey(), iv)
  decipher.setAuthTag(tag)
  return Buffer.concat([decipher.update(encrypted), decipher.final()]).toString('utf8')
}

export async function listIntegrations() {
  const { data, error } = await supabase().from('admin_integrations').select('key, encrypted_value, updated_at')
  if (error) throw new Error(`Could not load integrations: ${error.message}`)
  const saved = new Map((data || []).map((row) => [row.key, row]))
  return INTEGRATION_CATALOG.map((item) => {
    const row = saved.get(item.key)
    let lastFour: string | null = null
    if (row) {
      const value = decrypt(row.encrypted_value)
      lastFour = value.slice(-4)
    }
    return { ...item, configured: Boolean(row), lastFour, updatedAt: row?.updated_at ?? null }
  })
}

export async function saveIntegration(key: string, value: string) {
  if (!INTEGRATION_CATALOG.some((item) => item.key === key)) throw new Error('Unsupported integration key')
  if (!value.trim()) throw new Error('An API key value is required')
  const { error } = await supabase().from('admin_integrations').upsert({
    key,
    encrypted_value: encrypt(value.trim()),
    updated_at: new Date().toISOString(),
  }, { onConflict: 'key' })
  if (error) throw new Error(`Could not save integration: ${error.message}`)
}

export async function deleteIntegration(key: string) {
  if (!INTEGRATION_CATALOG.some((item) => item.key === key)) throw new Error('Unsupported integration key')
  const { error } = await supabase().from('admin_integrations').delete().eq('key', key)
  if (error) throw new Error(`Could not remove integration: ${error.message}`)
}

export async function getIntegrationSecret(key: IntegrationKey) {
  const { data, error } = await supabase().from('admin_integrations').select('encrypted_value').eq('key', key).maybeSingle()
  if (error) throw new Error(`Could not read integration: ${error.message}`)
  return data?.encrypted_value ? decrypt(data.encrypted_value) : null
}
